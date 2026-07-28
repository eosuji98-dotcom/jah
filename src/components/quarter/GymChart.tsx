'use client';

import { useState, useEffect } from 'react';
import { getWeekKey } from '@/lib/utils';

interface WeekCount { weekKey: string; count: number; }

export default function GymChart() {
  const [data, setData] = useState<WeekCount[]>([]);
  const [loading, setLoading] = useState(true);
  const currentWeek = getWeekKey(new Date());

  useEffect(() => {
    fetch('/api/gym?weeks=13')
      .then(r => r.json())
      .then(d => { setData(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: 'rgba(26,38,53,0.35)', fontSize: '12px', letterSpacing: '2px' }}>// LOADING...</div>;

  const max = 7;

  return (
    <div>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(26,38,53,0.5)', marginBottom: '12px' }}>// GYM CONSISTENCY — LAST 13 WEEKS</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '80px', borderBottom: '1px solid rgba(26,38,53,0.15)', paddingBottom: '4px' }}>
        {data.map(({ weekKey, count }) => {
          const isActive = weekKey === currentWeek;
          const height = count === 0 ? 2 : Math.round((count / max) * 70);
          return (
            <div key={weekKey} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <div style={{ fontSize: '9px', color: isActive ? '#1d4ed8' : 'rgba(26,38,53,0.35)', letterSpacing: '0.5px' }}>{count}</div>
              <div
                style={{
                  width: '100%',
                  height: `${height}px`,
                  background: isActive ? '#1d4ed8' : count > 0 ? 'rgba(29,78,216,0.5)' : 'rgba(26,38,53,0.1)',
                  border: isActive ? '1px solid #1d4ed8' : '1px solid rgba(26,38,53,0.15)',
                  boxShadow: isActive ? '0 0 8px rgba(29,78,216,0.3)' : 'none',
                }}
              />
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
        {data.map(({ weekKey }) => {
          const isActive = weekKey === currentWeek;
          const short = weekKey.split('-W')[1];
          return (
            <div key={weekKey} style={{ flex: 1, textAlign: 'center', fontSize: '8px', color: isActive ? '#1d4ed8' : 'rgba(26,38,53,0.3)', letterSpacing: '0.5px' }}>
              W{short}
            </div>
          );
        })}
      </div>
    </div>
  );
}
