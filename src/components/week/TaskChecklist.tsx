'use client';

import { useState, useEffect, useRef } from 'react';
import { Task } from '@/types';
import { burstConfetti, playPop } from '@/lib/confetti';

interface Props { weekKey: string; }

export default function TaskChecklist({ weekKey }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newText, setNewText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/tasks?week=${weekKey}`)
      .then(r => r.json())
      .then(data => { setTasks(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [weekKey]);

  async function addTask() {
    if (!newText.trim()) return;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weekKey, text: newText.trim() }),
    });
    const task = await res.json();
    setTasks(prev => [...prev, task]);
    setNewText('');
  }

  async function toggleTask(task: Task, e: React.MouseEvent) {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const newCompleted = !task.completed;
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: newCompleted } : t));
    if (newCompleted) { playPop(); burstConfetti(x, y); }
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: task.id, completed: newCompleted }),
    });
  }

  async function deleteTask(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id));
    await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
  }

  const completed = tasks.filter(t => t.completed).length;

  return (
    <div className="scanline" style={{ background: '#dce4e9', border: '1px solid rgba(26,38,53,0.15)', padding: '16px', height: '100%', minHeight: '300px' }}>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(26,38,53,0.5)', marginBottom: '12px' }}>// TASKS</div>
      <div style={{ fontSize: '11px', color: 'rgba(26,38,53,0.4)', marginBottom: '12px', letterSpacing: '1px' }}>
        {completed} / {tasks.length} complete
      </div>

      {loading ? (
        <div style={{ color: 'rgba(26,38,53,0.35)', fontSize: '12px', letterSpacing: '2px' }}>// LOADING...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
          {tasks.map(task => (
            <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0' }}>
              <div
                onClick={(e) => toggleTask(task, e)}
                style={{
                  width: '14px',
                  height: '14px',
                  border: task.completed ? '1px solid #1d4ed8' : '1px solid rgba(26,38,53,0.35)',
                  background: task.completed ? '#1d4ed8' : 'transparent',
                  cursor: 'pointer',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  color: '#fff',
                }}
              >
                {task.completed ? '✓' : ''}
              </div>
              <span style={{
                flex: 1,
                fontSize: '13px',
                color: task.completed ? 'rgba(26,38,53,0.3)' : '#1a2635',
                textDecoration: task.completed ? 'line-through' : 'none',
                letterSpacing: '0.5px',
              }}>
                {task.text}
              </span>
              <button
                onClick={() => deleteTask(task.id)}
                style={{ background: 'none', border: 'none', color: 'rgba(26,38,53,0.3)', fontSize: '14px', padding: '0 4px' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#b91c1c')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(26,38,53,0.3)')}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
        <input
          value={newText}
          onChange={e => setNewText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="add task..."
          style={{ flex: 1, padding: '6px 8px', fontSize: '12px', letterSpacing: '1px' }}
        />
        <button
          onClick={addTask}
          style={{
            background: 'rgba(29,78,216,0.12)',
            border: '1px solid rgba(26,38,53,0.2)',
            color: '#1a2635',
            padding: '6px 12px',
            fontSize: '11px',
            letterSpacing: '1px',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.5)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.2)')}
        >
          ADD
        </button>
      </div>
    </div>
  );
}
