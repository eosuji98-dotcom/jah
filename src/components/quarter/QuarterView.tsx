'use client';

import { useState, useEffect } from 'react';
import { QuarterlyGoal, Achievement, ParkingLotItem } from '@/types';
import GymChart from './GymChart';
import FinanceSection from './FinanceSection';

interface Props { quarterKey: string; }

const CATEGORIES = ['Finance', 'Health', 'Business', 'Personal'];

export default function QuarterView({ quarterKey }: Props) {
  const [goals, setGoals] = useState<QuarterlyGoal[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [parking, setParking] = useState<ParkingLotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [newGoal, setNewGoal] = useState<Record<string, string>>({});
  const [newWin, setNewWin] = useState('');
  const [newParking, setNewParking] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`/api/quarterly-goals?quarter=${quarterKey}`).then(r => r.json()),
      fetch(`/api/achievements?quarter=${quarterKey}`).then(r => r.json()),
      fetch(`/api/parking-lot?quarter=${quarterKey}`).then(r => r.json()),
    ]).then(([g, a, p]) => {
      setGoals(Array.isArray(g) ? g : []);
      setAchievements(Array.isArray(a) ? a : []);
      setParking(Array.isArray(p) ? p : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [quarterKey]);

  async function addGoal(category: string) {
    const text = newGoal[category]?.trim();
    if (!text) return;
    const res = await fetch('/api/quarterly-goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quarterKey, category, text }),
    });
    const g = await res.json();
    setGoals(prev => [...prev, g]);
    setNewGoal(prev => ({ ...prev, [category]: '' }));
  }

  async function toggleGoal(id: string, completed: boolean) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed } : g));
    await fetch('/api/quarterly-goals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, completed }),
    });
  }

  async function deleteGoal(id: string) {
    setGoals(prev => prev.filter(g => g.id !== id));
    await fetch(`/api/quarterly-goals?id=${id}`, { method: 'DELETE' });
  }

  async function addWin() {
    if (!newWin.trim()) return;
    const res = await fetch('/api/achievements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quarterKey, text: newWin.trim() }),
    });
    const a = await res.json();
    setAchievements(prev => [...prev, a]);
    setNewWin('');
  }

  async function deleteWin(id: string) {
    setAchievements(prev => prev.filter(a => a.id !== id));
    await fetch(`/api/achievements?id=${id}`, { method: 'DELETE' });
  }

  async function addParking() {
    if (!newParking.trim()) return;
    const res = await fetch('/api/parking-lot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quarterKey, text: newParking.trim() }),
    });
    const p = await res.json();
    setParking(prev => [...prev, p]);
    setNewParking('');
  }

  async function deleteParking(id: string) {
    setParking(prev => prev.filter(p => p.id !== id));
    await fetch(`/api/parking-lot?id=${id}`, { method: 'DELETE' });
  }

  const cardStyle = { background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px', marginBottom: '16px' };
  const btnStyle = { background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '4px 12px', fontSize: '11px', letterSpacing: '1px', cursor: 'pointer' };

  if (loading) return <div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px', padding: '16px' }}>// LOADING...</div>;

  // Parse quarter dates
  const [year, qNum] = quarterKey.split('-Q');
  const q = parseInt(qNum);
  const startMonth = (q - 1) * 3;
  const endMonth = startMonth + 2;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateRange = `${months[startMonth]} – ${months[endMonth]} ${year}`;

  return (
    <div>
      {/* Header */}
      <div style={{ ...cardStyle, textAlign: 'center' }}>
        <div style={{ fontSize: '28px', color: '#ffb830', letterSpacing: '4px', marginBottom: '4px' }}>Q{q} {year}</div>
        <div style={{ fontSize: '12px', color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>{dateRange}</div>
      </div>

      {/* Gym Chart */}
      <div style={cardStyle} className="scanline">
        <GymChart />
      </div>

      {/* Finance */}
      <div style={cardStyle} className="scanline">
        <FinanceSection />
      </div>

      {/* Quarterly Goals */}
      <div style={cardStyle} className="scanline">
        <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '16px' }}>// QUARTERLY GOALS</div>
        {CATEGORIES.map(cat => {
          const catGoals = goals.filter(g => g.category === cat);
          const completed = catGoals.filter(g => g.completed).length;
          const isCollapsed = collapsed[cat];
          return (
            <div key={cat} style={{ marginBottom: '16px', border: '1px solid rgba(255,152,32,0.15)', padding: '12px' }}>
              <div
                onClick={() => setCollapsed(prev => ({ ...prev, [cat]: !prev[cat] }))}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: isCollapsed ? 0 : '10px' }}
              >
                <div style={{ fontSize: '11px', color: '#ffb830', letterSpacing: '2px' }}>{cat.toUpperCase()}</div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'rgba(255,184,48,0.4)' }}>{completed}/{catGoals.length}</span>
                  <span style={{ fontSize: '12px', color: 'rgba(255,184,48,0.4)' }}>{isCollapsed ? '▼' : '▲'}</span>
                </div>
              </div>

              {!isCollapsed && (
                <>
                  {catGoals.map(g => (
                    <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0', borderBottom: '1px solid rgba(255,152,32,0.08)' }}>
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
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Achievements */}
      <div style={cardStyle} className="scanline">
        <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '12px' }}>// WINS THIS QUARTER</div>
        {achievements.map(a => (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0', borderBottom: '1px solid rgba(255,152,32,0.08)' }}>
            <span style={{ color: '#ffcc44', fontSize: '12px' }}>★</span>
            <span style={{ flex: 1, fontSize: '12px', color: '#ffb830' }}>{a.text}</span>
            <button onClick={() => deleteWin(a.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,152,32,0.3)', fontSize: '13px', cursor: 'pointer' }}>×</button>
          </div>
        ))}
        <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
          <input
            value={newWin}
            onChange={e => setNewWin(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addWin()}
            placeholder="log a win..."
            style={{ flex: 1, padding: '6px 8px', fontSize: '12px' }}
          />
          <button onClick={addWin} style={btnStyle}>ADD</button>
        </div>
      </div>

      {/* Parking Lot */}
      <div style={cardStyle} className="scanline">
        <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '4px' }}>// PARKING LOT</div>
        <div style={{ fontSize: '10px', color: 'rgba(255,184,48,0.3)', marginBottom: '12px', letterSpacing: '1px' }}>ideas to revisit</div>
        {parking.map(p => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0', borderBottom: '1px solid rgba(255,152,32,0.08)' }}>
            <span style={{ color: 'rgba(255,184,48,0.4)', fontSize: '12px' }}>→</span>
            <span style={{ flex: 1, fontSize: '12px', color: '#ffb830' }}>{p.text}</span>
            <button onClick={() => deleteParking(p.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,152,32,0.3)', fontSize: '13px', cursor: 'pointer' }}>×</button>
          </div>
        ))}
        <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
          <input
            value={newParking}
            onChange={e => setNewParking(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addParking()}
            placeholder="park an idea..."
            style={{ flex: 1, padding: '6px 8px', fontSize: '12px' }}
          />
          <button onClick={addParking} style={btnStyle}>ADD</button>
        </div>
      </div>
    </div>
  );
}
