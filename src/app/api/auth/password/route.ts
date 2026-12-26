import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentSession } from '@/lib/serverAuth';
import { hashPassword, verifyPassword } from '@/lib/password';
import { validatePasswordStrength } from '@/lib/authConfig';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`auth:password:ip:${ip}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'You must be signed in to change your password.' },
        { status: 401 }
      );
    }

    const userLimit = checkRateLimit(`auth:password:user:${session.userId}`, {
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!userLimit.allowed) {
      return rateLimitResponse(userLimit.retryAfterSeconds);
    }

    const body = await request.json();
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Please provide both your current and new password.' },
        { status: 400 }
      );
    }

    const strengthError = validatePasswordStrength(newPassword, 'New password');
    if (strengthError) {
      return NextResponse.json({ success: false, message: strengthError }, { status: 400 });
    }

    const userRes = await query<{ id: string; password_hash: string }>(
      'SELECT id, password_hash FROM users WHERE id = $1 LIMIT 1',
      [session.userId]
    );
    if (userRes.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Account not found.' },
        { status: 404 }
      );
    }

    const valid = await verifyPassword(currentPassword, userRes.rows[0].password_hash);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: 'The current password you entered is incorrect.' },
        { status: 401 }
      );
    }

    const nextHash = await hashPassword(newPassword);
    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [nextHash, session.userId]
    );

    return NextResponse.json({
      success: true,
      message: 'Password successfully updated and securely saved!',
    });
  } catch (err) {
    console.error('Password change error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to update password.' },
      { status: 500 }
    );
  }
}
