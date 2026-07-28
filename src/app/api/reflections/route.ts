export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { reflections } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const week = req.nextUrl.searchParams.get('week');
    if (!week) return NextResponse.json({ error: 'week required' }, { status: 400 });
    const rows = await db.select().from(reflections).where(eq(reflections.weekKey, week));
    if (rows.length === 0) return NextResponse.json({ weekKey: week, content: '' });
    return NextResponse.json(rows[0]);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const existing = await db.select().from(reflections).where(eq(reflections.weekKey, body.weekKey));
    if (existing.length > 0) {
      const [row] = await db.update(reflections)
        .set({ content: body.content, updatedAt: new Date() })
        .where(eq(reflections.weekKey, body.weekKey))
        .returning();
      return NextResponse.json(row);
    } else {
      const [row] = await db.insert(reflections)
        .values({ weekKey: body.weekKey, content: body.content })
        .returning();
      return NextResponse.json(row);
    }
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
