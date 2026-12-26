import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentSession, requireAuth } from '@/lib/serverAuth';

export async function GET() {
  const { errorResponse } = await requireAuth(['admin']);
  if (errorResponse) return errorResponse;

  try {
    const res = await query(
      `SELECT a.id, a.full_name, a.email, a.phone, a.target_school_id,
              s.title AS school_title, a.payment_method, a.status, a.notes, a.submitted_at
       FROM admissions_applications a
       LEFT JOIN schools s ON s.id = a.target_school_id
       ORDER BY a.submitted_at DESC`
    );
    return NextResponse.json({ applications: res.rows });
  } catch (err) {
    console.error('List admissions error:', err);
    return NextResponse.json({ error: 'Failed to load admissions.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    const body = await request.json();

    const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
    const targetSchool = typeof body?.targetSchool === 'string' ? body.targetSchool.trim() : '';
    const paymentMethod = typeof body?.paymentMethod === 'string' ? body.paymentMethod.trim() : '';

    if (!fullName || !email || !phone || !targetSchool || !paymentMethod) {
      return NextResponse.json(
        { success: false, message: 'All application fields are required.' },
        { status: 400 }
      );
    }

    const res = await query(
      `INSERT INTO admissions_applications
         (user_id, full_name, email, phone, target_school_id, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, status, submitted_at`,
      [session?.userId ?? null, fullName, email, phone, targetSchool, paymentMethod]
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Application submitted successfully.',
        application: res.rows[0],
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Submit admission error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to submit admission application.' },
      { status: 500 }
    );
  }
}
