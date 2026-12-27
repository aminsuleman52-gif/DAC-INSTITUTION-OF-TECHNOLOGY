import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';

export async function GET() {
  const { errorResponse } = await requireAuth(['admin']);
  if (errorResponse) return errorResponse;

  try {
    const [
      situations,
      carts,
      certificates,
      purchases,
      admissions,
      messages,
      users,
      courses,
      assessments,
      submissions,
      activities,
      parentConsents,
      schools,
      smeReviews,
    ] = await Promise.all([
      query(
        `SELECT e.id,
                u.name,
                u.email,
                COALESCE(u.phone, '') AS phone,
                p.name AS course,
                s.title AS school,
                e.situation,
                e.participation_rate AS "participationRate",
                e.attendance,
                TO_CHAR(e.last_active_at, 'Mon DD, YYYY HH12:MI AM') AS "lastActive",
                COALESCE(e.current_module, 'Module 1') AS "currentModule",
                e.progress_percent AS "progressPercent",
                TO_CHAR(e.enrolled_at, 'Mon DD, YYYY') AS "startDate"
         FROM enrollments e
         JOIN users u ON u.id = e.user_id
         JOIN programs p ON p.id = e.program_id
         JOIN schools s ON s.id = p.school_id
         ORDER BY e.last_active_at DESC`
      ),
      query(
        `SELECT ci.id,
                u.name AS "studentName",
                u.email AS "studentEmail",
                COALESCE(u.phone, '') AS "studentPhone",
                p.name AS "courseTitle",
                s.title AS "schoolName",
                p.price_etb AS "amountBirr",
                p.price_usd AS "amountUSD",
                TO_CHAR(ci.added_at, 'Mon DD, YYYY - HH12:MI AM') AS "dateAdded",
                ci.status,
                ci.intent_score AS "intentScore"
         FROM cart_items ci
         JOIN users u ON u.id = ci.user_id
         JOIN programs p ON p.id = ci.program_id
         JOIN schools s ON s.id = p.school_id
         ORDER BY ci.added_at DESC`
      ),
      query(
        `SELECT id,
                id AS "certificateId",
                learner_name AS "studentName",
                COALESCE(learner_email, '') AS "studentEmail",
                course_title AS "courseTitle",
                COALESCE(school_name, '') AS "schoolName",
                TO_CHAR(start_date, 'Mon DD, YYYY') AS "startDate",
                TO_CHAR(issue_date, 'Mon DD, YYYY') AS "finishDate",
                COALESCE(final_score, 95) AS "finalScore",
                COALESCE(grade, 'Distinction') AS grade,
                verification_status AS "verificationStatus",
                status
         FROM certificates
         ORDER BY issue_date DESC`
      ),
      query(
        `SELECT o.id,
                COALESCE(o.transaction_id, UPPER(LEFT(o.id::text, 12))) AS "transactionId",
                COALESCE(o.student_name, u.name) AS "studentName",
                COALESCE(o.student_email, u.email) AS "studentEmail",
                STRING_AGG(p.name, ', ') AS "courseTitle",
                STRING_AGG(DISTINCT s.title, ', ') AS "schoolName",
                o.total_etb AS "amountBirr",
                o.total_usd AS "amountUSD",
                o.payment_method AS "paymentMethod",
                o.payment_reference AS "paymentReference",
                TO_CHAR(o.created_at, 'Mon DD, YYYY HH12:MI AM') AS "purchaseDate",
                o.status
         FROM orders o
         LEFT JOIN users u ON u.id = o.user_id
         LEFT JOIN order_items oi ON oi.order_id = o.id
         LEFT JOIN programs p ON p.id = oi.program_id
         LEFT JOIN schools s ON s.id = p.school_id
         GROUP BY o.id, u.name, u.email, o.transaction_id, o.student_name, o.student_email, o.total_etb, o.total_usd, o.payment_method, o.payment_reference, o.created_at, o.status
         ORDER BY o.created_at DESC`
      ),
      query(
        `SELECT a.id, a.full_name AS "fullName", a.email, a.phone,
                COALESCE(s.title, a.target_school_id) AS "targetSchool",
                a.payment_method AS "paymentMethod", a.status,
                TO_CHAR(a.submitted_at, 'Mon DD, YYYY') AS "submittedAt"
         FROM admissions_applications a
         LEFT JOIN schools s ON s.id = a.target_school_id
         ORDER BY a.submitted_at DESC`
      ),
      query(
        `SELECT id, name, email, message, status,
                TO_CHAR(created_at, 'Mon DD, YYYY HH12:MI AM') AS "createdAt"
         FROM contact_messages
         ORDER BY created_at DESC`
      ),
      query(
        `SELECT u.id, u.name, u.email, u.role, COALESCE(u.phone, '') AS phone,
                u.is_active AS "isActive",
                TO_CHAR(u.created_at, 'Mon DD, YYYY') AS "createdAt",
                (SELECT COUNT(*)::int FROM enrollments e WHERE e.user_id = u.id) AS "enrollmentsCount",
                (SELECT COUNT(*)::int FROM programs p WHERE p.instructor_id = u.id) AS "coursesCount",
                (SELECT COUNT(*)::int FROM sme_reviews sr WHERE sr.reviewer_id = u.id) AS "smeReviewsCount",
                (SELECT COUNT(*)::int FROM submissions sub WHERE sub.graded_by = u.id) AS "gradedCount",
                (SELECT COUNT(*)::int FROM activity_logs al WHERE al.actor_id = u.id) AS "actionsCount",
                (SELECT TO_CHAR(MAX(al.created_at), 'Mon DD, YYYY HH12:MI AM')
                 FROM activity_logs al
                 WHERE al.actor_id = u.id AND al.action = 'USER_LOGIN') AS "lastLoginAt"
         FROM users u
         ORDER BY u.created_at DESC`
      ),
      query(
        `SELECT p.id, p.slug, p.name AS title, s.title AS school,
                COALESCE(u.name, 'Unassigned') AS "instructorName",
                p.status, p.price_etb AS "priceETB", p.price_usd AS "priceUSD",
                COUNT(DISTINCT e.id)::int AS "enrollmentsCount",
                COUNT(DISTINCT l.id)::int AS "lessonsCount",
                TO_CHAR(p.updated_at, 'Mon DD, YYYY') AS "updatedAt"
         FROM programs p
         JOIN schools s ON s.id = p.school_id
         LEFT JOIN users u ON u.id = p.instructor_id
         LEFT JOIN enrollments e ON e.program_id = p.id
         LEFT JOIN lessons l ON l.program_id = p.id
         GROUP BY p.id, s.title, u.name
         ORDER BY p.updated_at DESC`
      ),
      query(
        `SELECT a.id, a.title, a.type, a.status, a.max_score AS "maxScore",
                p.name AS "courseTitle",
                COALESCE(u.name, 'Faculty') AS "createdBy",
                TO_CHAR(a.due_date, 'Mon DD, YYYY') AS "dueDate",
                COUNT(sub.id)::int AS "submissionsCount"
         FROM assessments a
         JOIN programs p ON p.id = a.program_id
         LEFT JOIN users u ON u.id = a.created_by
         LEFT JOIN submissions sub ON sub.assessment_id = a.id
         GROUP BY a.id, p.name, u.name
         ORDER BY a.created_at DESC`
      ),
      query(
        `SELECT sub.id, u.name AS "studentName", p.name AS "courseTitle",
                sub.assignment_title AS "assignmentTitle", sub.status, sub.score,
                TO_CHAR(sub.submitted_at, 'Mon DD, YYYY HH12:MI AM') AS "submittedAt"
         FROM submissions sub
         JOIN users u ON u.id = sub.student_id
         JOIN programs p ON p.id = sub.program_id
         ORDER BY sub.submitted_at DESC
         LIMIT 50`
      ),
      query(
        `SELECT id, actor_name AS "actorName", actor_role AS "actorRole",
                action, entity_type AS "entityType", entity_id AS "entityId",
                details,
                TO_CHAR(created_at, 'Mon DD, YYYY HH12:MI:SS AM') AS "createdAt"
         FROM activity_logs
         ORDER BY created_at DESC
         LIMIT 80`
      ),
      query(
        `SELECT id, parent_name AS "parentName", parent_email AS "parentEmail",
                parent_phone AS "parentPhone", student_name AS "studentName",
                age_group AS "ageGroup", preferred_language AS "preferredLanguage",
                delivery_format AS "deliveryFormat", status,
                TO_CHAR(created_at, 'Mon DD, YYYY') AS "submittedAt"
         FROM parent_consents
         ORDER BY created_at DESC
         LIMIT 50`
      ),
      query(
        `SELECT s.id,
                s.slug,
                s.title,
                s.dean,
                COUNT(DISTINCT p.id)::int AS "programsCount",
                COUNT(DISTINCT CASE WHEN p.status = 'Published' THEN p.id END)::int AS "publishedCount",
                COUNT(DISTINCT e.id)::int AS "enrollmentsCount"
         FROM schools s
         LEFT JOIN programs p ON p.school_id = s.id
         LEFT JOIN enrollments e ON e.program_id = p.id
         GROUP BY s.id
         ORDER BY "enrollmentsCount" DESC, s.title ASC`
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
      situations: situations.rows,
      prospectiveCarts: carts.rows,
      certificates: certificates.rows,
      purchases: purchases.rows,
      admissions: admissions.rows,
      contactMessages: messages.rows,
      users: users.rows,
      courses: courses.rows,
      assessments: assessments.rows,
      submissions: submissions.rows,
      activities: activities.rows,
      parentConsents: parentConsents.rows,
      schools: schools.rows,
      smeReviews: smeReviews.rows,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return NextResponse.json({ error: 'Failed to load admin overview.' }, { status: 500 });
  }
}
