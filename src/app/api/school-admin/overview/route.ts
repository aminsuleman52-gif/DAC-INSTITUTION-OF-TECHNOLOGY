import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';

export async function GET() {
  const { errorResponse } = await requireAuth(['school_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const [schoolsRes, programsRes, admissionsRes, consentsRes] = await Promise.all([
      query(
        `SELECT s.id,
                s.slug,
                s.title,
                s.dean,
                COUNT(DISTINCT p.id)::int AS "programsCount",
                COUNT(DISTINCT e.id)::int AS "enrollmentsCount"
         FROM schools s
         LEFT JOIN programs p ON p.school_id = s.id
         LEFT JOIN enrollments e ON e.program_id = p.id
         GROUP BY s.id
         ORDER BY s.title ASC`
      ),
      query(
        `SELECT p.id,
                p.name AS title,
                s.title AS school,
                COALESCE(u.name, 'Unassigned') AS "instructorName",
                p.status,
                p.price_etb AS "priceETB",
                p.price_usd AS "priceUSD",
                COUNT(DISTINCT e.id)::int AS "enrollmentsCount"
         FROM programs p
         JOIN schools s ON s.id = p.school_id
         LEFT JOIN users u ON u.id = p.instructor_id
         LEFT JOIN enrollments e ON e.program_id = p.id
         GROUP BY p.id, s.title, u.name
         ORDER BY s.title ASC, p.name ASC`
      ),
      query(
        `SELECT a.id,
                a.full_name AS "fullName",
                a.email,
                a.phone,
                COALESCE(s.title, a.target_school_id) AS "targetSchool",
                a.payment_method AS "paymentMethod",
                a.status,
                COALESCE(a.notes, '') AS notes,
                TO_CHAR(a.submitted_at, 'Mon DD, YYYY') AS "submittedAt"
         FROM admissions_applications a
         LEFT JOIN schools s ON s.id = a.target_school_id
         ORDER BY a.submitted_at DESC`
      ),
      query(
        `SELECT id,
                parent_name AS "parentName",
                parent_email AS "parentEmail",
                parent_phone AS "parentPhone",
                student_name AS "studentName",
                age_group AS "ageGroup",
                preferred_language AS "preferredLanguage",
                delivery_format AS "deliveryFormat",
                status,
                TO_CHAR(created_at, 'Mon DD, YYYY') AS "submittedAt"
         FROM parent_consents
         ORDER BY created_at DESC
         LIMIT 50`
      ),
    ]);

    return NextResponse.json({
      schools: schoolsRes.rows,
      programs: programsRes.rows,
      admissions: admissionsRes.rows,
      parentConsents: consentsRes.rows,
    });
  } catch (err) {
    console.error('School Admin overview error:', err);
    return NextResponse.json({ error: 'Failed to load School Admin data.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['school_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const courseId = typeof body?.courseId === 'string' ? body.courseId.trim() : '';
    const status =
      body?.status === 'Draft' || body?.status === 'Published' || body?.status === 'Archived'
        ? body.status
        : null;

    if (!courseId || !status) {
      return NextResponse.json(
        { error: 'courseId and valid status (Draft, Published, Archived) are required.' },
        { status: 400 }
      );
    }

    const updated = await query<{ id: string; name: string; status: string }>(
      `UPDATE programs SET status = $1, updated_at = NOW() WHERE id = $2
       RETURNING id, name, status`,
      [status, courseId]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'SCHOOL_ADMIN_COURSE_STATUS',
      entityType: 'program',
      entityId: courseId,
      details: `${session.name} set "${updated.rows[0].name}" status to ${status}`,
    });

    return NextResponse.json({ success: true, course: updated.rows[0] });
  } catch (err) {
    console.error('School Admin PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update course status.' }, { status: 500 });
  }
}
