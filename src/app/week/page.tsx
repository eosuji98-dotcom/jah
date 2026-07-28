'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { getWeekKey, addWeeks, formatWeekRange, getMondayFromWeekKey, formatDateISO } from '@/lib/utils';
import TaskChecklist from '@/components/week/TaskChecklist';
import GymTracker from '@/components/week/GymTracker';
import WeeklyFocus from '@/components/week/WeeklyFocus';
import Reflections from '@/components/week/Reflections';
import CurrentlyReading from '@/components/week/CurrentlyReading';
import { CalendarEvent } from '@/types';

function WeekPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const weekKey = searchParams.get('w') || getWeekKey(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const monday = getMondayFromWeekKey(weekKey);
    const today = formatDateISO(new Date());
    fetch(`/api/calendar?date=${today}`)
      .then(r => r.json())
      .then(data => setEvents(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [weekKey]);

  function nav(n: number) {
    router.push(`/week?w=${addWeeks(weekKey, n)}`);
  }

  const monday = getMondayFromWeekKey(weekKey);
  const year = monday.getFullYear();
  const weekRange = formatWeekRange(weekKey);

  return (
    <div>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => nav(-1)}
          style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.6)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.25)')}
        >
          ← PREV
        </button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{ fontSize: '14px', color: '#ffb830', letterSpacing: '2px' }}>{weekRange}, {year}</span>
          <span style={{ marginLeft: '12px', fontSize: '11px', color: 'rgba(255,184,48,0.4)', letterSpacing: '1px' }}>{weekKey}</span>
        </div>
        <button
          onClick={() => nav(1)}
          style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.6)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.25)')}
        >
          NEXT →
        </button>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <TaskChecklist weekKey={weekKey} />
          <GymTracker weekKey={weekKey} />
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <WeeklyFocus weekKey={weekKey} />
          <Reflections weekKey={weekKey} />
          <CurrentlyReading />
          {events.length > 0 && (
            <div className="scanline" style={{ background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px' }}>
              <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '10px' }}>// TODAY</div>
              {events.map(ev => (
                <div key={ev.id} style={{ display: 'flex', gap: '12px', padding: '4px 0', borderBottom: '1px solid rgba(255,152,32,0.1)' }}>
                  <span style={{ fontSize: '11px', color: 'rgba(255,184,48,0.5)', minWidth: '80px' }}>{ev.startTime || '--:--'}</span>
                  <span style={{ fontSize: '12px', color: '#ffb830' }}>{ev.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WeekPage() {
  return (
    <Suspense fallback={<div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>}>
      <WeekPageInner />
    </Suspense>
  );
}
