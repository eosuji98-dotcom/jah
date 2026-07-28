'use client';

import { useState, useEffect } from 'react';
import { BucketListItem } from '@/types';

const CATEGORIES = ['All', 'Travel', 'Experience', 'Career', 'Personal', 'Health', 'Creative', 'Financial'];

const CATEGORY_COLORS: Record<string, string> = {
  Travel: '#4a9eff',
  Experience: '#ff9820',
  Career: '#b066ff',
  Personal: '#ffb830',
  Health: '#88ff88',
  Creative: '#ff6644',
  Financial: '#ffd600',
};

export default function BucketList() {
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState('Personal');

  useEffect(() => {
    fetch('/api/bucket-list')
      .then(r => r.json())
      .then(data => { setItems(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function addItem() {
    if (!newText.trim()) return;
    const res = await fetch('/api/bucket-list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newText.trim(), category: newCategory }),
    });
    const item = await res.json();
    setItems(prev => [item, ...prev]);
    setNewText('');
  }

  async function toggleItem(item: BucketListItem) {
    const newCompleted = !item.completed;
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, completed: newCompleted } : i));
    await fetch('/api/bucket-list', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, completed: newCompleted }),
    });
  }

  async function deleteItem(id: string) {
    setItems(prev => prev.filter(i => i.id !== id));
    await fetch(`/api/bucket-list?id=${id}`, { method: 'DELETE' });
  }

  const filtered = filter === 'All' ? items : items.filter(i => i.category === filter);
  const completed = items.filter(i => i.completed).length;
  const pct = items.length > 0 ? Math.round((completed / items.length) * 100) : 0;

  const tabStyle = (active: boolean) => ({
    padding: '4px 10px',
    fontSize: '10px',
    letterSpacing: '1px',
    background: active ? 'rgba(255,184,48,0.15)' : 'transparent',
    border: active ? '1px solid rgba(255,152,32,0.5)' : '1px solid rgba(255,152,32,0.15)',
    color: active ? '#ffcc44' : 'rgba(255,184,48,0.4)',
    cursor: 'pointer',
  });

  return (
    <div>
      <div style={{ letterSpacing: '3px', fontSize: '13px', color: '#ffb830', marginBottom: '16px' }}>// BUCKET LIST</div>

      {/* Progress */}
      <div style={{ background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '11px', color: 'rgba(255,184,48,0.5)', letterSpacing: '2px' }}>OVERALL PROGRESS</span>
          <span style={{ fontSize: '14px', color: '#ffb830', letterSpacing: '2px' }}>{pct}%</span>
        </div>
        <div style={{ height: '4px', background: 'rgba(255,152,32,0.15)' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: '#ffb830', transition: 'width 0.3s' }} />
        </div>
        <div style={{ fontSize: '10px', color: 'rgba(255,184,48,0.3)', marginTop: '4px', letterSpacing: '1px' }}>{completed} / {items.length} completed</div>
      </div>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={tabStyle(filter === cat)}>{cat.toUpperCase()}</button>
        ))}
      </div>

      {/* Add item */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          value={newText}
          onChange={e => setNewText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          placeholder="add bucket list item..."
          style={{ flex: 1, padding: '8px', fontSize: '12px' }}
        />
        <select
          value={newCategory}
          onChange={e => setNewCategory(e.target.value)}
          style={{ padding: '8px', fontSize: '11px', minWidth: '100px' }}
        >
          {CATEGORIES.filter(c => c !== 'All').map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <button
          onClick={addItem}
          style={{ background: 'rgba(255,184,48,0.1)', border: '1px solid rgba(255,152,32,0.3)', color: '#ffb830', padding: '8px 16px', fontSize: '11px', letterSpacing: '1px' }}
        >
          ADD
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {filtered.map(item => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                background: 'rgb(12,6,1)',
                border: '1px solid rgba(255,152,32,0.15)',
                opacity: item.completed ? 0.6 : 1,
              }}
            >
              <div
                onClick={() => toggleItem(item)}
                style={{
                  width: '14px', height: '14px', flexShrink: 0,
                  border: item.completed ? '1px solid #88ff88' : '1px solid rgba(255,152,32,0.4)',
                  background: item.completed ? '#88ff88' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '10px', color: '#000',
                }}
              >
                {item.completed ? '✓' : ''}
              </div>
              <span style={{ flex: 1, fontSize: '13px', color: '#ffb830', textDecoration: item.completed ? 'line-through' : 'none' }}>
                {item.text}
              </span>
              <span style={{
                fontSize: '9px',
                color: CATEGORY_COLORS[item.category] || '#ffb830',
                border: `1px solid ${CATEGORY_COLORS[item.category] || '#ffb830'}40`,
                padding: '1px 6px',
                letterSpacing: '1px',
              }}>
                {item.category.toUpperCase()}
              </span>
              {item.completed && item.completedAt && (
                <span style={{ fontSize: '9px', color: 'rgba(255,184,48,0.3)', letterSpacing: '1px' }}>
                  {new Date(item.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                </span>
              )}
              <button
                onClick={() => deleteItem(item.id)}
                style={{ background: 'none', border: 'none', color: 'rgba(255,152,32,0.3)', fontSize: '14px', cursor: 'pointer' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ff6644')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,152,32,0.3)')}
              >
                ×
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ color: 'rgba(255,184,48,0.3)', textAlign: 'center', padding: '32px', letterSpacing: '2px', fontSize: '12px' }}>
              // nothing here yet
            </div>
          )}
        </div>
      )}
    </div>
  );
}
