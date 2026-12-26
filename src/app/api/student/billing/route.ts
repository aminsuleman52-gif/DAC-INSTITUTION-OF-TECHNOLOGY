import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';

export async function GET() {
  const { session, errorResponse } = await requireAuth(['student']);
  if (errorResponse) return errorResponse;

  try {
    const ordersRes = await query<{
      id: string;
      transactionId: string;
      studentName: string;
      studentEmail: string;
      couponCode: string | null;
      discountPercent: number;
      totalUSD: number;
      totalETB: number;
      paymentMethod: string;
      paymentReference: string | null;
      status: string;
      createdAt: string;
    }>(
      `SELECT o.id,
              COALESCE(o.transaction_id, UPPER(LEFT(o.id::text, 12))) AS "transactionId",
              COALESCE(o.student_name, $2) AS "studentName",
              COALESCE(o.student_email, $3) AS "studentEmail",
              o.coupon_code AS "couponCode",
              o.discount_percent AS "discountPercent",
              o.total_usd AS "totalUSD",
              o.total_etb AS "totalETB",
              o.payment_method AS "paymentMethod",
              o.payment_reference AS "paymentReference",
              o.status,
              TO_CHAR(o.created_at, 'Mon DD, YYYY HH12:MI AM') AS "createdAt"
       FROM orders o
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [session.userId, session.name, session.email]
    );

    const itemsRes = await query<{
      orderId: string;
      programId: string;
      title: string;
      school: string;
      priceUSD: number;
      priceETB: number;
    }>(
      `SELECT oi.order_id AS "orderId",
              p.id AS "programId",
              p.name AS title,
              s.title AS school,
              oi.price_usd AS "priceUSD",
              oi.price_etb AS "priceETB"
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN programs p ON p.id = oi.program_id
       JOIN schools s ON s.id = p.school_id
       WHERE o.user_id = $1`,
      [session.userId]
    );

    const itemsByOrder: Record<string, typeof itemsRes.rows> = {};
    for (const item of itemsRes.rows) {
      if (!itemsByOrder[item.orderId]) itemsByOrder[item.orderId] = [];
      itemsByOrder[item.orderId].push(item);
    }

    const receipts = ordersRes.rows.map((ord) => ({
      ...ord,
      courses: itemsByOrder[ord.id] || [],
    }));

    return NextResponse.json({ receipts });
  } catch (err) {
    console.error('Student billing GET error:', err);
    return NextResponse.json({ error: 'Failed to load billing receipts.' }, { status: 500 });
  }
}
