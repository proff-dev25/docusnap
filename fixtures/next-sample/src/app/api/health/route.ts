import { NextResponse } from 'next/server';

/** Liveness probe */
export async function GET() {
  return NextResponse.json({ ok: true });
}
