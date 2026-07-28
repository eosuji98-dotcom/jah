'use client';

import { useState, useEffect } from 'react';
import { GymSession } from '@/types';
import { getMondayFromWeekKey, formatDateISO } from '@/lib/utils';

interface Props { weekKey: string; }

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export default function GymTracker({ weekKey }: Props) {
  const [sessions, setSessions] = useState<GymSession[]>([]);
  const [loading, setLoading] = useState(true);

  const monday = getMondayFromWeekKey(weekKey);
  const days = DAYS.map((name, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { name, date: formatDateISO(d), dayNum: d.getDate() };
  });

  useEffect(() => {
    setLoading(true);
    fetch(`/api/gym?week=${weekKey}`)
      .then(r => r.json())
      .then(data => { setSessions(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [weekKey]);

  async function toggleDay(date: string) {
    const existing = sessions.find(s => s.date === date);
    if (existing) {
      setSessions(prev => prev.filter(s => s.date !== date));
      await fetch(`/api/gym?id=${existing.id}`, { method: 'DELETE' });
    } else {
      const res = await fetch('/api/gym', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, weekKey }),
      });
      const session = await res.json();
      setSessions(prev => [...prev, session]);
    }
  }

  const count = sessions.length;

  return (
    <div className="scanline" style={{ background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px' }}>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '8px' }}>// GYM</div>
      <div style={{ fontSize: '11px', color: 'rgba(255,184,48,0.4)', marginBottom: '12px', letterSpacing: '1px' }}>
        {count} / 7 sessions this week
      </div>

      {loading ? (
        <div style={{ color: 'rgba(255,184,48,0.4)', fontSize: '12px', letterSpacing: '2px' }}>// LOADING...</div>
      ) : (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {days.map(({ name, date, dayNum }) => {
            const active = sessions.some(s => s.date === date);
            return (
              <div
                key={date}
                onClick={() => toggleDay(date)}
                style={{
                  flex: '1',
                  minWidth: '40px',
                  padding: '8px 4px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: active ? 'rgba(255,184,48,0.2)' : 'transparent',
                  border: active ? '1px solid #ffb830' : '1px solid rgba(255,152,32,0.25)',
                  boxShadow: active ? '0 0 8px rgba(255,184,48,0.3)' : 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => !active && ((e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,152,32,0.6)')}
                onMouseLeave={(e) => !active && ((e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,152,32,0.25)')}
              >
                <div style={{ fontSize: '9px', letterSpacing: '1px', color: active ? '#ffcc44' : 'rgba(255,184,48,0.4)', marginBottom: '4px' }}>{name}</div>
                <div style={{ fontSize: '14px', color: active ? '#ffcc44' : 'rgba(255,184,48,0.5)', fontWeight: active ? 'bold' : 'normal' }}>{dayNum}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
