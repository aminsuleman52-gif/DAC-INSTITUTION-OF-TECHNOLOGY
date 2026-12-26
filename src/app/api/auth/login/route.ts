import { NextRequest, NextResponse } from 'next/server';
import { isDatabaseConfigured, query } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import {
  AUTHORIZED_ADMIN_WHITELIST,
  AUTHORIZED_INSTRUCTOR_WHITELIST,
  UserRole,
  isAuthorizedAdminEmail,
  isAuthorizedInstructorEmail,
} from '@/lib/authConfig';
import {
  getSessionCookieOptions,
  hasSessionSecretConfigured,
  signSessionToken,
} from '@/lib/session';
import { logActivity } from '@/lib/activityLog';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';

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

    const body = await request.json();
    const cleanEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const requestedRole: UserRole =
      body?.role === 'admin' || body?.role === 'instructor' ? body.role : 'student';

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

    if (requestedRole === 'admin' && !isAuthorizedAdminEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Access Denied: You cannot sign in as Admin. Only authorized institutional administrators are permitted.',
        },
        { status: 403 }
      );
    }

    if (requestedRole === 'instructor' && !isAuthorizedInstructorEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Access Denied: You cannot sign in as Instructor. Only authorized faculty members are permitted.',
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
        {
          success: false,
          message: 'Invalid email or password.',
        },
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

    const isWhitelistedAdmin = isAuthorizedAdminEmail(cleanEmail);
    const isWhitelistedInstructor = isAuthorizedInstructorEmail(cleanEmail);

    if (dbUser.role === 'admin' && !isWhitelistedAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: 'Access Denied: This administrator account is not on the authorized whitelist.',
        },
        { status: 403 }
      );
    }

    if (dbUser.role === 'instructor' && !isWhitelistedInstructor) {
      return NextResponse.json(
        {
          success: false,
          message: 'Access Denied: This instructor account is not on the authorized faculty whitelist.',
        },
        { status: 403 }
      );
    }

    const adminEntry = AUTHORIZED_ADMIN_WHITELIST.find(
      (a) => a.email.toLowerCase() === cleanEmail
    );
    const instructorEntry = AUTHORIZED_INSTRUCTOR_WHITELIST.find(
      (i) => i.email.toLowerCase() === cleanEmail
    );

    const effectiveRole: UserRole = isWhitelistedAdmin
      ? 'admin'
      : isWhitelistedInstructor
      ? 'instructor'
      : dbUser.role;

    const effectiveName = adminEntry?.name || instructorEntry?.name || dbUser.name;
    const effectivePhone = adminEntry?.phone || instructorEntry?.phone || dbUser.phone || undefined;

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
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, message: 'Server error while signing in.' },
      { status: 500 }
    );
  }
}
