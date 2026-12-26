import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { finalizeVerifiedOrder, verifyWebhookHmacSignature } from '@/lib/payments';

function resolveWebhookSecret(request: NextRequest): {
  provider: string;
  secret: string | undefined;
  signature: string | null;
} {
  const chapaSig =
    request.headers.get('chapa-signature') || request.headers.get('x-chapa-signature');
  if (chapaSig) {
    return {
      provider: 'Chapa Webhook',
      secret: process.env.CHAPA_WEBHOOK_SECRET?.trim(),
      signature: chapaSig,
    };
  }

  const telebirrSig = request.headers.get('x-telebirr-signature');
  if (telebirrSig) {
    return {
      provider: 'Telebirr Webhook',
      secret: process.env.TELEBIRR_WEBHOOK_SECRET?.trim(),
      signature: telebirrSig,
    };
  }

  return {
    provider: 'Payment Webhook',
    secret:
      process.env.PAYMENT_WEBHOOK_SECRET?.trim() ||
      process.env.CHAPA_WEBHOOK_SECRET?.trim() ||
      process.env.TELEBIRR_WEBHOOK_SECRET?.trim(),
    signature: request.headers.get('x-payment-signature'),
  };
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const { provider, secret, signature } = resolveWebhookSecret(request);

    if (!secret) {
      return NextResponse.json(
        { error: 'Payment webhook secret is not configured on the server.' },
        { status: 503 }
      );
    }

    if (!verifyWebhookHmacSignature({ rawBody, signatureHeader: signature, secret })) {
      return NextResponse.json(
        { error: 'Invalid or missing webhook signature.' },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as Record<string, unknown>;
    const transactionId =
      typeof payload.tx_ref === 'string'
        ? payload.tx_ref.trim()
        : typeof payload.transactionId === 'string'
        ? payload.transactionId.trim()
        : '';

    if (!transactionId) {
      return NextResponse.json(
        { error: 'Missing transaction identifier (tx_ref or transactionId).' },
        { status: 400 }
      );
    }

    const rawStatus = String(payload.status || payload.event || '').toLowerCase();

    if (rawStatus === 'failed' || rawStatus === 'charge.failed' || rawStatus === 'cancelled') {
      await query(
        `UPDATE orders SET status = 'Failed' WHERE transaction_id = $1 AND status = 'Pending'`,
        [transactionId]
      );
      return NextResponse.json({ received: true, status: 'Failed' });
    }

    if (
      rawStatus !== 'success' &&
      rawStatus !== 'charge.success' &&
      rawStatus !== 'completed'
    ) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const verifiedAmount =
      payload.amount !== undefined && payload.amount !== null
        ? Number(payload.amount)
        : undefined;
    const verifiedCurrency =
      typeof payload.currency === 'string' ? payload.currency.trim() : undefined;
    const providerReference =
      typeof payload.reference === 'string'
        ? payload.reference.trim()
        : typeof payload.ref_id === 'string'
        ? payload.ref_id.trim()
        : null;

    const result = await finalizeVerifiedOrder({
      transactionId,
      verifiedAmount,
      verifiedCurrency,
      providerReference,
      verificationSource: provider,
    });

    if (result.outcome === 'not_found') {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    if (result.outcome === 'duplicate') {
      return NextResponse.json({
        received: true,
        duplicate: true,
        status: 'Completed',
      });
    }
    if (result.outcome === 'amount_mismatch') {
      return NextResponse.json(
        { error: 'Verified payment amount does not match order total.' },
        { status: 400 }
      );
    }
    if (result.outcome === 'invalid_state') {
      return NextResponse.json(
        { error: `Order cannot be completed from status ${result.status}.` },
        { status: 409 }
      );
    }

    return NextResponse.json({
      received: true,
      status: 'Completed',
      transactionId: result.transactionId,
      enrolledCount: result.enrolledCount,
    });
  } catch (err) {
    console.error('Payment webhook error:', err);
    return NextResponse.json({ error: 'Invalid webhook payload.' }, { status: 400 });
  }
}
