'use client';

import { useState, useEffect, useCallback } from 'react';
import { Habit, HabitLog } from '@/types';
import { getMondayFromWeekKey, formatDateISO } from '@/lib/utils';

interface Props { weekKey: string; }

const DAY_NAMES = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export default function HabitTracker({ weekKey }: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);

  const monday = getMondayFromWeekKey(weekKey);
  const days = DAY_NAMES.map((name, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { name, date: formatDateISO(d), dayNum: d.getDate() };
  });

  const endDate = formatDateISO(new Date(monday.getTime() + 6 * 86400000));
  const startDate = formatDateISO(monday);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [habitsRes, logsRes] = await Promise.all([
        fetch('/api/habits').then(r => r.json()),
        fetch(`/api/habit-logs?startDate=${startDate}&endDate=${endDate}`).then(r => r.json()),
      ]);
      setHabits(Array.isArray(habitsRes) ? habitsRes : []);
      setLogs(Array.isArray(logsRes) ? logsRes : []);
    } catch {}
    setLoading(false);
  }, [weekKey]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  async function toggleLog(habitId: string, date: string) {
    const existing = logs.find(l => l.habitId === habitId && l.date === date);
    if (existing) {
      setLogs(prev => prev.filter(l => !(l.habitId === habitId && l.date === date)));
    } else {
      const tmp = { id: 'tmp-' + Date.now(), habitId, date, createdAt: new Date().toISOString() };
      setLogs(prev => [...prev, tmp]);
    }
    const res = await fetch('/api/habit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ habitId, date }),
    });
    await res.json();
  }

  const isLogged = (habitId: string, date: string) => logs.some(l => l.habitId === habitId && l.date === date);

  const dailyHabits = habits.filter(h => h.section === 'daily');
  const devotionalHabits = habits.filter(h => h.section === 'devotional');

  const totalGoal = habits.reduce((s, h) => s + h.goal, 0);
  const totalCompleted = habits.reduce((s, h) => s + days.filter(d => isLogged(h.id, d.date)).length, 0);
  const score = totalGoal > 0 ? Math.round((totalCompleted / totalGoal) * 100) : 0;

  if (loading) return <div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px', padding: '16px' }}>// LOADING...</div>;

  function renderSection(sectionHabits: Habit[], label: string) {
    if (sectionHabits.length === 0) return null;
    return (
      <div style={{ marginBottom: '24px' }}>
        <div style={{ letterSpacing: '3px', fontSize: '10px', color: 'rgba(255,184,48,0.4)', marginBottom: '8px', paddingBottom: '4px', borderBottom: '1px solid rgba(255,152,32,0.1)' }}>
          {label}
        </div>

        {/* Header row */}
        <div style={{ display: 'grid', gridTemplateColumns: '180px repeat(7, 1fr) 40px', gap: '4px', marginBottom: '4px' }}>
          <div />
          {days.map(d => (
            <div key={d.date} style={{ textAlign: 'center', fontSize: '9px', color: 'rgba(255,184,48,0.4)', letterSpacing: '1px' }}>
              <div>{d.name}</div>
              <div>{d.dayNum}</div>
            </div>
          ))}
          <div />
        </div>

        {sectionHabits.map(habit => {
          const count = days.filter(d => isLogged(habit.id, d.date)).length;
          return (
            <div key={habit.id} style={{ display: 'grid', gridTemplateColumns: '180px repeat(7, 1fr) 40px', gap: '4px', marginBottom: '4px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                <span style={{ fontSize: '16px' }}>{habit.icon}</span>
                <div>
                  <div style={{ fontSize: '11px', color: '#ffb830', letterSpacing: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{habit.label}</div>
                  {habit.sublabel && <div style={{ fontSize: '9px', color: 'rgba(255,184,48,0.4)' }}>{habit.sublabel}</div>}
                </div>
              </div>
              {days.map(d => {
                const logged = isLogged(habit.id, d.date);
                return (
                  <div
                    key={d.date}
                    onClick={() => toggleLog(habit.id, d.date)}
                    style={{
                      height: '32px',
                      background: logged ? habit.bg || 'rgba(255,184,48,0.2)' : 'transparent',
                      border: logged ? `1px solid ${habit.borderColor || '#ffb830'}` : '1px solid rgba(255,152,32,0.2)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      boxShadow: logged ? `0 0 6px ${habit.color}40` : 'none',
                      transition: 'all 0.1s',
                    }}
                    onMouseEnter={(e) => !logged && ((e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,152,32,0.5)')}
                    onMouseLeave={(e) => !logged && ((e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,152,32,0.2)')}
                  >
                    {logged && <span style={{ color: habit.color }}>✓</span>}
                  </div>
                );
              })}
              <div style={{ textAlign: 'center', fontSize: '10px', color: count >= habit.goal ? '#88ff88' : 'rgba(255,184,48,0.4)' }}>
                {count}/{habit.goal}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      {/* Score */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '48px', color: score >= 80 ? '#88ff88' : score >= 50 ? '#ffb830' : '#ff6644', letterSpacing: '4px', fontWeight: 'bold' }}>
          {score}%
        </div>
        <div style={{ fontSize: '11px', color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>HABIT SCORE</div>
      </div>

      <div className="scanline" style={{ background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px', overflowX: 'auto' }}>
        {renderSection(dailyHabits, 'DAILY')}
        {renderSection(devotionalHabits, 'DEVOTIONAL')}

        {habits.length === 0 && (
          <div style={{ color: 'rgba(255,184,48,0.3)', textAlign: 'center', padding: '32px', letterSpacing: '2px' }}>
            // no habits yet — add some below
          </div>
        )}
      </div>

      {/* Summary cards */}
      {habits.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px', marginTop: '16px' }}>
          {habits.map(h => {
            const count = days.filter(d => isLogged(h.id, d.date)).length;
            const pct = Math.round((count / h.goal) * 100);
            return (
              <div key={h.id} style={{ background: 'rgb(12,6,1)', border: `1px solid ${h.borderColor || 'rgba(255,152,32,0.25)'}`, padding: '10px' }}>
                <div style={{ fontSize: '11px', color: '#ffb830', letterSpacing: '1px', marginBottom: '4px' }}>{h.icon} {h.label}</div>
                <div style={{ fontSize: '10px', color: 'rgba(255,184,48,0.5)', marginBottom: '6px' }}>{count}/{h.goal} days</div>
                <div style={{ height: '3px', background: 'rgba(255,152,32,0.15)', position: 'relative' }}>
                  <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: h.color }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
