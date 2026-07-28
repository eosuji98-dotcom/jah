export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') || '';
    const secret = process.env.CALENDAR_SYNC_SECRET ?? 'jah-sync';
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const events: Array<{
      externalId: string;
      date: string;
      title: string;
      startTime: string;
      endTime: string;
      calendarName: string;
    }> = body.events || [];

    const sql = neon(process.env.DATABASE_URL!);
    let synced = 0;

    for (const ev of events) {
      await sql`
        INSERT INTO calendar_events (id, date, title, start_time, end_time, calendar_name, external_id)
        VALUES (gen_random_uuid(), ${ev.date}, ${ev.title}, ${ev.startTime || ''}, ${ev.endTime || ''}, ${ev.calendarName || ''}, ${ev.externalId})
        ON CONFLICT (external_id) DO UPDATE SET
          date = EXCLUDED.date,
          title = EXCLUDED.title,
          start_time = EXCLUDED.start_time,
          end_time = EXCLUDED.end_time,
          calendar_name = EXCLUDED.calendar_name
      `;
      synced++;
    }

    return NextResponse.json({ synced });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
