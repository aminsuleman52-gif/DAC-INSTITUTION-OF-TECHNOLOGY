import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const programId = request.nextUrl.searchParams.get('programId');

    if (session.role === 'student') {
      const res = await query(
        `SELECT a.id,
                a.program_id AS "programId",
                p.name AS "courseTitle",
                a.title,
                a.type,
                a.instructions,
                a.max_score AS "maxScore",
                a.due_date AS "dueDate",
                a.questions,
                a.status,
                s.id AS "submissionId",
                s.status AS "submissionStatus",
                s.score,
                s.feedback,
                s.repo_url AS "repoUrl",
                s.answer_text AS "answerText",
                s.submitted_at AS "submittedAt"
         FROM assessments a
         JOIN programs p ON p.id = a.program_id
         JOIN enrollments e ON e.program_id = a.program_id AND e.user_id = $1
         LEFT JOIN submissions s ON s.assessment_id = a.id AND s.student_id = $1
         WHERE a.status = 'Published'
           AND ($2::text IS NULL OR a.program_id = $2)
         ORDER BY a.due_date ASC NULLS LAST, a.created_at DESC`,
        [session.userId, programId || null]
      );
      return NextResponse.json({ assessments: res.rows });
    }

    // Instructor or Admin view
    const res = await query(
      `SELECT a.id,
              a.program_id AS "programId",
              p.name AS "courseTitle",
              a.title,
              a.type,
              a.instructions,
              a.max_score AS "maxScore",
              a.due_date AS "dueDate",
              a.questions,
              a.status,
              a.created_at AS "createdAt",
              COUNT(s.id)::int AS "submissionsCount"
       FROM assessments a
       JOIN programs p ON p.id = a.program_id
       LEFT JOIN submissions s ON s.assessment_id = a.id
       WHERE ($1 = 'admin' OR p.instructor_id = $2)
         AND ($3::text IS NULL OR a.program_id = $3)
       GROUP BY a.id, p.name
       ORDER BY a.created_at DESC`,
      [session.role, session.userId, programId || null]
    );

    return NextResponse.json({ assessments: res.rows });
  } catch (err) {
    console.error('Assessments GET error:', err);
    return NextResponse.json({ error: 'Failed to load assessments.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const programId = typeof body?.programId === 'string' ? body.programId.trim() : '';
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const type =
      body?.type === 'Midterm Exam' || body?.type === 'Final Exam' ? body.type : 'Assignment';
    const instructions = typeof body?.instructions === 'string' ? body.instructions.trim() : '';
    const maxScore = Math.max(1, Math.min(1000, Number(body?.maxScore) || 100));
    const dueDate = typeof body?.dueDate === 'string' && body.dueDate ? body.dueDate : null;
    const status = body?.status === 'Draft' ? 'Draft' : 'Published';
    const questions = Array.isArray(body?.questions) ? body.questions : [];

    if (!programId || !title || !instructions) {
      return NextResponse.json(
        { error: 'Course, title, and instructions are required.' },
        { status: 400 }
      );
    }

    const courseCheck = await query<{ instructor_id: string | null }>(
      'SELECT instructor_id FROM programs WHERE id = $1 LIMIT 1',
      [programId]
    );
    if (courseCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }
    if (session.role !== 'admin' && courseCheck.rows[0].instructor_id !== session.userId) {
      return NextResponse.json(
        { error: 'Forbidden: you do not own this course.' },
        { status: 403 }
      );
    }

    const inserted = await query(
      `INSERT INTO assessments
         (program_id, created_by, title, type, instructions, max_score, due_date, questions, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
       RETURNING id, program_id AS "programId", title, type, max_score AS "maxScore", due_date AS "dueDate", status`,
      [
        programId,
        session.userId,
        title,
        type,
        instructions,
        maxScore,
        dueDate,
        JSON.stringify(questions),
        status,
      ]
    );

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'ASSESSMENT_CREATED',
      entityType: 'assessment',
      entityId: inserted.rows[0].id,
      details: `Created ${type}: "${title}" (${status})`,
    });

    return NextResponse.json({ success: true, assessment: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Assessments POST error:', err);
    return NextResponse.json({ error: 'Failed to create assessment.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Assessment id is required.' }, { status: 400 });
    }

    const ownerRes = await query<{ instructor_id: string | null }>(
      `SELECT p.instructor_id
       FROM assessments a
       JOIN programs p ON p.id = a.program_id
       WHERE a.id = $1
       LIMIT 1`,
      [id]
    );
    if (ownerRes.rows.length === 0) {
      return NextResponse.json({ error: 'Assessment not found.' }, { status: 404 });
    }
    if (session.role !== 'admin' && ownerRes.rows[0].instructor_id !== session.userId) {
      return NextResponse.json(
        { error: 'Forbidden: you do not own this assessment.' },
        { status: 403 }
      );
    }

    const title = typeof body?.title === 'string' && body.title.trim() ? body.title.trim() : null;
    const instructions =
      typeof body?.instructions === 'string' && body.instructions.trim()
        ? body.instructions.trim()
        : null;
    const status =
      body?.status === 'Draft' || body?.status === 'Published' ? body.status : null;
    const dueDate = typeof body?.dueDate === 'string' && body.dueDate ? body.dueDate : null;
    const maxScore = body?.maxScore !== undefined ? Math.max(1, Number(body.maxScore)) : null;

    const updated = await query(
      `UPDATE assessments
       SET title = COALESCE($1, title),
           instructions = COALESCE($2, instructions),
           status = COALESCE($3, status),
           due_date = COALESCE($4, due_date),
           max_score = COALESCE($5, max_score),
           updated_at = NOW()
       WHERE id = $6
       RETURNING id, title, type, status`,
      [title, instructions, status, dueDate, maxScore, id]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Assessment not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'ASSESSMENT_UPDATED',
      entityType: 'assessment',
      entityId: id,
      details: `Updated ${updated.rows[0].type} "${updated.rows[0].title}" (${updated.rows[0].status})`,
    });

    return NextResponse.json({ success: true, assessment: updated.rows[0] });
  } catch (err) {
    console.error('Assessments PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update assessment.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Assessment id is required.' }, { status: 400 });
    }

    const ownerRes = await query<{ instructor_id: string | null }>(
      `SELECT p.instructor_id
       FROM assessments a
       JOIN programs p ON p.id = a.program_id
       WHERE a.id = $1
       LIMIT 1`,
      [id]
    );
    if (ownerRes.rows.length === 0) {
      return NextResponse.json({ error: 'Assessment not found.' }, { status: 404 });
    }
    if (session.role !== 'admin' && ownerRes.rows[0].instructor_id !== session.userId) {
      return NextResponse.json(
        { error: 'Forbidden: you do not own this assessment.' },
        { status: 403 }
      );
    }

    await query('DELETE FROM assessments WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Assessments DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete assessment.' }, { status: 500 });
  }
}
