'use client';

import { useState, useEffect, useCallback } from 'react';

interface Props { weekKey: string; }

export default function Reflections({ weekKey }: Props) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/reflections?week=${weekKey}`)
      .then(r => r.json())
      .then(data => { setContent(data.content || ''); setLoading(false); })
      .catch(() => setLoading(false));
  }, [weekKey]);

  const save = useCallback(async () => {
    await fetch('/api/reflections', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weekKey, content }),
    });
  }, [weekKey, content]);

  return (
    <div className="scanline" style={{ background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '16px' }}>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '12px' }}>// REFLECTIONS</div>
      {loading ? (
        <div style={{ color: 'rgba(255,184,48,0.4)', fontSize: '12px', letterSpacing: '2px' }}>// LOADING...</div>
      ) : (
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          onBlur={save}
          placeholder="What happened this week? What did you learn?"
          style={{ width: '100%', minHeight: '120px', padding: '10px', fontSize: '13px', resize: 'vertical', lineHeight: '1.6' }}
        />
      )}
    </div>
  );
}
