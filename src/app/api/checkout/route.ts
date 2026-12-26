import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { query, withTransaction } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { logActivity } from '@/lib/activityLog';
import { checkRateLimit, rateLimitResponse } from '@/lib/rateLimit';
import { isPaymentGatewayConfigured } from '@/lib/payments';

const VALID_COUPONS: Record<string, number> = {
  DAC2026: 15,
  MURAD: 15,
};

function generateTransactionId(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(4).toString('hex').toUpperCase();
  return `TXN-${year}-${suffix}`;
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const limitRes = checkRateLimit(`checkout:user:${session.userId}`, {
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!limitRes.allowed) {
    return rateLimitResponse(limitRes.retryAfterSeconds);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const rawCoupon = typeof body?.coupon === 'string' ? body.coupon.trim().toUpperCase() : '';
    const paymentMethod =
      typeof body?.paymentMethod === 'string' && body.paymentMethod.trim()
        ? body.paymentMethod.trim()
        : 'Telebirr SuperApp';
    const paymentReference =
      typeof body?.paymentReference === 'string' && body.paymentReference.trim()
        ? body.paymentReference.trim()
        : null;

    if (paymentReference) {
      const dupRef = await query<{ id: string }>(
        'SELECT id FROM orders WHERE payment_reference = $1 LIMIT 1',
        [paymentReference]
      );
      if (dupRef.rows.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message: 'This payment reference has already been submitted for another order.',
          },
          { status: 409 }
        );
      }
    }

    const discountPercent = VALID_COUPONS[rawCoupon] || 0;
    const transactionId = generateTransactionId();

    // Never mark an order Completed or unlock paid courses from client checkout alone.
    const orderResult = await withTransaction(async (client) => {
      const cartRes = await client.query<{
        cart_id: string;
        program_id: string;
        name: string;
        school_title: string;
        price_usd: number;
        price_etb: number;
      }>(
        `SELECT ci.id AS cart_id, p.id AS program_id, p.name, s.title AS school_title,
                p.price_usd, p.price_etb
         FROM cart_items ci
         JOIN programs p ON p.id = ci.program_id
         JOIN schools s ON s.id = p.school_id
         WHERE ci.user_id = $1 AND p.status = 'Published'`,
        [session.userId]
      );

      if (cartRes.rows.length === 0) {
        return null;
      }

      const subtotalUSD = cartRes.rows.reduce((sum, r) => sum + r.price_usd, 0);
      const subtotalETB = cartRes.rows.reduce((sum, r) => sum + r.price_etb, 0);
      const totalUSD = Math.round(subtotalUSD * (1 - discountPercent / 100));
      const totalETB = Math.round(subtotalETB * (1 - discountPercent / 100));

      const orderInsert = await client.query<{ id: string; created_at: string }>(
        `INSERT INTO orders
           (transaction_id, user_id, student_name, student_email, coupon_code, discount_percent,
            total_usd, total_etb, payment_method, payment_reference, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Pending')
         RETURNING id, created_at`,
        [
          transactionId,
          session.userId,
          session.name,
          session.email,
          discountPercent > 0 ? rawCoupon : null,
          discountPercent,
          totalUSD,
          totalETB,
          paymentMethod,
          paymentReference,
        ]
      );
      const orderId = orderInsert.rows[0].id;
      const createdAt = orderInsert.rows[0].created_at;

      for (const item of cartRes.rows) {
        await client.query(
          `INSERT INTO order_items (order_id, program_id, price_usd, price_etb)
           VALUES ($1, $2, $3, $4)`,
          [orderId, item.program_id, item.price_usd, item.price_etb]
        );
      }

      await client.query('DELETE FROM cart_items WHERE user_id = $1', [session.userId]);

      return {
        orderId,
        transactionId,
        createdAt,
        totalUSD,
        totalETB,
        coursesCount: cartRes.rows.length,
        courses: cartRes.rows.map((r) => ({
          programId: r.program_id,
          title: r.name,
          school: r.school_title,
          priceUSD: r.price_usd,
          priceETB: r.price_etb,
        })),
      };
    });

    if (!orderResult) {
      return NextResponse.json(
        { success: false, message: 'Your cart is empty.' },
        { status: 400 }
      );
    }

    let checkoutUrl: string | null = null;
    const chapaKey = process.env.CHAPA_SECRET_KEY?.trim();
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
    if (chapaKey && paymentMethod.toLowerCase().includes('chapa') && appUrl) {
      const [firstName, ...rest] = session.name.split(/\s+/);
      const initRes = await fetch('https://api.chapa.co/v1/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${chapaKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: String(orderResult.totalETB),
          currency: 'ETB',
          email: session.email,
          first_name: firstName || 'Student',
          last_name: rest.join(' ') || 'Learner',
          tx_ref: orderResult.transactionId,
          callback_url: `${appUrl}/api/webhooks/payments`,
          return_url: `${appUrl}/en/student/billing`,
        }),
      }).catch(() => null);

      if (initRes?.ok) {
        const initJson = await initRes.json().catch(() => null);
        if (typeof initJson?.data?.checkout_url === 'string') {
          checkoutUrl = initJson.data.checkout_url;
        }
      }
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: 'ORDER_CREATED_PENDING',
      entityType: 'order',
      entityId: orderResult.transactionId,
      details: `Created Pending ${paymentMethod} order (${orderResult.totalETB.toLocaleString()} ETB) for ${orderResult.coursesCount} course(s) awaiting server verification`,
    });

    return NextResponse.json({
      success: true,
      orderPending: true,
      gatewayConfigured: isPaymentGatewayConfigured(),
      checkoutUrl,
      message:
        'Order created with status Pending. Course access will unlock automatically once payment is verified by the payment provider.',
      receipt: {
        ...orderResult,
        studentName: session.name,
        studentEmail: session.email,
        paymentMethod,
        paymentReference: paymentReference || 'Awaiting Provider Confirmation',
        status: 'Pending',
      },
    });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json(
      { success: false, message: 'Checkout processing failed.' },
      { status: 500 }
    );
  }
}
