export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { initDb } from '@/lib/init';

export async function GET() {
  try {
    await initDb();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
