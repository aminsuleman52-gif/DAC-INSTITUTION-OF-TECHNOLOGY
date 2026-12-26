import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentSession } from '@/lib/serverAuth';
import { getSessionCookieOptions, signSessionToken } from '@/lib/session';
import type { UserRole } from '@/lib/authConfig';

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ user: null, hasApplied: false });
    }

    const userRes = await query<{
      id: string;
      name: string;
      email: string;
      role: UserRole;
      phone: string | null;
      avatar_url: string | null;
      preferred_locale: string | null;
      preferred_theme: string | null;
    }>(
      `SELECT id, name, email, role, phone, avatar_url, preferred_locale, preferred_theme
       FROM users
       WHERE id = $1 AND is_active = TRUE
       LIMIT 1`,
      [session.userId]
    );

    if (userRes.rows.length === 0) {
      return NextResponse.json({ user: null, hasApplied: false });
    }

    const dbUser = userRes.rows[0];
    const appRes = await query<{ id: string }>(
      `SELECT id FROM admissions_applications
       WHERE user_id = $1 OR LOWER(email) = $2
       LIMIT 1`,
      [dbUser.id, dbUser.email.toLowerCase()]
    );

    return NextResponse.json({
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        phone: dbUser.phone || undefined,
        avatar: dbUser.avatar_url || undefined,
        preferredLocale: dbUser.preferred_locale || 'en',
        preferredTheme: dbUser.preferred_theme || 'dark',
        isLoggedIn: true,
      },
      hasApplied: appRes.rows.length > 0,
    });
  } catch (err) {
    console.error('Session lookup error:', err);
    return NextResponse.json({ user: null, hasApplied: false }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Authentication required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : undefined;
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : undefined;
    const avatar = typeof body?.avatar === 'string' ? body.avatar.trim() : undefined;
    const preferredLocale =
      body?.preferredLocale === 'en' ||
      body?.preferredLocale === 'om' ||
      body?.preferredLocale === 'am' ||
      body?.preferredLocale === 'ar'
        ? body.preferredLocale
        : undefined;
    const preferredTheme =
      body?.preferredTheme === 'light' || body?.preferredTheme === 'dark'
        ? body.preferredTheme
        : undefined;

    const updated = await query<{
      id: string;
      name: string;
      email: string;
      role: UserRole;
      phone: string | null;
      avatar_url: string | null;
      preferred_locale: string;
      preferred_theme: string;
    }>(
      `UPDATE users
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           avatar_url = COALESCE($3, avatar_url),
           preferred_locale = COALESCE($4, preferred_locale),
           preferred_theme = COALESCE($5, preferred_theme),
           updated_at = NOW()
       WHERE id = $6
       RETURNING id, name, email, role, phone, avatar_url, preferred_locale, preferred_theme`,
      [
        name ?? null,
        phone ?? null,
        avatar ?? null,
        preferredLocale ?? null,
        preferredTheme ?? null,
        session.userId,
      ]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ success: false, message: 'User not found.' }, { status: 404 });
    }

    const dbUser = updated.rows[0];
    const token = await signSessionToken({
      userId: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      phone: dbUser.phone || undefined,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        phone: dbUser.phone || undefined,
        avatar: dbUser.avatar_url || undefined,
        preferredLocale: dbUser.preferred_locale,
        preferredTheme: dbUser.preferred_theme,
        isLoggedIn: true,
      },
    });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to update profile.' },
      { status: 500 }
    );
  }
}
