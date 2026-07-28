export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentlyReading } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const quarter = req.nextUrl.searchParams.get('quarter');
    if (!quarter) return NextResponse.json({ error: 'quarter required' }, { status: 400 });
    const rows = await db.select().from(currentlyReading).where(eq(currentlyReading.quarterKey, quarter));
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [row] = await db.insert(currentlyReading).values({
      olKey: body.olKey,
      title: body.title,
      author: body.author || '',
      coverUrl: body.coverUrl || '',
      quarterKey: body.quarterKey,
      status: 'reading',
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
    if (body.status !== undefined) {
      updates.status = body.status;
      if (body.status === 'finished') updates.finishedAt = new Date();
    }
    const [row] = await db.update(currentlyReading).set(updates).where(eq(currentlyReading.id, body.id)).returning();
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    await db.delete(currentlyReading).where(eq(currentlyReading.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
