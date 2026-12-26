import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const courseId = typeof body?.courseId === 'string' ? body.courseId.trim() : '';
    const status =
      body?.status === 'Draft' || body?.status === 'Published' || body?.status === 'Archived'
        ? body.status
        : null;

    if (!courseId || !status) {
      return NextResponse.json(
        { error: 'courseId and valid status (Draft, Published, Archived) are required.' },
        { status: 400 }
      );
    }

    const updated = await query<{ id: string; name: string; status: string }>(
      `UPDATE programs SET status = $1, updated_at = NOW() WHERE id = $2
       RETURNING id, name, status`,
      [status, courseId]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: status === 'Published' ? 'COURSE_PUBLISHED' : 'COURSE_STATUS_CHANGED',
      entityType: 'program',
      entityId: courseId,
      details: `Admin set "${updated.rows[0].name}" status to ${status}`,
    });

    return NextResponse.json({ success: true, course: updated.rows[0] });
  } catch (err) {
    console.error('Admin course update error:', err);
    return NextResponse.json({ error: 'Failed to update course status.' }, { status: 500 });
  }
}
