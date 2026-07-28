export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { gymSessions } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';
import { addWeeks, getWeekKey } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const week = req.nextUrl.searchParams.get('week');
    const weeks = req.nextUrl.searchParams.get('weeks');

    if (weeks) {
      const count = parseInt(weeks);
      const allSessions = await db.select().from(gymSessions).orderBy(desc(gymSessions.date));
      // Build map of weekKey -> count
      const map: Record<string, number> = {};
      for (const s of allSessions) {
        map[s.weekKey] = (map[s.weekKey] || 0) + 1;
      }
      // Get last N week keys
      const currentWeek = getWeekKey(new Date());
      const result = [];
      for (let i = count - 1; i >= 0; i--) {
        const wk = addWeeks(currentWeek, -i);
        result.push({ weekKey: wk, count: map[wk] || 0 });
      }
      return NextResponse.json(result);
    }

    if (week) {
      const rows = await db.select().from(gymSessions).where(eq(gymSessions.weekKey, week));
      return NextResponse.json(rows);
    }

    return NextResponse.json({ error: 'week or weeks required' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [row] = await db.insert(gymSessions).values({
      date: body.date,
      weekKey: body.weekKey,
      notes: body.notes || '',
    }).returning();
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await db.delete(gymSessions).where(eq(gymSessions.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
