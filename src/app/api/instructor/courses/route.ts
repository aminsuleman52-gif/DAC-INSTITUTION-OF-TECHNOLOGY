import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

function toSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) +
    '-' +
    Math.random().toString(36).slice(2, 6)
  );
}

export async function GET() {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const res = await query(
      `SELECT p.id,
              p.slug,
              p.name AS title,
              p.description,
              p.school_id AS "schoolId",
              s.title AS school,
              COALESCE(p.category, s.title) AS category,
              COALESCE(p.thumbnail_url, '/thumbnails/course-default.jpg') AS "thumbnailUrl",
              p.level,
              p.duration,
              p.price_usd AS "priceUSD",
              p.price_etb AS "priceETB",
              p.mode,
              p.status,
              COUNT(DISTINCT e.id)::int AS "studentsCount",
              COUNT(DISTINCT m.id)::int AS "modulesCount",
              COUNT(DISTINCT l.id)::int AS "lessonsCount",
              COALESCE(ROUND(AVG(e.progress_percent))::int, 0) || '%' AS "completionRate",
              p.updated_at AS "updatedAt"
       FROM programs p
       JOIN schools s ON s.id = p.school_id
       LEFT JOIN enrollments e ON e.program_id = p.id
       LEFT JOIN program_modules m ON m.program_id = p.id
       LEFT JOIN lessons l ON l.program_id = p.id
       WHERE ($1 = 'admin' OR p.instructor_id = $2)
       GROUP BY p.id, s.title
       ORDER BY p.updated_at DESC`,
      [session.role, session.userId]
    );

    const schoolsRes = await query('SELECT id, title FROM schools ORDER BY title ASC');
    return NextResponse.json({ courses: res.rows, schools: schoolsRes.rows });
  } catch (err) {
    console.error('Instructor courses GET error:', err);
    return NextResponse.json({ error: 'Failed to load courses.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    const schoolId = typeof body?.schoolId === 'string' ? body.schoolId.trim() : 'sch-ai';
    const category = typeof body?.category === 'string' ? body.category.trim() : 'Technology';
    const thumbnailUrl =
      typeof body?.thumbnailUrl === 'string' && body.thumbnailUrl.trim()
        ? body.thumbnailUrl.trim()
        : '/thumbnails/course-default.jpg';
    const level =
      body?.level === 'Foundational' || body?.level === 'Executive' ? body.level : 'Professional';
    const duration = typeof body?.duration === 'string' && body.duration.trim() ? body.duration.trim() : '12 Weeks';
    const priceUSD = Math.max(0, Number(body?.priceUSD) || 0);
    const priceETB = Math.max(0, Number(body?.priceETB) || priceUSD * 120);
    const mode =
      body?.mode === 'Online Self-Paced' || body?.mode === 'Live Laboratory' ? body.mode : 'Hybrid';
    const status = body?.status === 'Published' ? 'Published' : 'Draft';

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Course title and description are required.' },
        { status: 400 }
      );
    }

    const id = `prog-${Date.now()}`;
    const slug = toSlug(title);

    const inserted = await query(
      `INSERT INTO programs
         (id, school_id, instructor_id, slug, name, category, thumbnail_url, level, duration, price_usd, price_etb, mode, status, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING id, slug, name AS title, status`,
      [
        id,
        schoolId,
        session.userId,
        slug,
        title,
        category,
        thumbnailUrl,
        level,
        duration,
        priceUSD,
        priceETB,
        mode,
        status,
        description,
      ]
    );

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: status === 'Published' ? 'COURSE_PUBLISHED' : 'COURSE_DRAFT_SAVED',
      entityType: 'program',
      entityId: id,
      details: `${status === 'Published' ? 'Published' : 'Saved draft'} course "${title}"`,
    });

    return NextResponse.json({ success: true, course: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Create course error:', err);
    return NextResponse.json({ error: 'Failed to create course.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: 'Course id is required.' }, { status: 400 });
    }

    const existing = await query<{ id: string; instructor_id: string | null; name: string }>(
      'SELECT id, instructor_id, name FROM programs WHERE id = $1 LIMIT 1',
      [id]
    );
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const ownerId = existing.rows[0].instructor_id;
    if (session.role !== 'admin' && ownerId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden: you do not own this course.' }, { status: 403 });
    }

    const title = typeof body?.title === 'string' && body.title.trim() ? body.title.trim() : null;
    const description =
      typeof body?.description === 'string' && body.description.trim() ? body.description.trim() : null;
    const category = typeof body?.category === 'string' ? body.category.trim() : null;
    const thumbnailUrl = typeof body?.thumbnailUrl === 'string' ? body.thumbnailUrl.trim() : null;
    const schoolId = typeof body?.schoolId === 'string' ? body.schoolId.trim() : null;
    const duration = typeof body?.duration === 'string' ? body.duration.trim() : null;
    const priceUSD = body?.priceUSD !== undefined ? Math.max(0, Number(body.priceUSD)) : null;
    const priceETB = body?.priceETB !== undefined ? Math.max(0, Number(body.priceETB)) : null;
    const status =
      body?.status === 'Draft' || body?.status === 'Published' || body?.status === 'Archived'
        ? body.status
        : null;

    const updated = await query(
      `UPDATE programs
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           category = COALESCE($3, category),
           thumbnail_url = COALESCE($4, thumbnail_url),
           school_id = COALESCE($5, school_id),
           duration = COALESCE($6, duration),
           price_usd = COALESCE($7, price_usd),
           price_etb = COALESCE($8, price_etb),
           status = COALESCE($9, status),
           updated_at = NOW()
       WHERE id = $10
       RETURNING id, name AS title, status`,
      [title, description, category, thumbnailUrl, schoolId, duration, priceUSD, priceETB, status, id]
    );

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: status === 'Published' ? 'COURSE_PUBLISHED' : 'COURSE_UPDATED',
      entityType: 'program',
      entityId: id,
      details: `Updated course "${updated.rows[0].title}" (Status: ${updated.rows[0].status})`,
    });

    return NextResponse.json({ success: true, course: updated.rows[0] });
  } catch (err) {
    console.error('Update course error:', err);
    return NextResponse.json({ error: 'Failed to update course.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['instructor', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Course id is required.' }, { status: 400 });
    }

    const existing = await query<{ instructor_id: string | null; name: string }>(
      'SELECT instructor_id, name FROM programs WHERE id = $1 LIMIT 1',
      [id]
    );
    if (existing.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    if (
      session.role !== 'admin' &&
      existing.rows[0].instructor_id !== session.userId
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await query('DELETE FROM programs WHERE id = $1', [id]);
    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'COURSE_DELETED',
      entityType: 'program',
      entityId: id,
      details: `Deleted course "${existing.rows[0].name}"`,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete course error:', err);
    return NextResponse.json({ error: 'Cannot delete course with active orders.' }, { status: 400 });
  }
}
