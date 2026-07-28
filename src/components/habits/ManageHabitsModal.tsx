'use client';

import { useState, useEffect } from 'react';
import { Habit } from '@/types';

interface Props { onClose: () => void; onSaved: () => void; }

const defaultForm = {
  label: '', sublabel: '', icon: '⭐', color: '#ffb830',
  bg: 'rgba(255,184,48,0.1)', borderColor: 'rgba(255,184,48,0.3)',
  goal: 7, section: 'daily',
};

export default function ManageHabitsModal({ onClose, onSaved }: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ ...defaultForm });
  const [addForm, setAddForm] = useState({ ...defaultForm });

  useEffect(() => {
    fetch('/api/habits').then(r => r.json()).then(data => {
      setHabits(Array.isArray(data) ? data : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  async function deleteHabit(id: string) {
    await fetch(`/api/habits?id=${id}`, { method: 'DELETE' });
    setHabits(prev => prev.filter(h => h.id !== id));
    onSaved();
  }

  async function saveEdit(id: string) {
    await fetch('/api/habits', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...editForm }),
    });
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...editForm } : h));
    setEditingId(null);
    onSaved();
  }

  async function addHabit() {
    if (!addForm.label.trim()) return;
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...addForm, sortOrder: habits.length }),
    });
    const habit = await res.json();
    setHabits(prev => [...prev, habit]);
    setAddForm({ ...defaultForm });
    onSaved();
  }

  async function move(id: string, dir: -1 | 1) {
    const idx = habits.findIndex(h => h.id === id);
    if (idx < 0) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= habits.length) return;
    const arr = [...habits];
    [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
    setHabits(arr);
    await fetch('/api/habits', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: arr.map(h => h.id) }),
    });
    onSaved();
  }

  const inputStyle = { padding: '4px 8px', fontSize: '11px', width: '100%' };
  const labelStyle = { fontSize: '9px', color: 'rgba(255,184,48,0.4)', letterSpacing: '1px', marginBottom: '2px', marginTop: '6px', display: 'block' };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.4)',
          padding: '24px', width: '90%', maxWidth: '700px', maxHeight: '85vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ letterSpacing: '3px', fontSize: '13px', color: '#ffb830' }}>// MANAGE HABITS</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,184,48,0.5)', fontSize: '18px' }}>×</button>
        </div>

        {loading ? (
          <div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>
        ) : (
          <>
            {/* Existing habits */}
            <div style={{ marginBottom: '24px' }}>
              {habits.map((h, idx) => (
                <div key={h.id} style={{ border: '1px solid rgba(255,152,32,0.2)', padding: '10px', marginBottom: '8px' }}>
                  {editingId === h.id ? (
                    <div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                          <label style={labelStyle}>LABEL</label>
                          <input style={inputStyle} value={editForm.label} onChange={e => setEditForm(f => ({ ...f, label: e.target.value }))} />
                        </div>
                        <div>
                          <label style={labelStyle}>SUBLABEL</label>
                          <input style={inputStyle} value={editForm.sublabel} onChange={e => setEditForm(f => ({ ...f, sublabel: e.target.value }))} />
                        </div>
                        <div>
                          <label style={labelStyle}>ICON</label>
                          <input style={inputStyle} value={editForm.icon} onChange={e => setEditForm(f => ({ ...f, icon: e.target.value }))} />
                        </div>
                        <div>
                          <label style={labelStyle}>GOAL (days/week)</label>
                          <input type="number" min={1} max={7} style={inputStyle} value={editForm.goal} onChange={e => setEditForm(f => ({ ...f, goal: parseInt(e.target.value) }))} />
                        </div>
                        <div>
                          <label style={labelStyle}>COLOR</label>
                          <input style={inputStyle} value={editForm.color} onChange={e => setEditForm(f => ({ ...f, color: e.target.value }))} />
                        </div>
                        <div>
                          <label style={labelStyle}>SECTION</label>
                          <select style={inputStyle} value={editForm.section} onChange={e => setEditForm(f => ({ ...f, section: e.target.value }))}>
                            <option value="daily">daily</option>
                            <option value="devotional">devotional</option>
                          </select>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                        <button onClick={() => saveEdit(h.id)} style={{ background: 'rgba(255,184,48,0.1)', border: '1px solid rgba(255,152,32,0.4)', color: '#ffb830', padding: '4px 12px', fontSize: '11px', letterSpacing: '1px' }}>SAVE</button>
                        <button onClick={() => setEditingId(null)} style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.2)', color: 'rgba(255,184,48,0.5)', padding: '4px 12px', fontSize: '11px' }}>CANCEL</button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '18px' }}>{h.icon}</span>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: '12px', color: '#ffb830', letterSpacing: '1px' }}>{h.label}</span>
                        <span style={{ marginLeft: '8px', fontSize: '9px', color: 'rgba(255,184,48,0.4)', border: '1px solid rgba(255,152,32,0.2)', padding: '1px 4px' }}>{h.section}</span>
                        <span style={{ marginLeft: '8px', fontSize: '10px', color: 'rgba(255,184,48,0.4)' }}>goal: {h.goal}/wk</span>
                      </div>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button onClick={() => move(h.id, -1)} disabled={idx === 0} style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.2)', color: 'rgba(255,184,48,0.5)', padding: '2px 6px', fontSize: '10px', opacity: idx === 0 ? 0.3 : 1 }}>↑</button>
                        <button onClick={() => move(h.id, 1)} disabled={idx === habits.length - 1} style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.2)', color: 'rgba(255,184,48,0.5)', padding: '2px 6px', fontSize: '10px', opacity: idx === habits.length - 1 ? 0.3 : 1 }}>↓</button>
                        <button onClick={() => { setEditingId(h.id); setEditForm({ label: h.label, sublabel: h.sublabel || '', icon: h.icon, color: h.color, bg: h.bg, borderColor: h.borderColor, goal: h.goal, section: h.section }); }} style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.2)', color: 'rgba(255,184,48,0.5)', padding: '2px 8px', fontSize: '10px' }}>EDIT</button>
                        <button onClick={() => deleteHabit(h.id)} style={{ background: 'transparent', border: '1px solid rgba(255,100,68,0.3)', color: '#ff6644', padding: '2px 8px', fontSize: '10px' }}>DEL</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Add new habit */}
            <div style={{ borderTop: '1px solid rgba(255,152,32,0.2)', paddingTop: '16px' }}>
              <div style={{ letterSpacing: '2px', fontSize: '10px', color: 'rgba(255,184,48,0.5)', marginBottom: '12px' }}>ADD NEW HABIT</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={labelStyle}>LABEL *</label>
                  <input style={inputStyle} value={addForm.label} onChange={e => setAddForm(f => ({ ...f, label: e.target.value }))} placeholder="habit name" />
                </div>
                <div>
                  <label style={labelStyle}>SUBLABEL</label>
                  <input style={inputStyle} value={addForm.sublabel} onChange={e => setAddForm(f => ({ ...f, sublabel: e.target.value }))} placeholder="optional" />
                </div>
                <div>
                  <label style={labelStyle}>ICON (emoji)</label>
                  <input style={inputStyle} value={addForm.icon} onChange={e => setAddForm(f => ({ ...f, icon: e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>GOAL (1-7)</label>
                  <input type="number" min={1} max={7} style={inputStyle} value={addForm.goal} onChange={e => setAddForm(f => ({ ...f, goal: parseInt(e.target.value) }))} />
                </div>
                <div>
                  <label style={labelStyle}>COLOR</label>
                  <input style={inputStyle} value={addForm.color} onChange={e => setAddForm(f => ({ ...f, color: e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>SECTION</label>
                  <select style={{ ...inputStyle }} value={addForm.section} onChange={e => setAddForm(f => ({ ...f, section: e.target.value }))}>
                    <option value="daily">daily</option>
                    <option value="devotional">devotional</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>BG COLOR</label>
                  <input style={inputStyle} value={addForm.bg} onChange={e => setAddForm(f => ({ ...f, bg: e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>BORDER COLOR</label>
                  <input style={inputStyle} value={addForm.borderColor} onChange={e => setAddForm(f => ({ ...f, borderColor: e.target.value }))} />
                </div>
              </div>
              <button
                onClick={addHabit}
                style={{ marginTop: '12px', background: 'rgba(255,184,48,0.1)', border: '1px solid rgba(255,152,32,0.4)', color: '#ffb830', padding: '8px 20px', fontSize: '11px', letterSpacing: '2px' }}
              >
                + ADD HABIT
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
