import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function GET(
  _request: NextRequest,
  context: { params: { courseId: string } }
) {
  const { session, errorResponse } = await requireAuth(['student']);
  if (errorResponse) return errorResponse;

  try {
    const { courseId } = context.params;
    const courseRes = await query(
      `SELECT p.id, p.slug, p.name AS title, p.description, s.title AS school
       FROM programs p
       JOIN schools s ON s.id = p.school_id
       WHERE p.id = $1 OR p.slug = $1
       LIMIT 1`,
      [courseId]
    );

    if (courseRes.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const course = courseRes.rows[0];
    const enrollRes = await query(
      'SELECT id, progress_percent AS "progressPercent" FROM enrollments WHERE user_id = $1 AND program_id = $2 LIMIT 1',
      [session.userId, course.id]
    );

    if (enrollRes.rows.length === 0) {
      return NextResponse.json(
        { error: 'You are not enrolled in this course. Please enroll before accessing lessons.' },
        { status: 403 }
      );
    }

    const [modulesRes, lessonsRes, progressRes, commentsRes, assessmentsRes] = await Promise.all([
      query(
        `SELECT id, module_number AS "moduleNumber", title, topics,
                duration_weeks AS "durationWeeks", lab_projects_count AS "labProjectsCount"
         FROM program_modules
         WHERE program_id = $1
         ORDER BY module_number ASC`,
        [course.id]
      ),
      query(
        `SELECT id, module_id AS "moduleId", lesson_order AS "lessonOrder",
                title, description, video_url AS "videoUrl",
                material_url AS "materialUrl", duration
         FROM lessons
         WHERE program_id = $1
         ORDER BY lesson_order ASC, created_at ASC`,
        [course.id]
      ),
      query(
        `SELECT lesson_id AS "lessonId", completed, bookmarked
         FROM lesson_progress
         WHERE user_id = $1 AND program_id = $2`,
        [session.userId, course.id]
      ),
      query(
        `SELECT lc.id, lc.lesson_id AS "lessonId", lc.content,
                u.name AS "authorName", u.role AS "authorRole",
                TO_CHAR(lc.created_at, 'Mon DD, YYYY HH12:MI AM') AS "createdAt"
         FROM lesson_comments lc
         JOIN users u ON u.id = lc.user_id
         JOIN lessons l ON l.id = lc.lesson_id
         WHERE l.program_id = $1
         ORDER BY lc.created_at DESC`,
        [course.id]
      ),
      query(
        `SELECT a.id, a.title, a.type, a.instructions, a.max_score AS "maxScore",
                a.due_date AS "dueDate",
                s.status AS "submissionStatus", s.score, s.feedback
         FROM assessments a
         LEFT JOIN submissions s ON s.assessment_id = a.id AND s.student_id = $2
         WHERE a.program_id = $1 AND a.status = 'Published'
         ORDER BY a.due_date ASC NULLS LAST`,
        [course.id, session.userId]
      ),
    ]);

    return NextResponse.json({
      course,
      enrollment: enrollRes.rows[0],
      modules: modulesRes.rows,
      lessons: lessonsRes.rows,
      progress: progressRes.rows,
      comments: commentsRes.rows,
      assessments: assessmentsRes.rows,
    });
  } catch (err) {
    console.error('Student classroom GET error:', err);
    return NextResponse.json({ error: 'Failed to load classroom.' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  context: { params: { courseId: string } }
) {
  const { session, errorResponse } = await requireAuth(['student']);
  if (errorResponse) return errorResponse;

  try {
    const { courseId } = context.params;
    const body = await request.json();
    const action = body?.action;

    const courseRes = await query<{ id: string }>(
      'SELECT id FROM programs WHERE id = $1 OR slug = $1 LIMIT 1',
      [courseId]
    );
    if (courseRes.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }
    const programId = courseRes.rows[0].id;

    const enrollCheck = await query<{ id: string }>(
      'SELECT id FROM enrollments WHERE user_id = $1 AND program_id = $2 LIMIT 1',
      [session.userId, programId]
    );
    if (enrollCheck.rows.length === 0) {
      return NextResponse.json(
        { error: 'You must be enrolled in this course to track progress or participate in discussions.' },
        { status: 403 }
      );
    }

    if (action === 'toggle_progress') {
      const lessonId = typeof body?.lessonId === 'string' ? body.lessonId : '';
      if (!lessonId) {
        return NextResponse.json({ error: 'lessonId is required.' }, { status: 400 });
      }

      const lessonCheck = await query<{ id: string }>(
        'SELECT id FROM lessons WHERE id = $1 AND program_id = $2 LIMIT 1',
        [lessonId, programId]
      );
      if (lessonCheck.rows.length === 0) {
        return NextResponse.json({ error: 'Lesson does not belong to this course.' }, { status: 404 });
      }

      const existing = await query<{ completed: boolean; bookmarked: boolean }>(
        'SELECT completed, bookmarked FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2',
        [session.userId, lessonId]
      );

      const nextCompleted =
        typeof body?.completed === 'boolean'
          ? body.completed
          : existing.rows[0]?.completed ?? false;
      const nextBookmarked =
        typeof body?.bookmarked === 'boolean'
          ? body.bookmarked
          : existing.rows[0]?.bookmarked ?? false;

      await query(
        `INSERT INTO lesson_progress (user_id, lesson_id, program_id, completed, bookmarked, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (user_id, lesson_id) DO UPDATE SET
           completed = EXCLUDED.completed,
           bookmarked = EXCLUDED.bookmarked,
           updated_at = NOW()`,
        [session.userId, lessonId, programId, nextCompleted, nextBookmarked]
      );

      // Recalculate enrollment progress percentage
      const counts = await query<{ total: number; done: number }>(
        `SELECT
           (SELECT COUNT(*)::int FROM lessons WHERE program_id = $1) AS total,
           (SELECT COUNT(*)::int FROM lesson_progress WHERE user_id = $2 AND program_id = $1 AND completed = TRUE) AS done`,
        [programId, session.userId]
      );
      const total = counts.rows[0]?.total || 0;
      const done = counts.rows[0]?.done || 0;
      const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

      await query(
        `UPDATE enrollments
         SET progress_percent = $1,
             last_active_at = NOW(),
             situation = CASE WHEN $1 = 100 THEN 'Completed' ELSE situation END
         WHERE user_id = $2 AND program_id = $3`,
        [pct, session.userId, programId]
      );

      return NextResponse.json({
        success: true,
        completed: nextCompleted,
        bookmarked: nextBookmarked,
        progressPercent: pct,
      });
    }

    if (action === 'add_comment') {
      const lessonId = typeof body?.lessonId === 'string' ? body.lessonId : '';
      const content = typeof body?.content === 'string' ? body.content.trim() : '';
      if (!lessonId || !content) {
        return NextResponse.json({ error: 'Lesson and comment content are required.' }, { status: 400 });
      }

      const lessonCheck = await query<{ id: string }>(
        'SELECT id FROM lessons WHERE id = $1 AND program_id = $2 LIMIT 1',
        [lessonId, programId]
      );
      if (lessonCheck.rows.length === 0) {
        return NextResponse.json({ error: 'Lesson does not belong to this course.' }, { status: 404 });
      }

      const inserted = await query(
        `INSERT INTO lesson_comments (lesson_id, user_id, content)
         VALUES ($1, $2, $3)
         RETURNING id, lesson_id AS "lessonId", content, TO_CHAR(created_at, 'Mon DD, YYYY HH12:MI AM') AS "createdAt"`,
        [lessonId, session.userId, content]
      );

      await logActivity({
        actorId: session.userId,
        actorName: session.name,
        actorRole: session.role,
        action: 'LESSON_COMMENT_POSTED',
        entityType: 'lesson',
        entityId: lessonId,
        details: `Posted discussion comment in course ${programId}`,
      });

      return NextResponse.json(
        {
          success: true,
          comment: {
            ...inserted.rows[0],
            authorName: session.name,
            authorRole: session.role,
          },
        },
        { status: 201 }
      );
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    console.error('Student classroom POST error:', err);
    return NextResponse.json({ error: 'Failed to update classroom.' }, { status: 500 });
  }
}
