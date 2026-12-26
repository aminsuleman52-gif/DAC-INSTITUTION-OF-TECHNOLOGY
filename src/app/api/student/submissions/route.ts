import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['student']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const assessmentId = typeof body?.assessmentId === 'string' ? body.assessmentId : null;
    const programId = typeof body?.programId === 'string' ? body.programId.trim() : '';
    const assignmentTitle =
      typeof body?.assignmentTitle === 'string' ? body.assignmentTitle.trim() : '';
    const answerText = typeof body?.answerText === 'string' ? body.answerText.trim() : '';
    const repoUrl = typeof body?.repoUrl === 'string' ? body.repoUrl.trim() : '';

    if (!programId || !assignmentTitle || (!answerText && !repoUrl)) {
      return NextResponse.json(
        { error: 'Please provide your written answer or repository link.' },
        { status: 400 }
      );
    }

    const enrollRes = await query<{ id: string }>(
      'SELECT id FROM enrollments WHERE user_id = $1 AND program_id = $2 LIMIT 1',
      [session.userId, programId]
    );
    if (enrollRes.rows.length === 0) {
      return NextResponse.json(
        { error: 'You must be enrolled in this course to submit work.' },
        { status: 403 }
      );
    }

    if (assessmentId) {
      const assessCheck = await query<{ id: string }>(
        `SELECT id FROM assessments WHERE id = $1 AND program_id = $2 AND status = 'Published' LIMIT 1`,
        [assessmentId, programId]
      );
      if (assessCheck.rows.length === 0) {
        return NextResponse.json(
          { error: 'Invalid or unpublished assessment for this course.' },
          { status: 404 }
        );
      }
    }

    const inserted = await query(
      `INSERT INTO submissions
         (enrollment_id, assessment_id, student_id, program_id, assignment_title, repo_url, answer_text, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending')
       RETURNING id, status, submitted_at AS "submittedAt"`,
      [
        enrollRes.rows[0].id,
        assessmentId,
        session.userId,
        programId,
        assignmentTitle,
        repoUrl || null,
        answerText || null,
      ]
    );

    await query(
      'UPDATE enrollments SET last_active_at = NOW() WHERE id = $1',
      [enrollRes.rows[0].id]
    );

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'SUBMISSION_CREATED',
      entityType: 'submission',
      entityId: inserted.rows[0].id,
      details: `Submitted "${assignmentTitle}"`,
    });

    return NextResponse.json({ success: true, submission: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Student submission POST error:', err);
    return NextResponse.json({ error: 'Failed to submit work.' }, { status: 500 });
  }
}
