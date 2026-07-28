export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { quarterlyGoals } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const quarter = req.nextUrl.searchParams.get('quarter');
    if (!quarter) return NextResponse.json({ error: 'quarter required' }, { status: 400 });
    const rows = await db.select().from(quarterlyGoals).where(eq(quarterlyGoals.quarterKey, quarter));
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [row] = await db.insert(quarterlyGoals).values({
      quarterKey: body.quarterKey,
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
    const [row] = await db.update(quarterlyGoals).set(updates).where(eq(quarterlyGoals.id, body.id)).returning();
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await db.delete(quarterlyGoals).where(eq(quarterlyGoals.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
