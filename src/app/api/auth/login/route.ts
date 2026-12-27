import { NextRequest, NextResponse } from 'next/server';
import { classifyDatabaseError, isDatabaseConfigured, query } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import {
  UserRole,
  isAuthorizedForRole,
  parseUserRole,
  resolveStaffRoleByEmail,
} from '@/lib/authConfig';
import {
  getSessionCookieOptions,
  hasSessionSecretConfigured,
  signSessionToken,
} from '@/lib/session';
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
    if (!isDatabaseConfigured() || !hasSessionSecretConfigured()) {
      console.error('Login aborted: DATABASE_URL or AUTH_SECRET/NEXTAUTH_SECRET is missing.');
      return NextResponse.json(
        {
          success: false,
          message:
            'Server configuration is incomplete. Ensure DATABASE_URL and AUTH_SECRET are set in Vercel Environment Variables.',
        },
        { status: 500 }
      );
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`auth:login:ip:${ip}`, {
      limit: 12,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Invalid login request payload.' },
        { status: 400 }
      );
    }
    const cleanEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const requestedRole = parseUserRole(body?.role);

    if (cleanEmail) {
      const accountLimit = checkRateLimit(`auth:login:acct:${ip}:${cleanEmail}`, {
        limit: 8,
        windowMs: 15 * 60 * 1000,
      });
      if (!accountLimit.allowed) {
        return rateLimitResponse(accountLimit.retryAfterSeconds);
      }
    }

    if (!cleanEmail || !password) {
      return NextResponse.json(
        { success: false, message: 'Please provide both your email and password.' },
        { status: 400 }
      );
    }

    if (requestedRole !== 'student' && !isAuthorizedForRole(requestedRole, cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: `Access Denied: You cannot sign in as ${ROLE_LABELS[requestedRole]}. Only authorized institutional accounts are permitted.`,
        },
        { status: 403 }
      );
    }

    const res = await query<{
      id: string;
      name: string;
      email: string;
      password_hash: string;
      role: UserRole;
      phone: string | null;
      avatar_url: string | null;
      is_active: boolean;
    }>(
      `SELECT id, name, email, password_hash, role, phone, avatar_url, is_active
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [cleanEmail]
    );

    if (res.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const dbUser = res.rows[0];
    if (!dbUser.is_active) {
      return NextResponse.json(
        { success: false, message: 'This account has been deactivated.' },
        { status: 403 }
      );
    }

    const validPassword = await verifyPassword(password, dbUser.password_hash);
    if (!validPassword) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (dbUser.role !== 'student' && !isAuthorizedForRole(dbUser.role, cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: `Access Denied: This ${dbUser.role} account is not on the authorized whitelist.`,
        },
        { status: 403 }
      );
    }

    const staffMatch = resolveStaffRoleByEmail(cleanEmail);
    const effectiveRole: UserRole = staffMatch ? staffMatch.role : dbUser.role;
    const effectiveName = staffMatch?.entry.name || dbUser.name;
    const effectivePhone = staffMatch?.entry.phone || dbUser.phone || undefined;

    const token = await signSessionToken({
      userId: dbUser.id,
      email: dbUser.email,
      name: effectiveName,
      role: effectiveRole,
      phone: effectivePhone,
    });

    await logActivity({
      actorId: dbUser.id,
      actorName: effectiveName,
      actorRole: effectiveRole,
      action: 'USER_LOGIN',
      entityType: 'user',
      entityId: dbUser.id,
      details: `${effectiveName} signed in to ${effectiveRole} portal`,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome back, ${effectiveName}!`,
      user: {
        id: dbUser.id,
        name: effectiveName,
        email: dbUser.email,
        role: effectiveRole,
        phone: effectivePhone,
        avatar: dbUser.avatar_url || undefined,
        isLoggedIn: true,
      },
    });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (err) {
    const dbInfo = classifyDatabaseError(err);
    console.error('Login error:', dbInfo.code, err);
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
