import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentSession, requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

const VALID_ADMISSION_STATUSES = new Set(['Pending', 'Under Review', 'Accepted', 'Rejected']);

export async function GET() {
  const { errorResponse } = await requireAuth(['admin', 'school_admin']);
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

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['admin', 'school_admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const status = typeof body?.status === 'string' ? body.status.trim() : '';
    const notes = typeof body?.notes === 'string' ? body.notes.trim() : null;

    if (!id || !VALID_ADMISSION_STATUSES.has(status)) {
      return NextResponse.json(
        { error: 'Valid application id and status (Pending, Under Review, Accepted, Rejected) are required.' },
        { status: 400 }
      );
    }

    const updated = await query<{ id: string; full_name: string; status: string }>(
      `UPDATE admissions_applications
       SET status = $1,
           notes = COALESCE($2, notes)
       WHERE id = $3
       RETURNING id, full_name, status`,
      [status, notes, id]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'ADMISSION_STATUS_UPDATED',
      entityType: 'admission',
      entityId: id,
      details: `Updated admission application for ${updated.rows[0].full_name} to ${status}`,
    });

    return NextResponse.json({ success: true, application: updated.rows[0] });
  } catch (err) {
    console.error('Update admission error:', err);
    return NextResponse.json({ error: 'Failed to update admission.' }, { status: 500 });
  }
}
