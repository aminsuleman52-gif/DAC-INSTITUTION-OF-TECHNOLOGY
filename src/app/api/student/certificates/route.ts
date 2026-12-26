import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';

export async function GET() {
  const { session, errorResponse } = await requireAuth(['student']);
  if (errorResponse) return errorResponse;

  try {
    const res = await query(
      `SELECT id,
              learner_name AS "learnerName",
              course_title AS "courseTitle",
              TO_CHAR(issue_date, 'FMMonth DD, YYYY') AS "issueDate",
              grade,
              status
       FROM certificates
       WHERE (user_id = $1 OR LOWER(learner_email) = $2) AND status = 'valid'
       ORDER BY issue_date DESC`,
      [session.userId, session.email.toLowerCase()]
    );

    return NextResponse.json({ certificates: res.rows });
  } catch (err) {
    console.error('Student certificates GET error:', err);
    return NextResponse.json({ error: 'Failed to load certificates.' }, { status: 500 });
  }
}
