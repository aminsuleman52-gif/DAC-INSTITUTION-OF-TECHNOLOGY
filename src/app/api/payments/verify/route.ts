import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { finalizeVerifiedOrder } from '@/lib/payments';

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json().catch(() => ({}));
    const transactionId =
      typeof body?.transactionId === 'string' ? body.transactionId.trim() : '';

    if (!transactionId) {
      return NextResponse.json(
        { verified: false, error: 'transactionId is required.' },
        { status: 400 }
      );
    }

    const orderRes = await query<{
      id: string;
      transaction_id: string;
      user_id: string | null;
      status: string;
    }>(
      'SELECT id, transaction_id, user_id, status FROM orders WHERE transaction_id = $1 LIMIT 1',
      [transactionId]
    );

    if (orderRes.rows.length === 0) {
      return NextResponse.json(
        { verified: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    const order = orderRes.rows[0];
    if (session.role !== 'admin' && order.user_id !== session.userId) {
      return NextResponse.json(
        { verified: false, error: 'Forbidden: you do not own this order.' },
        { status: 403 }
      );
    }

    if (order.status === 'Completed') {
      return NextResponse.json({
        verified: true,
        duplicate: true,
        status: 'Completed',
      });
    }

    const chapaKey = process.env.CHAPA_SECRET_KEY?.trim();
    if (!chapaKey) {
      return NextResponse.json(
        {
          verified: false,
          gatewayConfigured: false,
          status: order.status,
          message:
            'No live payment gateway is configured on the server. Order remains Pending until verified via webhook or gateway configuration.',
        },
        { status: 503 }
      );
    }

    const verifyRes = await fetch(
      `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(order.transaction_id)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${chapaKey}`,
        },
      }
    );

    if (!verifyRes.ok) {
      return NextResponse.json(
        {
          verified: false,
          status: order.status,
          message: 'Payment provider has not confirmed this transaction yet.',
        },
        { status: 402 }
      );
    }

    const verifyJson = (await verifyRes.json().catch(() => null)) as {
      status?: string;
      data?: { status?: string; tx_ref?: string; amount?: number | string; currency?: string; reference?: string };
    } | null;

    if (
      verifyJson?.status !== 'success' ||
      verifyJson?.data?.status !== 'success' ||
      verifyJson?.data?.tx_ref !== order.transaction_id
    ) {
      return NextResponse.json(
        {
          verified: false,
          status: order.status,
          message: 'Payment is not confirmed by provider yet.',
        },
        { status: 402 }
      );
    }

    const finalized = await finalizeVerifiedOrder({
      transactionId: order.transaction_id,
      verifiedAmount: Number(verifyJson.data.amount),
      verifiedCurrency: verifyJson.data.currency || 'ETB',
      providerReference: verifyJson.data.reference || null,
      verificationSource: 'Chapa Server Verify API',
    });

    if (finalized.outcome === 'amount_mismatch') {
      return NextResponse.json(
        { verified: false, error: 'Provider payment amount does not match order total.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      status: 'Completed',
      duplicate: finalized.outcome === 'duplicate',
    });
  } catch (err) {
    console.error('Payment verify error:', err);
    return NextResponse.json(
      { verified: false, error: 'Unable to verify payment status.' },
      { status: 500 }
    );
  }
}
