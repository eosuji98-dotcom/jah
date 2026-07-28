export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { habits } from '@/lib/schema';
import { eq, asc } from 'drizzle-orm';

export async function GET() {
  try {
    const rows = await db.select().from(habits).orderBy(asc(habits.sortOrder));
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [row] = await db.insert(habits).values({
      label: body.label,
      sublabel: body.sublabel || '',
      icon: body.icon,
      color: body.color || '#ffb830',
      bg: body.bg || 'rgba(255,184,48,0.1)',
      borderColor: body.borderColor || 'rgba(255,184,48,0.3)',
      goal: body.goal || 7,
      section: body.section || 'daily',
      sortOrder: body.sortOrder || 0,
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
    const fields = ['label', 'sublabel', 'icon', 'color', 'bg', 'borderColor', 'goal', 'section', 'sortOrder'];
    for (const f of fields) {
      if (body[f] !== undefined) {
        // Map camelCase to snake_case handled by drizzle column names
        updates[f === 'borderColor' ? 'borderColor' : f === 'sortOrder' ? 'sortOrder' : f] = body[f];
      }
    }
    const [row] = await db.update(habits).set(updates).where(eq(habits.id, body.id)).returning();
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await db.delete(habits).where(eq(habits.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    // body.order is array of ids in new order
    for (let i = 0; i < body.order.length; i++) {
      await db.update(habits).set({ sortOrder: i }).where(eq(habits.id, body.order[i]));
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
