'use client';

import { useState, useEffect, useCallback } from 'react';

interface Props { weekKey: string; }

export default function WeeklyFocus({ weekKey }: Props) {
  const [focus, setFocus] = useState('');
  const [goals, setGoals] = useState<string[]>(['']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/focus?week=${weekKey}`)
      .then(r => r.json())
      .then(data => {
        setFocus(data.focus || '');
        setGoals(data.goals?.length ? data.goals : ['']);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [weekKey]);

  const save = useCallback(async (f: string, g: string[]) => {
    await fetch('/api/focus', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weekKey, focus: f, goals: g.filter(Boolean) }),
    });
  }, [weekKey]);

  function addGoal() {
    if (goals.length < 5) setGoals(prev => [...prev, '']);
  }

  function updateGoal(i: number, val: string) {
    setGoals(prev => { const g = [...prev]; g[i] = val; return g; });
  }

  return (
    <div className="scanline" style={{ background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px' }}>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '12px' }}>// WEEKLY FOCUS</div>

      {loading ? (
        <div style={{ color: 'rgba(255,184,48,0.4)', fontSize: '12px', letterSpacing: '2px' }}>// LOADING...</div>
      ) : (
        <>
          <input
            value={focus}
            onChange={e => setFocus(e.target.value)}
            onBlur={() => save(focus, goals)}
            placeholder="// set your focus for the week"
            style={{ width: '100%', padding: '10px', fontSize: '16px', letterSpacing: '1px', marginBottom: '16px' }}
          />

          <div style={{ letterSpacing: '2px', fontSize: '10px', color: 'rgba(255,184,48,0.5)', marginBottom: '8px' }}>GOALS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
            {goals.map((g, i) => (
              <input
                key={i}
                value={g}
                onChange={e => updateGoal(i, e.target.value)}
                onBlur={() => save(focus, goals)}
                placeholder={`goal ${i + 1}...`}
                style={{ width: '100%', padding: '6px 8px', fontSize: '13px' }}
              />
            ))}
          </div>

          {goals.length < 5 && (
            <button
              onClick={addGoal}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,152,32,0.25)',
                color: 'rgba(255,184,48,0.5)',
                padding: '4px 12px',
                fontSize: '11px',
                letterSpacing: '1px',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.6)')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.25)')}
            >
              + ADD GOAL
            </button>
          )}
        </>
      )}
    </div>
  );
}
