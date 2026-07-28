export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { weeklyFocus } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const week = req.nextUrl.searchParams.get('week');
    if (!week) return NextResponse.json({ error: 'week required' }, { status: 400 });
    const rows = await db.select().from(weeklyFocus).where(eq(weeklyFocus.weekKey, week));
    if (rows.length === 0) {
      return NextResponse.json({ weekKey: week, focus: '', goals: [] });
    }
    return NextResponse.json(rows[0]);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const existing = await db.select().from(weeklyFocus).where(eq(weeklyFocus.weekKey, body.weekKey));
    if (existing.length > 0) {
      const [row] = await db.update(weeklyFocus)
        .set({ focus: body.focus, goals: body.goals, updatedAt: new Date() })
        .where(eq(weeklyFocus.weekKey, body.weekKey))
        .returning();
      return NextResponse.json(row);
    } else {
      const [row] = await db.insert(weeklyFocus)
        .values({ weekKey: body.weekKey, focus: body.focus, goals: body.goals })
        .returning();
      return NextResponse.json(row);
    }
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
