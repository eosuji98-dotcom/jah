export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { yearlyReflections, yearlyGoals } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const year = parseInt(req.nextUrl.searchParams.get('year') || '0');
    if (!year) return NextResponse.json({ error: 'year required' }, { status: 400 });
    const reflRows = await db.select().from(yearlyReflections).where(eq(yearlyReflections.year, year));
    const goalRows = await db.select().from(yearlyGoals).where(eq(yearlyGoals.year, year));
    return NextResponse.json({
      reflection: reflRows[0] || { year, vision: '', nonNegotiables: '', focus: '', changes: '' },
      goals: goalRows,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const existing = await db.select().from(yearlyReflections).where(eq(yearlyReflections.year, body.year));
    if (existing.length > 0) {
      const [row] = await db.update(yearlyReflections).set({
        vision: body.vision,
        nonNegotiables: body.nonNegotiables,
        focus: body.focus,
        changes: body.changes,
        updatedAt: new Date(),
      }).where(eq(yearlyReflections.year, body.year)).returning();
      return NextResponse.json(row);
    } else {
      const [row] = await db.insert(yearlyReflections).values({
        year: body.year,
        vision: body.vision || '',
        nonNegotiables: body.nonNegotiables || '',
        focus: body.focus || '',
        changes: body.changes || '',
      }).returning();
      return NextResponse.json(row);
    }
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [row] = await db.insert(yearlyGoals).values({
      year: body.year,
      category: body.category,
      text: body.text,
    }).returning();
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const updates: Record<string, unknown> = {};
    if (body.completed !== undefined) updates.completed = body.completed;
    if (body.text !== undefined) updates.text = body.text;
    const [row] = await db.update(yearlyGoals).set(updates).where(eq(yearlyGoals.id, body.id)).returning();
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await db.delete(yearlyGoals).where(eq(yearlyGoals.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
