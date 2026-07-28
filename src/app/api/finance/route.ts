export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { creditCards, savingsGoals } from '@/lib/schema';
import { eq, asc } from 'drizzle-orm';

export async function GET() {
  try {
    const cards = await db.select().from(creditCards).orderBy(asc(creditCards.sortOrder));
    const savings = await db.select().from(savingsGoals);
    return NextResponse.json({ creditCards: cards, savingsGoals: savings });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.type === 'card') {
      const [row] = await db.insert(creditCards).values({
        name: body.name,
        balance: body.balance || '0',
        originalBalance: body.originalBalance || '0',
        creditLimit: body.creditLimit || '0',
        color: body.color || '#ffb830',
        sortOrder: body.sortOrder || 0,
      }).returning();
      return NextResponse.json(row);
    } else {
      const [row] = await db.insert(savingsGoals).values({
        name: body.name,
        currentAmount: body.currentAmount || '0',
        goalAmount: body.goalAmount || '0',
        color: body.color || '#ffb830',
      }).returning();
      return NextResponse.json(row);
    }
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.type === 'card') {
      const updates: Record<string, unknown> = {};
      if (body.name !== undefined) updates.name = body.name;
      if (body.balance !== undefined) updates.balance = body.balance;
      if (body.originalBalance !== undefined) updates.originalBalance = body.originalBalance;
      if (body.creditLimit !== undefined) updates.creditLimit = body.creditLimit;
      if (body.color !== undefined) updates.color = body.color;
      const [row] = await db.update(creditCards).set(updates).where(eq(creditCards.id, body.id)).returning();
      return NextResponse.json(row);
    } else {
      const updates: Record<string, unknown> = {};
      if (body.name !== undefined) updates.name = body.name;
      if (body.currentAmount !== undefined) updates.currentAmount = body.currentAmount;
      if (body.goalAmount !== undefined) updates.goalAmount = body.goalAmount;
      if (body.color !== undefined) updates.color = body.color;
      const [row] = await db.update(savingsGoals).set(updates).where(eq(savingsGoals.id, body.id)).returning();
      return NextResponse.json(row);
    }
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const type = req.nextUrl.searchParams.get('type');
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    if (type === 'card') {
      await db.delete(creditCards).where(eq(creditCards.id, id));
    } else {
      await db.delete(savingsGoals).where(eq(savingsGoals.id, id));
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
