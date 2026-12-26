import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';

export async function GET() {
  const { session, errorResponse } = await requireAuth(['student']);
  if (errorResponse) return errorResponse;

  try {
    const res = await query(
      `SELECT p.id,
              p.slug,
              p.name AS title,
              s.title AS school,
              COALESCE(u.name, 'DITRI Faculty') AS instructor,
              e.progress_percent AS progress,
              COALESCE(e.current_module, 'Module 1: Foundations') AS "nextLesson",
              e.situation,
              COUNT(DISTINCT l.id)::int AS "totalLessons",
              COUNT(DISTINCT CASE WHEN lp.completed THEN lp.lesson_id END)::int AS "completedLessons"
       FROM enrollments e
       JOIN programs p ON p.id = e.program_id
       JOIN schools s ON s.id = p.school_id
       LEFT JOIN users u ON u.id = p.instructor_id
       LEFT JOIN lessons l ON l.program_id = p.id
       LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $1
       WHERE e.user_id = $1
       GROUP BY p.id, p.slug, p.name, s.title, u.name, e.progress_percent, e.current_module, e.situation, e.enrolled_at
       ORDER BY e.enrolled_at DESC`,
      [session.userId]
    );

    return NextResponse.json({ courses: res.rows });
  } catch (err) {
    console.error('Student courses GET error:', err);
    return NextResponse.json({ error: 'Failed to load enrolled courses.' }, { status: 500 });
  }
}
