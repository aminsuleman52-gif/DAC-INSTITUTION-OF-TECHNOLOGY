import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const [enrollmentsRes, labsRes, certsRes, cartRes] = await Promise.all([
      query(
        `SELECT e.id,
                p.id AS "programId",
                p.slug,
                p.name AS title,
                s.title AS school,
                e.current_module AS "currentModule",
                e.progress_percent AS "progressPercent",
                e.situation
         FROM enrollments e
         JOIN programs p ON p.id = e.program_id
         JOIN schools s ON s.id = p.school_id
         WHERE e.user_id = $1
         ORDER BY e.enrolled_at DESC`,
        [session.userId]
      ),
      query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
         FROM submissions
         WHERE student_id = $1 AND status = 'Graded'`,
        [session.userId]
      ),
      query<{ count: number }>(
        `SELECT COUNT(*)::int AS count
         FROM certificates
         WHERE (user_id = $1 OR LOWER(learner_email) = $2) AND status = 'valid'`,
        [session.userId, session.email.toLowerCase()]
      ),
      query<{ count: number }>(
        'SELECT COUNT(*)::int AS count FROM cart_items WHERE user_id = $1',
        [session.userId]
      ),
    ]);

    return NextResponse.json({
      enrollments: enrollmentsRes.rows,
      completedLabsCount: labsRes.rows[0]?.count ?? 0,
      certificatesCount: certsRes.rows[0]?.count ?? 0,
      cartCount: cartRes.rows[0]?.count ?? 0,
    });
  } catch (err) {
    console.error('Student dashboard error:', err);
    return NextResponse.json(
      { error: 'Failed to load student dashboard.' },
      { status: 500 }
    );
  }
}
