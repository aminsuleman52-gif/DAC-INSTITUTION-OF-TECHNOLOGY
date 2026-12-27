import { NextRequest, NextResponse } from 'next/server';
import { classifyDatabaseError, query, sanitizeLogError } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import {
  UserRole,
  isAuthorizedForRole,
  parseUserRole,
  resolveStaffRoleByEmail,
  validatePasswordStrength,
} from '@/lib/authConfig';
import { checkAuthRuntimeConfig } from '@/lib/serverAuth';
import { getSessionCookieOptions, signSessionToken } from '@/lib/session';
import { logActivity } from '@/lib/activityLog';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';

const ROLE_LABELS: Record<Exclude<UserRole, 'student'>, string> = {
  admin: 'Admin',
  instructor: 'Instructor',
  sme: 'Subject Matter Expert (SME)',
  school_admin: 'School Admin',
};

export async function POST(request: NextRequest) {
  try {
    const configCheck = checkAuthRuntimeConfig();
    if (!configCheck.ok) {
      console.error('Register aborted:', configCheck.errorCode, configCheck.message);
      return NextResponse.json(
        {
          success: false,
          errorCode: configCheck.errorCode,
          message: configCheck.message,
        },
        { status: 500 }
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`auth:register:ip:${ip}`, {
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Invalid registration request payload.' },
        { status: 400 }
      );
    }
    const cleanName = typeof body?.name === 'string' ? body.name.trim() : '';
    const cleanEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const requestedRole = parseUserRole(body?.role);
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : undefined;

    if (!cleanName || !cleanEmail || !password) {
      return NextResponse.json(
        { success: false, message: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }

    if (requestedRole !== 'student' && !isAuthorizedForRole(requestedRole, cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: `You cannot register as ${ROLE_LABELS[requestedRole]} unless your email is authorized. Please select Student / Learner.`,
        },
        { status: 403 }
      );
    }

    const passwordError = validatePasswordStrength(password, 'Password');
    if (passwordError) {
      return NextResponse.json({ success: false, message: passwordError }, { status: 400 });
    }

    const existing = await query<{ id: string }>(
      'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [cleanEmail]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'This email is already registered! One email can only register once. Please sign in.',
        },
        { status: 409 }
      );
    }

    const staffMatch = resolveStaffRoleByEmail(cleanEmail);
    const effectiveRole: UserRole = staffMatch ? staffMatch.role : requestedRole;
    const effectiveName = staffMatch?.entry.name || cleanName;
    const effectivePhone = staffMatch?.entry.phone || phone || null;
    const passwordHash = await hashPassword(password);

    const inserted = await query<{
      id: string;
      name: string;
      email: string;
      role: UserRole;
      phone: string | null;
    }>(
      `INSERT INTO users (name, email, password_hash, role, phone)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, phone`,
      [effectiveName, cleanEmail, passwordHash, effectiveRole, effectivePhone]
    );

    const userRow = inserted.rows[0];
    await logActivity({
      actorId: userRow.id,
      actorName: userRow.name,
      actorRole: userRow.role,
      action: 'USER_REGISTERED',
      entityType: 'user',
      entityId: userRow.id,
      details: `New ${userRow.role} account registered (${userRow.email})`,
    });

    const token = await signSessionToken({
      userId: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: userRow.role,
      phone: userRow.phone || undefined,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: 'Account created successfully!',
        user: {
          id: userRow.id,
          name: userRow.name,
          email: userRow.email,
          role: userRow.role,
          phone: userRow.phone || undefined,
          isLoggedIn: true,
        },
      },
      { status: 201 }
    );
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (err) {
    const dbInfo = classifyDatabaseError(err);
    console.error('Register error:', sanitizeLogError(err));
    return NextResponse.json(
      {
        success: false,
        errorCode: dbInfo.code,
        message: `${dbInfo.userMessage} ${dbInfo.adminHint}`,
      },
      { status: 500 }
    );
  }
}
