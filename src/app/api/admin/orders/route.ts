import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/serverAuth';
import { finalizeVerifiedOrder } from '@/lib/payments';
import { logActivity } from '@/lib/activityLog';

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(['admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const transactionId =
      typeof body?.transactionId === 'string' ? body.transactionId.trim() : '';
    const action = body?.action;

    if (!transactionId || !['confirm', 'fail', 'refund'].includes(action)) {
      return NextResponse.json(
        { error: 'transactionId and valid action (confirm, fail, refund) are required.' },
        { status: 400 }
      );
    }

    if (action === 'confirm') {
      const result = await finalizeVerifiedOrder({
        transactionId,
        verificationSource: `Admin Verification (${session.name})`,
      });

      if (result.outcome === 'not_found') {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      }
      if (result.outcome === 'duplicate') {
        return NextResponse.json({ success: true, status: 'Completed', duplicate: true });
      }
      if (result.outcome === 'invalid_state') {
        return NextResponse.json(
          { error: `Cannot confirm order from status ${result.status}.` },
          { status: 409 }
        );
      }
      if (result.outcome === 'amount_mismatch') {
        return NextResponse.json({ error: 'Amount mismatch.' }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        status: 'Completed',
        enrolledCount: result.enrolledCount,
      });
    }

    const nextStatus = action === 'fail' ? 'Failed' : 'Refunded';
    const updated = await query<{ id: string; transaction_id: string }>(
      `UPDATE orders SET status = $1 WHERE transaction_id = $2 RETURNING id, transaction_id`,
      [nextStatus, transactionId]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.name,
      actorRole: session.role,
      action: `ORDER_${nextStatus.toUpperCase()}`,
      entityType: 'order',
      entityId: transactionId,
      details: `Admin marked order ${transactionId} as ${nextStatus}`,
    });

    return NextResponse.json({ success: true, status: nextStatus });
  } catch (err) {
    console.error('Admin orders PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update order.' }, { status: 500 });
  }
}
