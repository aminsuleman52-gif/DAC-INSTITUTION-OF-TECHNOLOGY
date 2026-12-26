import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import {
  AUTHORIZED_ADMIN_WHITELIST,
  AUTHORIZED_INSTRUCTOR_WHITELIST,
  UserRole,
  isAuthorizedAdminEmail,
  isAuthorizedInstructorEmail,
  validatePasswordStrength,
} from '@/lib/authConfig';
import { getSessionCookieOptions, signSessionToken } from '@/lib/session';
import { logActivity } from '@/lib/activityLog';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`auth:register:ip:${ip}`, {
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    const body = await request.json();
    const cleanName = typeof body?.name === 'string' ? body.name.trim() : '';
    const cleanEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const requestedRole: UserRole =
      body?.role === 'admin' || body?.role === 'instructor' ? body.role : 'student';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : undefined;

    if (!cleanName || !cleanEmail || !password) {
      return NextResponse.json(
        { success: false, message: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }

    if (requestedRole === 'admin' && !isAuthorizedAdminEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'You cannot register as Admin if you are not an authorized administrator. Please select Student or Instructor.',
        },
        { status: 403 }
      );
    }

    if (requestedRole === 'instructor' && !isAuthorizedInstructorEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'You cannot register as Instructor if you are not an authorized faculty member. Please select Student / Learner.',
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

    const adminEntry = AUTHORIZED_ADMIN_WHITELIST.find(
      (a) => a.email.toLowerCase() === cleanEmail
    );
    const instructorEntry = AUTHORIZED_INSTRUCTOR_WHITELIST.find(
      (i) => i.email.toLowerCase() === cleanEmail
    );

    const effectiveRole: UserRole = adminEntry
      ? 'admin'
      : instructorEntry
      ? 'instructor'
      : requestedRole;

    const effectiveName = adminEntry?.name || instructorEntry?.name || cleanName;
    const effectivePhone = adminEntry?.phone || instructorEntry?.phone || phone || null;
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
    console.error('Register error:', err);
    return NextResponse.json(
      { success: false, message: 'Server error while creating account.' },
      { status: 500 }
    );
  }
}
