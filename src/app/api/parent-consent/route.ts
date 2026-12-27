import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { logActivity } from '@/lib/activityLog';
import { requireAuth } from '@/lib/serverAuth';

const VALID_AGE_GROUPS = new Set([
  'Ages 6–8',
  'Ages 8–10',
  'Ages 10–14',
  'Ages 15–18',
]);

const VALID_CONSENT_STATUSES = new Set(['Pending', 'Approved', 'Withdrawn']);

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  if (session.role === 'instructor') {
    return NextResponse.json(
      { error: 'Forbidden: instructors cannot access guardian consent records.' },
      { status: 403 }
    );
  }

  try {
    const requestedEmail = request.nextUrl.searchParams.get('email')?.trim().toLowerCase() || '';

    if (session.role !== 'admin') {
      if (requestedEmail && requestedEmail !== session.email.toLowerCase()) {
        return NextResponse.json(
          { error: 'Forbidden: you can only view your own guardian consent records.' },
          { status: 403 }
        );
      }

      const ownRes = await query(
        `SELECT id, parent_name AS "parentName", student_name AS "studentName",
                age_group AS "ageGroup", preferred_language AS "preferredLanguage",
                delivery_format AS "deliveryFormat", photo_consent AS "photoConsent",
                safeguarding_accepted AS "safeguardingAccepted", status,
                TO_CHAR(created_at, 'Mon DD, YYYY') AS "submittedAt"
         FROM parent_consents
         WHERE LOWER(parent_email) = LOWER($1)
         ORDER BY created_at DESC`,
        [session.email]
      );
      return NextResponse.json({ consents: ownRes.rows });
    }

    const res = requestedEmail
      ? await query(
          `SELECT id, parent_name AS "parentName", parent_email AS "parentEmail",
                  parent_phone AS "parentPhone", student_name AS "studentName",
                  age_group AS "ageGroup", preferred_language AS "preferredLanguage",
                  delivery_format AS "deliveryFormat", photo_consent AS "photoConsent",
                  safeguarding_accepted AS "safeguardingAccepted", status,
                  TO_CHAR(created_at, 'Mon DD, YYYY') AS "submittedAt"
           FROM parent_consents
           WHERE LOWER(parent_email) = $1
           ORDER BY created_at DESC`,
          [requestedEmail]
        )
      : await query(
          `SELECT id, parent_name AS "parentName", parent_email AS "parentEmail",
                  parent_phone AS "parentPhone", student_name AS "studentName",
                  age_group AS "ageGroup", preferred_language AS "preferredLanguage",
                  delivery_format AS "deliveryFormat", status,
                  TO_CHAR(created_at, 'Mon DD, YYYY') AS "submittedAt"
           FROM parent_consents
           ORDER BY created_at DESC
           LIMIT 50`
        );

    return NextResponse.json({ consents: res.rows });
  } catch (err) {
    console.error('Parent consents GET error:', err);
    return NextResponse.json({ error: 'Failed to load guardian consents.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parentName = typeof body?.parentName === 'string' ? body.parentName.trim() : '';
    const parentEmail = typeof body?.parentEmail === 'string' ? body.parentEmail.trim().toLowerCase() : '';
    const parentPhone = typeof body?.parentPhone === 'string' ? body.parentPhone.trim() : '';
    const studentName = typeof body?.studentName === 'string' ? body.studentName.trim() : '';
    const ageGroup = VALID_AGE_GROUPS.has(body?.ageGroup) ? body.ageGroup : 'Ages 10–14';
    const preferredLanguage = typeof body?.preferredLanguage === 'string' ? body.preferredLanguage.trim() : 'English';
    const deliveryFormat = typeof body?.deliveryFormat === 'string' ? body.deliveryFormat.trim() : 'Regular In-Person Academy';
    const photoConsent = Boolean(body?.photoConsent);
    const safeguardingAccepted = body?.safeguardingAccepted === true;

    if (!parentName || !parentEmail || !parentPhone || !studentName || !safeguardingAccepted) {
      return NextResponse.json(
        { error: 'All parent/guardian, student fields, and child safeguarding consent are required.' },
        { status: 400 }
      );
    }

    const inserted = await query(
      `INSERT INTO parent_consents
         (parent_name, parent_email, parent_phone, student_name, age_group, preferred_language, delivery_format, photo_consent, safeguarding_accepted, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pending')
       RETURNING id, student_name AS "studentName",
                 age_group AS "ageGroup", preferred_language AS "preferredLanguage",
                 delivery_format AS "deliveryFormat", status,
                 TO_CHAR(created_at, 'Mon DD, YYYY') AS "submittedAt"`,
      [
        parentName,
        parentEmail,
        parentPhone,
        studentName,
        ageGroup,
        preferredLanguage,
        deliveryFormat,
        photoConsent,
        safeguardingAccepted,
      ]
    );

    const record = inserted.rows[0];
    await logActivity({
      actorName: parentName,
      actorRole: 'parent',
      action: 'PARENT_CONSENT_SUBMITTED',
      entityType: 'parent_consent',
      entityId: String(record.id),
      details: `Guardian consent submitted for ${studentName} (${ageGroup}) — Pending admin review`,
    });

    return NextResponse.json({ success: true, consent: record }, { status: 201 });
  } catch (err) {
    console.error('Parent consent POST error:', err);
    return NextResponse.json({ error: 'Failed to submit guardian consent.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['admin', 'school_admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const status = typeof body?.status === 'string' ? body.status.trim() : '';

    if (!id || !VALID_CONSENT_STATUSES.has(status)) {
      return NextResponse.json(
        { error: 'Valid consent id and status (Pending, Approved, Withdrawn) are required.' },
        { status: 400 }
      );
    }

    const updated = await query(
      `UPDATE parent_consents
       SET status = $1
       WHERE id = $2
       RETURNING id, student_name AS "studentName", status`,
      [status, id]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Consent record not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'PARENT_CONSENT_STATUS_UPDATED',
      entityType: 'parent_consent',
      entityId: id,
      details: `Admin updated guardian consent status for ${updated.rows[0].studentName} to ${status}`,
    });

    return NextResponse.json({ success: true, consent: updated.rows[0] });
  } catch (err) {
    console.error('Parent consent PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update guardian consent.' }, { status: 500 });
  }
}
