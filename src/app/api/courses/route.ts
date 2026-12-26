import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await query(
      `SELECT p.id,
              p.slug,
              p.name,
              p.name AS title,
              COALESCE(p.category, s.title) AS category,
              COALESCE(p.thumbnail_url, '/thumbnails/course-default.jpg') AS "thumbnailUrl",
              p.level,
              p.duration,
              p.price_usd AS "priceUSD",
              p.price_etb AS "priceETB",
              COALESCE(p.original_price_usd, ROUND(p.price_usd * 1.25)::int) AS "originalPriceUSD",
              COALESCE(p.original_price_etb, ROUND(p.price_etb * 1.25)::int) AS "originalPriceETB",
              COALESCE(p.badge, '20% Off') AS badge,
              COALESCE(p.mobile_friendly, TRUE) AS "mobileFriendly",
              p.mode,
              p.status,
              p.description,
              s.id AS "schoolId",
              s.slug AS "schoolSlug",
              s.title AS school,
              s.title AS "schoolTitle",
              COALESCE(u.name, 'DITRI Faculty') AS "instructorName",
              p.updated_at AS "updatedAt"
       FROM programs p
       JOIN schools s ON s.id = p.school_id
       LEFT JOIN users u ON u.id = p.instructor_id
       WHERE p.status = 'Published'
       ORDER BY p.created_at DESC`
    );

    return NextResponse.json({ courses: res.rows });
  } catch (err) {
    console.error('Public courses GET error:', err);
    return NextResponse.json({ error: 'Failed to load courses.' }, { status: 500 });
  }
}
