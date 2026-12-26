import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      message: 'Session sync endpoint is disabled. Please sign in via /api/auth/login.',
    },
    { status: 410 }
  );
}
