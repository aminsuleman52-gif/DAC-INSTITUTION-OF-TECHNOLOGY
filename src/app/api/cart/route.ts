import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentSession, requireAuth } from '@/lib/serverAuth';

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ items: [] });
    }

    const res = await query(
      `SELECT ci.id,
              p.id AS "programId",
              p.name AS title,
              s.title AS school,
              p.duration,
              p.price_usd AS "priceUSD",
              p.price_etb AS "priceETB"
       FROM cart_items ci
       JOIN programs p ON p.id = ci.program_id
       JOIN schools s ON s.id = p.school_id
       WHERE ci.user_id = $1
       ORDER BY ci.added_at DESC`,
      [session.userId]
    );

    return NextResponse.json({ items: res.rows });
  } catch (err) {
    console.error('Get cart error:', err);
    return NextResponse.json({ error: 'Failed to load cart.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const programId = typeof body?.programId === 'string' ? body.programId.trim() : '';
    if (!programId) {
      return NextResponse.json({ error: 'programId is required.' }, { status: 400 });
    }

    await query(
      `INSERT INTO cart_items (user_id, program_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, program_id) DO NOTHING`,
      [session.userId, programId]
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error('Add to cart error:', err);
    return NextResponse.json({ error: 'Failed to add to cart.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Cart item id is required.' }, { status: 400 });
    }

    await query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
      [id, session.userId]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Remove from cart error:', err);
    return NextResponse.json({ error: 'Failed to remove item.' }, { status: 500 });
  }
}
