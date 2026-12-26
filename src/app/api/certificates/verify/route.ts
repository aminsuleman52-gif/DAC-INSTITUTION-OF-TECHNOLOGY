import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id')?.trim().toUpperCase();
  if (!id) {
    return NextResponse.json(
      { found: false, message: 'Certificate ID is required.' },
      { status: 400 }
    );
  }

  try {
    const res = await query<{
      id: string;
      learner_name: string;
      course_title: string;
      issue_date: string;
      grade: string | null;
      issuer: string;
      status: 'valid' | 'revoked';
    }>(
      `SELECT id, learner_name, course_title, TO_CHAR(issue_date, 'FMMonth DD, YYYY') AS issue_date,
              grade, issuer, status
       FROM certificates
       WHERE UPPER(id) = $1
       LIMIT 1`,
      [id]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ found: false, certificate: null }, { status: 404 });
    }

    const row = res.rows[0];
    return NextResponse.json({
      found: true,
      certificate: {
        id: row.id,
        learner: row.learner_name,
        course: row.course_title,
        issueDate: row.issue_date,
        grade: row.grade || undefined,
        issuer: row.issuer,
        status: row.status,
      },
    });
  } catch (err) {
    console.error('Certificate verification error:', err);
    return NextResponse.json(
      { found: false, message: 'Server error while verifying certificate.' },
      { status: 500 }
    );
  }
}
