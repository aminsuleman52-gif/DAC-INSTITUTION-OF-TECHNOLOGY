import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

const VALID_REVIEW_STATUSES = new Set(['Approved', 'Needs Revision', 'Under Review']);

export async function GET() {
  const { errorResponse } = await requireAuth(['sme', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const [coursesRes, assessmentsRes, reviewsRes] = await Promise.all([
      query(
        `SELECT p.id,
                p.slug,
                p.name AS title,
                p.description,
                p.level,
                p.duration,
                p.status,
                s.title AS school,
                COALESCE(u.name, 'DITRI Faculty') AS "instructorName",
                COUNT(DISTINCT m.id)::int AS "modulesCount",
                COUNT(DISTINCT l.id)::int AS "lessonsCount",
                COUNT(DISTINCT a.id)::int AS "assessmentsCount",
                (
                  SELECT sr.review_status
                  FROM sme_reviews sr
                  WHERE sr.program_id = p.id
                  ORDER BY sr.created_at DESC
                  LIMIT 1
                ) AS "latestReviewStatus",
                (
                  SELECT sr.rating
                  FROM sme_reviews sr
                  WHERE sr.program_id = p.id
                  ORDER BY sr.created_at DESC
                  LIMIT 1
                ) AS "latestRating"
         FROM programs p
         JOIN schools s ON s.id = p.school_id
         LEFT JOIN users u ON u.id = p.instructor_id
         LEFT JOIN program_modules m ON m.program_id = p.id
         LEFT JOIN lessons l ON l.program_id = p.id
         LEFT JOIN assessments a ON a.program_id = p.id
         GROUP BY p.id, s.title, u.name
         ORDER BY p.updated_at DESC`
      ),
      query(
        `SELECT a.id,
                a.title,
                a.type,
                a.status,
                a.max_score AS "maxScore",
                p.name AS "courseTitle",
                COALESCE(u.name, 'Faculty') AS "createdBy",
                TO_CHAR(a.due_date, 'Mon DD, YYYY') AS "dueDate"
         FROM assessments a
         JOIN programs p ON p.id = a.program_id
         LEFT JOIN users u ON u.id = a.created_by
         ORDER BY a.created_at DESC`
      ),
      query(
        `SELECT sr.id,
                sr.program_id AS "programId",
                p.name AS "courseTitle",
                s.title AS school,
                sr.reviewer_name AS "reviewerName",
                sr.rating,
                sr.review_status AS "reviewStatus",
                sr.comments,
                TO_CHAR(sr.created_at, 'Mon DD, YYYY HH12:MI AM') AS "createdAt"
         FROM sme_reviews sr
         JOIN programs p ON p.id = sr.program_id
         JOIN schools s ON s.id = p.school_id
         ORDER BY sr.created_at DESC`
      ),
    ]);

    return NextResponse.json({
      courses: coursesRes.rows,
      assessments: assessmentsRes.rows,
      reviews: reviewsRes.rows,
    });
  } catch (err) {
    console.error('SME overview error:', err);
    return NextResponse.json({ error: 'Failed to load SME portal data.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['sme', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const programId = typeof body?.programId === 'string' ? body.programId.trim() : '';
    const comments = typeof body?.comments === 'string' ? body.comments.trim() : '';
    const rating = Math.max(1, Math.min(5, Math.round(Number(body?.rating) || 5)));
    const reviewStatus = VALID_REVIEW_STATUSES.has(body?.reviewStatus)
      ? body.reviewStatus
      : 'Approved';

    if (!programId || !comments) {
      return NextResponse.json(
        { error: 'Program and technical review comments are required.' },
        { status: 400 }
      );
    }

    const progCheck = await query<{ id: string; name: string }>(
      'SELECT id, name FROM programs WHERE id = $1 LIMIT 1',
      [programId]
    );
    if (progCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const inserted = await query(
      `INSERT INTO sme_reviews (program_id, reviewer_id, reviewer_name, rating, review_status, comments)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, program_id AS "programId", rating, review_status AS "reviewStatus", comments`,
      [programId, session.userId, session.name, rating, reviewStatus, comments]
    );

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'SME_REVIEW_SUBMITTED',
      entityType: 'program',
      entityId: programId,
      details: `SME marked "${progCheck.rows[0].name}" as ${reviewStatus} (${rating}/5)`,
    });

    return NextResponse.json({ success: true, review: inserted.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('SME review POST error:', err);
    return NextResponse.json({ error: 'Failed to submit SME review.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['sme', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const id = request.nextUrl.searchParams.get('id')?.trim() || '';
    if (!id) {
      return NextResponse.json({ error: 'Review id is required.' }, { status: 400 });
    }

    const del =
      session.role === 'admin'
        ? await query('DELETE FROM sme_reviews WHERE id = $1 RETURNING id', [id])
        : await query(
            'DELETE FROM sme_reviews WHERE id = $1 AND reviewer_id = $2 RETURNING id',
            [id, session.userId]
          );

    if (del.rowCount === 0) {
      return NextResponse.json({ error: 'Review not found or forbidden.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('SME review DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete SME review.' }, { status: 500 });
  }
}
