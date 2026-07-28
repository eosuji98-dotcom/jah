'use client';

import { useState, useEffect, useCallback } from 'react';
import { YearlyReflection, YearlyGoal } from '@/types';

interface Props { year: number; }

const CATEGORIES = ['Finance', 'Health', 'Business', 'Personal', 'Creative'];

export default function YearView({ year }: Props) {
  const [reflection, setReflection] = useState<Partial<YearlyReflection>>({ vision: '', nonNegotiables: '', focus: '', changes: '' });
  const [goals, setGoals] = useState<YearlyGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [newGoal, setNewGoal] = useState<Record<string, string>>({});

  useEffect(() => {
    setLoading(true);
    fetch(`/api/yearly?year=${year}`)
      .then(r => r.json())
      .then(data => {
        setReflection(data.reflection || { vision: '', nonNegotiables: '', focus: '', changes: '' });
        setGoals(Array.isArray(data.goals) ? data.goals : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [year]);

  const saveReflection = useCallback(async (r: Partial<YearlyReflection>) => {
    await fetch('/api/yearly', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ year, vision: r.vision || '', nonNegotiables: r.nonNegotiables || '', focus: r.focus || '', changes: r.changes || '' }),
    });
  }, [year]);

  async function addGoal(category: string) {
    const text = newGoal[category]?.trim();
    if (!text) return;
    const res = await fetch('/api/yearly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ year, category, text }),
    });
    const g = await res.json();
    setGoals(prev => [...prev, g]);
    setNewGoal(prev => ({ ...prev, [category]: '' }));
  }

  async function toggleGoal(id: string, completed: boolean) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed } : g));
    await fetch('/api/yearly', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, completed }),
    });
  }

  async function deleteGoal(id: string) {
    setGoals(prev => prev.filter(g => g.id !== id));
    await fetch(`/api/yearly?id=${id}`, { method: 'DELETE' });
  }

  const cardStyle = { background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px', marginBottom: '16px' };
  const labelStyle = { letterSpacing: '3px', fontSize: '10px', color: 'rgba(255,184,48,0.5)', display: 'block', marginBottom: '6px' };
  const textareaStyle = { width: '100%', minHeight: '100px', padding: '10px', fontSize: '13px', resize: 'vertical' as const, lineHeight: '1.6', marginBottom: '16px' };
  const btnStyle = { background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '4px 12px', fontSize: '11px', letterSpacing: '1px', cursor: 'pointer' };

  if (loading) return <div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>;

  return (
    <div>
      {/* Reflections */}
      <div style={cardStyle} className="scanline">
        <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '16px' }}>// {year} — YEAR IN REVIEW</div>

        <label style={labelStyle}>VISION — what do I want this year to look like?</label>
        <textarea
          value={reflection.vision || ''}
          onChange={e => setReflection(r => ({ ...r, vision: e.target.value }))}
          onBlur={() => saveReflection(reflection)}
          style={textareaStyle}
          placeholder="Describe your vision for the year..."
        />

        <label style={labelStyle}>NON-NEGOTIABLES — what I will not compromise on</label>
        <textarea
          value={reflection.nonNegotiables || ''}
          onChange={e => setReflection(r => ({ ...r, nonNegotiables: e.target.value }))}
          onBlur={() => saveReflection(reflection)}
          style={textareaStyle}
          placeholder="Your non-negotiables..."
        />

        <label style={labelStyle}>FOCUS — the one thing I am optimizing for</label>
        <textarea
          value={reflection.focus || ''}
          onChange={e => setReflection(r => ({ ...r, focus: e.target.value }))}
          onBlur={() => saveReflection(reflection)}
          style={{ ...textareaStyle, minHeight: '70px' }}
          placeholder="Your singular focus..."
        />

        <label style={labelStyle}>WHAT TO CHANGE — what am I leaving behind?</label>
        <textarea
          value={reflection.changes || ''}
          onChange={e => setReflection(r => ({ ...r, changes: e.target.value }))}
          onBlur={() => saveReflection(reflection)}
          style={{ ...textareaStyle, minHeight: '80px', marginBottom: 0 }}
          placeholder="What are you leaving behind..."
        />
      </div>

      {/* Yearly Goals */}
      <div style={cardStyle} className="scanline">
        <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '16px' }}>// {year} GOALS</div>

        {CATEGORIES.map(cat => {
          const catGoals = goals.filter(g => g.category === cat);
          const completed = catGoals.filter(g => g.completed).length;
          const pct = catGoals.length > 0 ? Math.round((completed / catGoals.length) * 100) : 0;
          return (
            <div key={cat} style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,152,32,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ fontSize: '11px', color: '#ffb830', letterSpacing: '2px' }}>{cat.toUpperCase()}</div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'rgba(255,184,48,0.4)' }}>{completed}/{catGoals.length}</span>
                  <div style={{ width: '60px', height: '3px', background: 'rgba(255,152,32,0.15)' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: '#ffb830' }} />
                  </div>
                </div>
              </div>

              {catGoals.map(g => (
                <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0' }}>
                  <div
                    onClick={() => toggleGoal(g.id, !g.completed)}
                    style={{ width: '12px', height: '12px', border: g.completed ? '1px solid #88ff88' : '1px solid rgba(255,152,32,0.4)', background: g.completed ? '#88ff88' : 'transparent', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: '#000' }}
                  >
                    {g.completed ? '✓' : ''}
                  </div>
                  <span style={{ flex: 1, fontSize: '12px', color: g.completed ? 'rgba(255,184,48,0.3)' : '#ffb830', textDecoration: g.completed ? 'line-through' : 'none' }}>{g.text}</span>
                  <button onClick={() => deleteGoal(g.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,152,32,0.3)', fontSize: '13px', cursor: 'pointer' }}>×</button>
                </div>
              ))}

              <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                <input
                  value={newGoal[cat] || ''}
                  onChange={e => setNewGoal(prev => ({ ...prev, [cat]: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && addGoal(cat)}
                  placeholder={`add ${cat.toLowerCase()} goal...`}
                  style={{ flex: 1, padding: '4px 8px', fontSize: '11px' }}
                />
                <button onClick={() => addGoal(cat)} style={btnStyle}>ADD</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
