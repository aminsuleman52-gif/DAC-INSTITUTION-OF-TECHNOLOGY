import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    const isActive = typeof body?.isActive === 'boolean' ? body.isActive : undefined;

    if (!userId || isActive === undefined) {
      return NextResponse.json(
        { error: 'userId and isActive boolean are required.' },
        { status: 400 }
      );
    }

    if (userId === session.userId && !isActive) {
      return NextResponse.json(
        { error: 'You cannot deactivate your own active admin account.' },
        { status: 400 }
      );
    }

    const updated = await query<{ id: string; name: string; email: string; is_active: boolean }>(
      `UPDATE users SET is_active = $1, updated_at = NOW() WHERE id = $2
       RETURNING id, name, email, is_active`,
      [isActive, userId]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      entityType: 'user',
      entityId: userId,
      details: `${isActive ? 'Activated' : 'Deactivated'} user ${updated.rows[0].email}`,
    });

    return NextResponse.json({ success: true, user: updated.rows[0] });
  } catch (err) {
    console.error('Admin user update error:', err);
    return NextResponse.json({ error: 'Failed to update user.' }, { status: 500 });
  }
}
