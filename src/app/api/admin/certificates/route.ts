import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const certificateId =
      typeof body?.certificateId === 'string' && body.certificateId.trim()
        ? body.certificateId.trim().toUpperCase()
        : `DAC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const studentName = typeof body?.studentName === 'string' ? body.studentName.trim() : '';
    const studentEmail = typeof body?.studentEmail === 'string' ? body.studentEmail.trim().toLowerCase() : null;
    const courseTitle = typeof body?.courseTitle === 'string' ? body.courseTitle.trim() : '';
    const schoolName = typeof body?.schoolName === 'string' ? body.schoolName.trim() : null;
    const grade = typeof body?.grade === 'string' ? body.grade.trim() : 'Distinction';
    const finalScore = Number.isFinite(Number(body?.finalScore)) ? Number(body.finalScore) : 95;

    if (!studentName || !courseTitle) {
      return NextResponse.json(
        { error: 'studentName and courseTitle are required.' },
        { status: 400 }
      );
    }

    let userId: string | null = null;
    if (studentEmail) {
      const userRes = await query<{ id: string }>(
        'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1',
        [studentEmail]
      );
      userId = userRes.rows[0]?.id ?? null;
    }

    const inserted = await query(
      `INSERT INTO certificates
         (id, user_id, learner_name, learner_email, course_title, school_name, final_score, grade, verification_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Verified on Blockchain')
       RETURNING *`,
      [certificateId, userId, studentName, studentEmail, courseTitle, schoolName, finalScore, grade]
    );

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'CERTIFICATE_ISSUED',
      entityType: 'certificate',
      entityId: certificateId,
      details: `Issued certificate ${certificateId} to ${studentName} (${courseTitle})`,
    });

    return NextResponse.json({ success: true, certificate: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Issue certificate error:', err);
    return NextResponse.json({ error: 'Failed to issue certificate.' }, { status: 500 });
  }
}
