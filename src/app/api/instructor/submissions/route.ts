import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function GET() {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const coursesRes = await query(
      `SELECT p.id,
              p.name AS title,
              s.title AS school,
              COUNT(e.id)::int AS "studentsCount",
              COALESCE(ROUND(AVG(e.progress_percent))::int, 0) || '%' AS "completionRate",
              'Active Cohort' AS cohort
       FROM programs p
       JOIN schools s ON s.id = p.school_id
       LEFT JOIN enrollments e ON e.program_id = p.id
       WHERE ($1 = 'admin' OR p.instructor_id = $2)
       GROUP BY p.id, p.name, s.title
       ORDER BY p.name ASC`,
      [session.role, session.userId]
    );

    const subsRes = await query(
      `SELECT sub.id,
              u.name AS student,
              p.name AS course,
              sub.assignment_title AS assignment,
              TO_CHAR(sub.submitted_at, 'Mon DD, YYYY HH12:MI AM') AS "submittedAt",
              COALESCE(sub.repo_url, '') AS "repoUrl",
              COALESCE(sub.answer_text, '') AS "answerText",
              sub.status,
              sub.score,
              sub.feedback
       FROM submissions sub
       JOIN users u ON u.id = sub.student_id
       JOIN programs p ON p.id = sub.program_id
       WHERE ($1 = 'admin' OR p.instructor_id = $2)
       ORDER BY sub.status ASC, sub.submitted_at DESC`,
      [session.role, session.userId]
    );

    return NextResponse.json({
      courses: coursesRes.rows,
      submissions: subsRes.rows,
    });
  } catch (err) {
    console.error('Instructor data error:', err);
    return NextResponse.json(
      { error: 'Failed to load instructor portal data.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id : '';
    const score = Number(body?.score);
    const feedback = typeof body?.feedback === 'string' ? body.feedback.trim() : '';

    if (!id || Number.isNaN(score) || score < 0 || score > 100) {
      return NextResponse.json(
        { error: 'Valid submission id and score (0-100) are required.' },
        { status: 400 }
      );
    }

    const ownerCheck = await query<{ instructor_id: string | null }>(
      `SELECT p.instructor_id
       FROM submissions sub
       JOIN programs p ON p.id = sub.program_id
       WHERE sub.id = $1
       LIMIT 1`,
      [id]
    );
    if (ownerCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
    }
    if (session.role !== 'admin' && ownerCheck.rows[0].instructor_id !== session.userId) {
      return NextResponse.json(
        { error: 'Forbidden: you cannot grade submissions for courses you do not own.' },
        { status: 403 }
      );
    }

    const res = await query(
      `UPDATE submissions
       SET status = 'Graded',
           score = $1,
           feedback = $2,
           graded_by = $3,
           graded_at = NOW()
       WHERE id = $4
       RETURNING id, status, score, feedback`,
      [score, feedback, session.userId, id]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'SUBMISSION_GRADED',
      entityType: 'submission',
      entityId: id,
      details: `Graded submission (${score}/100)`,
    });

    return NextResponse.json({ success: true, submission: res.rows[0] });
  } catch (err) {
    console.error('Grade submission error:', err);
    return NextResponse.json({ error: 'Failed to save grade.' }, { status: 500 });
  }
}
