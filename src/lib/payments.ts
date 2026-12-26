import { createHmac, timingSafeEqual } from 'node:crypto';
import { withTransaction } from '@/lib/db';
import { logActivity } from '@/lib/activityLog';

export function verifyWebhookHmacSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  secret: string;
}): boolean {
  const { rawBody, signatureHeader, secret } = params;
  if (!signatureHeader || !secret) return false;

  const cleanSig = signatureHeader.trim().replace(/^sha256=/i, '');
  if (!/^[0-9a-f]+$/i.test(cleanSig) || cleanSig.length % 2 !== 0) {
    return false;
  }

  const expectedHex = createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('hex');

  const receivedBuf = Buffer.from(cleanSig.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  if (receivedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(receivedBuf, expectedBuf);
}

export function isPaymentGatewayConfigured(): boolean {
  return Boolean(
    process.env.CHAPA_SECRET_KEY?.trim() ||
      process.env.CHAPA_WEBHOOK_SECRET?.trim() ||
      process.env.PAYMENT_WEBHOOK_SECRET?.trim() ||
      process.env.TELEBIRR_WEBHOOK_SECRET?.trim()
  );
}

export type FinalizeOrderResult =
  | { outcome: 'not_found' }
  | { outcome: 'duplicate'; orderId: string; transactionId: string }
  | { outcome: 'invalid_state'; status: string }
  | { outcome: 'amount_mismatch'; expected: number; received: number }
  | {
      outcome: 'completed';
      orderId: string;
      transactionId: string;
      userId: string | null;
      totalETB: number;
      totalUSD: number;
      enrolledCount: number;
    };

export async function finalizeVerifiedOrder(params: {
  transactionId: string;
  verifiedAmount?: number;
  verifiedCurrency?: string;
  providerReference?: string | null;
  verificationSource: string;
}): Promise<FinalizeOrderResult> {
  const {
    transactionId,
    verifiedAmount,
    verifiedCurrency,
    providerReference,
    verificationSource,
  } = params;

  const txResult = await withTransaction<FinalizeOrderResult>(async (client) => {
    const orderRes = await client.query<{
      id: string;
      transaction_id: string;
      user_id: string | null;
      student_name: string | null;
      student_email: string | null;
      total_usd: number;
      total_etb: number;
      payment_method: string;
      status: string;
    }>(
      `SELECT id, transaction_id, user_id, student_name, student_email,
              total_usd, total_etb, payment_method, status
       FROM orders
       WHERE transaction_id = $1
       LIMIT 1
       FOR UPDATE`,
      [transactionId]
    );

    if (orderRes.rows.length === 0) {
      return { outcome: 'not_found' };
    }

    const order = orderRes.rows[0];

    if (order.status === 'Completed') {
      return {
        outcome: 'duplicate',
        orderId: order.id,
        transactionId: order.transaction_id,
      };
    }

    if (order.status !== 'Pending') {
      return { outcome: 'invalid_state', status: order.status };
    }

    if (typeof verifiedAmount === 'number' && Number.isFinite(verifiedAmount)) {
      const upperCurrency = (verifiedCurrency || 'ETB').toUpperCase();
      const expected = upperCurrency === 'USD' ? order.total_usd : order.total_etb;
      if (verifiedAmount < expected) {
        return { outcome: 'amount_mismatch', expected, received: verifiedAmount };
      }
    }

    const updatedOrder = await client.query<{ id: string }>(
      `UPDATE orders
       SET status = 'Completed',
           payment_reference = COALESCE($2, payment_reference)
       WHERE id = $1 AND status = 'Pending'
       RETURNING id`,
      [order.id, providerReference || null]
    );

    if (updatedOrder.rows.length === 0) {
      return {
        outcome: 'duplicate',
        orderId: order.id,
        transactionId: order.transaction_id,
      };
    }

    const itemsRes = await client.query<{ program_id: string }>(
      'SELECT program_id FROM order_items WHERE order_id = $1',
      [order.id]
    );

    const programIds = itemsRes.rows.map((r) => r.program_id);
    if (order.user_id && programIds.length > 0) {
      for (const programId of programIds) {
        await client.query(
          `INSERT INTO enrollments (user_id, program_id, situation, progress_percent)
           VALUES ($1, $2, 'Active & On Track', 0)
           ON CONFLICT (user_id, program_id) DO NOTHING`,
          [order.user_id, programId]
        );
      }

      await client.query(
        'DELETE FROM cart_items WHERE user_id = $1 AND program_id = ANY($2::text[])',
        [order.user_id, programIds]
      );
    }

    return {
      outcome: 'completed',
      orderId: order.id,
      transactionId: order.transaction_id,
      userId: order.user_id,
      totalETB: order.total_etb,
      totalUSD: order.total_usd,
      enrolledCount: programIds.length,
    };
  });

  if (txResult.outcome === 'completed') {
    await logActivity({
      actorId: txResult.userId,
      actorName: verificationSource,
      actorRole: 'system',
      action: 'PAYMENT_VERIFIED_COMPLETED',
      entityType: 'order',
      entityId: txResult.transactionId,
      details: `Verified payment via ${verificationSource} (${txResult.totalETB.toLocaleString()} ETB) and unlocked ${txResult.enrolledCount} course(s)`,
    });
  }

  return txResult;
}
