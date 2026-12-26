import { createHash, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { query, withTransaction } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import { validatePasswordStrength } from '@/lib/authConfig';
import { logActivity } from '@/lib/activityLog';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';

const RESET_TOKEN_TTL_MINUTES = 15;
const GENERIC_REQUEST_MESSAGE =
  'If an active account matches that email, a single-use password reset code has been issued.';

function hashResetToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

async function sendResetEmail(email: string, rawToken: string): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) return false;

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  const resetUrl = baseUrl
    ? `${baseUrl}/en/forgot-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(rawToken)}`
    : null;
  const from = process.env.EMAIL_FROM?.trim() || 'DAC Institute <no-reply@dacinstitute.edu.et>';

  const text = resetUrl
    ? `Use this single-use token within ${RESET_TOKEN_TTL_MINUTES} minutes to reset your DAC Institute password:\n\nToken: ${rawToken}\nLink: ${resetUrl}\n\nIf you did not request this, ignore this email.`
    : `Use this single-use token within ${RESET_TOKEN_TTL_MINUTES} minutes to reset your DAC Institute password:\n\nToken: ${rawToken}\n\nIf you did not request this, ignore this email.`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'DAC Institute Password Reset Verification',
      text,
    }),
  });

  return res.ok;
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`auth:forgot:ip:${ip}`, {
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    const body = await request.json().catch(() => ({}));
    const action = body?.action === 'reset' ? 'reset' : 'request';
    const cleanEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (cleanEmail) {
      const emailLimit = checkRateLimit(`auth:forgot:email:${ip}:${cleanEmail}`, {
        limit: 5,
        windowMs: 15 * 60 * 1000,
      });
      if (!emailLimit.allowed) {
        return rateLimitResponse(emailLimit.retryAfterSeconds);
      }
    }

    if (action === 'request') {
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return NextResponse.json(
          { success: false, message: 'Please provide a valid email address.' },
          { status: 400 }
        );
      }

      const userRes = await query<{ id: string; name: string; role: string; is_active: boolean }>(
        'SELECT id, name, role, is_active FROM users WHERE LOWER(email) = $1 LIMIT 1',
        [cleanEmail]
      );

      if (userRes.rows.length > 0 && userRes.rows[0].is_active) {
        const dbUser = userRes.rows[0];
        const rawToken = randomBytes(32).toString('base64url');
        const tokenHash = hashResetToken(rawToken);

        await withTransaction(async (client) => {
          await client.query(
            'UPDATE password_reset_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
            [dbUser.id]
          );
          await client.query(
            `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
             VALUES ($1, $2, NOW() + ($3 || ' minutes')::interval)`,
            [dbUser.id, tokenHash, String(RESET_TOKEN_TTL_MINUTES)]
          );
        });

        await sendResetEmail(cleanEmail, rawToken).catch(() => false);

        await logActivity({
          actorId: dbUser.id,
          actorName: dbUser.name,
          actorRole: dbUser.role,
          action: 'PASSWORD_RESET_REQUESTED',
          entityType: 'user',
          entityId: dbUser.id,
          details: 'Issued hashed single-use password reset token',
        });
      }

      return NextResponse.json({
        success: true,
        message: GENERIC_REQUEST_MESSAGE,
      });
    }

    // Complete password reset strictly with a valid, unexpired, single-use token
    const rawToken = typeof body?.token === 'string' ? body.token.trim() : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

    if (!rawToken || rawToken.length < 20) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired password reset token.' },
        { status: 400 }
      );
    }

    const strengthErr = validatePasswordStrength(newPassword, 'New password');
    if (strengthErr) {
      return NextResponse.json({ success: false, message: strengthErr }, { status: 400 });
    }

    const tokenHash = hashResetToken(rawToken);
    const passwordHash = await hashPassword(newPassword);

    const resetResult = await withTransaction(async (client) => {
      const tokenRes = await client.query<{
        id: string;
        user_id: string;
        expires_at: string | Date;
        used_at: string | Date | null;
        email: string;
        name: string;
        role: string;
        is_active: boolean;
      }>(
        `SELECT prt.id, prt.user_id, prt.expires_at, prt.used_at,
                u.email, u.name, u.role, u.is_active
         FROM password_reset_tokens prt
         JOIN users u ON u.id = prt.user_id
         WHERE prt.token_hash = $1
         LIMIT 1
         FOR UPDATE`,
        [tokenHash]
      );

      if (tokenRes.rows.length === 0) {
        return null;
      }

      const row = tokenRes.rows[0];
      const expired = new Date(row.expires_at).getTime() <= Date.now();
      const emailMismatch = cleanEmail && row.email.toLowerCase() !== cleanEmail;

      if (row.used_at || expired || !row.is_active || emailMismatch) {
        return null;
      }

      const consumed = await client.query<{ id: string }>(
        `UPDATE password_reset_tokens
         SET used_at = NOW()
         WHERE id = $1 AND used_at IS NULL
         RETURNING id`,
        [row.id]
      );
      if (consumed.rows.length === 0) {
        return null;
      }

      await client.query(
        'UPDATE password_reset_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
        [row.user_id]
      );

      await client.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [passwordHash, row.user_id]
      );

      return { userId: row.user_id, name: row.name, role: row.role };
    });

    if (!resetResult) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired password reset token.' },
        { status: 400 }
      );
    }

    await logActivity({
      actorId: resetResult.userId,
      actorName: resetResult.name,
      actorRole: resetResult.role,
      action: 'PASSWORD_RESET',
      entityType: 'user',
      entityId: resetResult.userId,
      details: 'Completed password reset via verified single-use token',
    });

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully! You can now sign in with your new password.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json(
      { success: false, message: 'Server error during password recovery.' },
      { status: 500 }
    );
  }
}
