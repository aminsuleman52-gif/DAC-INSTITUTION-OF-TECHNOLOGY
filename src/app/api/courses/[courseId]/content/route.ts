import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentSession, requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

async function findCourseWithOwner(courseId: string) {
  const res = await query<{
    id: string;
    slug: string;
    title: string;
    description: string;
    category: string | null;
    thumbnailUrl: string | null;
    level: string;
    duration: string;
    priceUSD: number;
    priceETB: number;
    mode: string;
    status: string;
    schoolId: string;
    instructorId: string | null;
    school: string;
  }>(
    `SELECT p.id, p.slug, p.name AS title, p.description, p.category,
            p.thumbnail_url AS "thumbnailUrl", p.level, p.duration,
            p.price_usd AS "priceUSD", p.price_etb AS "priceETB",
            p.mode, p.status, p.school_id AS "schoolId",
            p.instructor_id AS "instructorId", s.title AS school
     FROM programs p
     JOIN schools s ON s.id = p.school_id
     WHERE p.id = $1 OR p.slug = $1
     LIMIT 1`,
    [courseId]
  );
  return res.rows[0] ?? null;
}

export async function GET(
  _request: NextRequest,
  context: { params: { courseId: string } }
) {
  try {
    const { courseId } = context.params;
    const course = await findCourseWithOwner(courseId);

    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const session = await getCurrentSession();
    const isAdmin = session?.role === 'admin';
    const isOwnerInstructor =
      session?.role === 'instructor' && Boolean(course.instructorId) && course.instructorId === session.userId;

    // Draft / Archived courses are restricted strictly to admins and the owning instructor
    if (course.status !== 'Published' && !isAdmin && !isOwnerInstructor) {
      if (!session) {
        return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
      }
      return NextResponse.json(
        { error: 'Forbidden: this course is not published.' },
        { status: 403 }
      );
    }

    let isEnrolled = false;
    if (session?.role === 'student') {
      const enrollRes = await query<{ id: string }>(
        'SELECT id FROM enrollments WHERE user_id = $1 AND program_id = $2 LIMIT 1',
        [session.userId, course.id]
      );
      isEnrolled = enrollRes.rows.length > 0;
    }

    const canAccessFullContent = isAdmin || isOwnerInstructor || isEnrolled;

    const modulesRes = await query(
      `SELECT id, module_number AS "moduleNumber", title, topics,
              duration_weeks AS "durationWeeks", lab_projects_count AS "labProjectsCount"
       FROM program_modules
       WHERE program_id = $1
       ORDER BY module_number ASC`,
      [course.id]
    );

    const { instructorId: _omittedInstructorId, ...publicCourse } = course;

    if (!canAccessFullContent) {
      return NextResponse.json({
        course: publicCourse,
        modules: modulesRes.rows,
        lessons: [],
        assessments: [],
        hasFullAccess: false,
      });
    }

    const [lessonsRes, assessmentsRes] = await Promise.all([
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
        `SELECT id, title, type, instructions, max_score AS "maxScore",
                due_date AS "dueDate", status
         FROM assessments
         WHERE program_id = $1
           AND ($2::boolean OR status = 'Published')
         ORDER BY created_at DESC`,
        [course.id, isAdmin || isOwnerInstructor]
      ),
    ]);

    return NextResponse.json({
      course: publicCourse,
      modules: modulesRes.rows,
      lessons: lessonsRes.rows,
      assessments: assessmentsRes.rows,
      hasFullAccess: true,
    });
  } catch (err) {
    console.error('Course content GET error:', err);
    return NextResponse.json({ error: 'Failed to load course content.' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  context: { params: { courseId: string } }
) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { courseId } = context.params;
    const course = await findCourseWithOwner(courseId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    if (session.role !== 'admin' && course.instructorId !== session.userId) {
      return NextResponse.json(
        { error: 'Forbidden: you do not own this course.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const action = body?.action;

    if (action === 'create_module') {
      const title = typeof body?.title === 'string' ? body.title.trim() : '';
      if (!title) {
        return NextResponse.json({ error: 'Module title is required.' }, { status: 400 });
      }
      const durationWeeks = Math.max(1, Number(body?.durationWeeks) || 2);
      const countRes = await query<{ max_num: number }>(
        'SELECT COALESCE(MAX(module_number), 0)::int AS max_num FROM program_modules WHERE program_id = $1',
        [course.id]
      );
      const moduleNumber = (countRes.rows[0]?.max_num || 0) + 1;
      const modId = `mod-${Date.now()}`;

      const inserted = await query(
        `INSERT INTO program_modules (id, program_id, module_number, title, topics, duration_weeks)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6)
         RETURNING id, module_number AS "moduleNumber", title, duration_weeks AS "durationWeeks"`,
        [modId, course.id, moduleNumber, title, JSON.stringify([]), durationWeeks]
      );

      await logActivity({
        actorId: session.userId,
        actorName: session.name,
        actorRole: session.role,
        action: 'MODULE_CREATED',
        entityType: 'module',
        entityId: modId,
        details: `Added topic "${title}" to course ${course.id}`,
      });

      return NextResponse.json({ success: true, module: inserted.rows[0] }, { status: 201 });
    }

    if (action === 'create_lesson') {
      const moduleId = typeof body?.moduleId === 'string' ? body.moduleId.trim() : '';
      const title = typeof body?.title === 'string' ? body.title.trim() : '';
      const description = typeof body?.description === 'string' ? body.description.trim() : '';
      const videoUrl = typeof body?.videoUrl === 'string' ? body.videoUrl.trim() : '';
      const materialUrl = typeof body?.materialUrl === 'string' ? body.materialUrl.trim() : '';
      const duration = typeof body?.duration === 'string' && body.duration.trim() ? body.duration.trim() : '30:00';

      if (!moduleId || !title) {
        return NextResponse.json(
          { error: 'Module and lesson title are required.' },
          { status: 400 }
        );
      }

      const modCheck = await query<{ id: string }>(
        'SELECT id FROM program_modules WHERE id = $1 AND program_id = $2 LIMIT 1',
        [moduleId, course.id]
      );
      if (modCheck.rows.length === 0) {
        return NextResponse.json(
          { error: 'Target module does not belong to this course.' },
          { status: 400 }
        );
      }

      const countRes = await query<{ max_ord: number }>(
        'SELECT COALESCE(MAX(lesson_order), 0)::int AS max_ord FROM lessons WHERE module_id = $1',
        [moduleId]
      );
      const lessonOrder = (countRes.rows[0]?.max_ord || 0) + 1;

      const inserted = await query(
        `INSERT INTO lessons (module_id, program_id, lesson_order, title, description, video_url, material_url, duration)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, module_id AS "moduleId", lesson_order AS "lessonOrder", title, description, video_url AS "videoUrl", material_url AS "materialUrl", duration`,
        [moduleId, course.id, lessonOrder, title, description, videoUrl, materialUrl, duration]
      );

      await logActivity({
        actorId: session.userId,
        actorName: session.name,
        actorRole: session.role,
        action: 'LESSON_CREATED',
        entityType: 'lesson',
        entityId: inserted.rows[0].id,
        details: `Added lesson "${title}" to course ${course.id}`,
      });

      return NextResponse.json({ success: true, lesson: inserted.rows[0] }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    console.error('Course content POST error:', err);
    return NextResponse.json({ error: 'Failed to add course content.' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: { courseId: string } }
) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { courseId } = context.params;
    const course = await findCourseWithOwner(courseId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    if (session.role !== 'admin' && course.instructorId !== session.userId) {
      return NextResponse.json(
        { error: 'Forbidden: you do not own this course.' },
        { status: 403 }
      );
    }

    const type = request.nextUrl.searchParams.get('type');
    const id = request.nextUrl.searchParams.get('id');

    if (!type || !id) {
      return NextResponse.json({ error: 'type and id are required.' }, { status: 400 });
    }

    if (type === 'module') {
      await query('DELETE FROM program_modules WHERE id = $1 AND program_id = $2', [id, course.id]);
    } else if (type === 'lesson') {
      await query('DELETE FROM lessons WHERE id = $1 AND program_id = $2', [id, course.id]);
    } else {
      return NextResponse.json({ error: 'Invalid type.' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Course content DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete content.' }, { status: 500 });
  }
}
