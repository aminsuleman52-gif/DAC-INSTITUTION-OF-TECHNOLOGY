import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  if (session.role === 'instructor') {
    return NextResponse.json(
      { error: 'Forbidden: instructors cannot access student billing or parent records here.' },
      { status: 403 }
    );
  }

  const requestedEmail = request.nextUrl.searchParams.get('email')?.trim().toLowerCase() || '';
  const targetEmail =
    session.role === 'admin'
      ? requestedEmail
      : requestedEmail || session.email.toLowerCase();

  if (!targetEmail) {
    return NextResponse.json({ error: 'Student email is required.' }, { status: 400 });
  }

  try {
    const userRes = await query<{ id: string; name: string; email: string }>(
      'SELECT id, name, email FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [targetEmail]
    );

    if (userRes.rows.length === 0) {
      if (session.role !== 'admin' && targetEmail !== session.email.toLowerCase()) {
        return NextResponse.json(
          { error: 'Forbidden: you are not authorized to access this student record.' },
          { status: 403 }
        );
      }
      return NextResponse.json({
        studentName: null,
        enrollments: [],
        submissions: [],
        orders: [],
      });
    }

    const student = userRes.rows[0];

    if (session.role !== 'admin' && student.email.toLowerCase() !== session.email.toLowerCase()) {
      const guardianLink = await query<{ id: string }>(
        `SELECT id
         FROM parent_consents
         WHERE LOWER(parent_email) = LOWER($1)
           AND LOWER(student_name) = LOWER($2)
           AND status = 'Approved'
         LIMIT 1`,
        [session.email, student.name]
      );

      if (guardianLink.rows.length === 0) {
        return NextResponse.json(
          { error: 'Forbidden: only the student, an approved guardian, or an admin can view these records.' },
          { status: 403 }
        );
      }
    }

    const [enrollmentsRes, submissionsRes, ordersRes] = await Promise.all([
      query(
        `SELECT e.id, p.name AS "courseTitle", e.situation, e.attendance,
                e.participation_rate AS "participationRate",
                e.progress_percent AS "progressPercent"
         FROM enrollments e
         JOIN programs p ON p.id = e.program_id
         WHERE e.user_id = $1
         ORDER BY e.enrolled_at DESC`,
        [student.id]
      ),
      query(
        `SELECT id, assignment_title AS "assignmentTitle", status, score, feedback,
                TO_CHAR(submitted_at, 'Mon DD, YYYY') AS "submittedAt"
         FROM submissions
         WHERE student_id = $1
         ORDER BY submitted_at DESC`,
        [student.id]
      ),
      query(
        `SELECT o.id,
                COALESCE(o.transaction_id, UPPER(LEFT(o.id::text, 12))) AS "transactionId",
                o.total_etb AS "totalETB",
                o.total_usd AS "totalUSD",
                o.payment_method AS "paymentMethod",
                o.status,
                TO_CHAR(o.created_at, 'Mon DD, YYYY') AS "createdAt",
                COALESCE(STRING_AGG(p.name, ', '), 'Course Enrollment') AS "courseSummary"
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.id
         LEFT JOIN programs p ON p.id = oi.program_id
         WHERE o.user_id = $1
         GROUP BY o.id, o.transaction_id, o.total_etb, o.total_usd, o.payment_method, o.status, o.created_at
         ORDER BY o.created_at DESC`,
        [student.id]
      ),
    ]);

    return NextResponse.json({
      studentName: student.name,
      enrollments: enrollmentsRes.rows,
      submissions: submissionsRes.rows,
      orders: ordersRes.rows,
    });
  } catch (err) {
    console.error('Parent lookup error:', err);
    return NextResponse.json({ error: 'Failed to load student progress.' }, { status: 500 });
  }
}
