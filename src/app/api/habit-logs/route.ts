export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { habitLogs } from '@/lib/schema';
import { eq, and, gte, lte } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const startDate = req.nextUrl.searchParams.get('startDate');
    const endDate = req.nextUrl.searchParams.get('endDate');
    if (!startDate || !endDate) return NextResponse.json({ error: 'startDate and endDate required' }, { status: 400 });
    const rows = await db.select().from(habitLogs)
      .where(and(gte(habitLogs.date, startDate), lte(habitLogs.date, endDate)));
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Toggle: check if exists
    const existing = await db.select().from(habitLogs)
      .where(and(eq(habitLogs.habitId, body.habitId), eq(habitLogs.date, body.date)));
    if (existing.length > 0) {
      await db.delete(habitLogs).where(eq(habitLogs.id, existing[0].id));
      return NextResponse.json({ toggled: 'off' });
    } else {
      const [row] = await db.insert(habitLogs).values({ habitId: body.habitId, date: body.date }).returning();
      return NextResponse.json({ toggled: 'on', row });
    }
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
