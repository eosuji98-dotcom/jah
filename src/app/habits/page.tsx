'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { getWeekKey, addWeeks, formatWeekRange, getMondayFromWeekKey } from '@/lib/utils';
import HabitTracker from '@/components/habits/HabitTracker';
import ManageHabitsModal from '@/components/habits/ManageHabitsModal';

function HabitsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const weekKey = searchParams.get('w') || getWeekKey(new Date());
  const [showManage, setShowManage] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  function nav(n: number) {
    router.push(`/habits?w=${addWeeks(weekKey, n)}`);
  }

  const monday = getMondayFromWeekKey(weekKey);
  const weekRange = formatWeekRange(weekKey);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => nav(-1)}
          style={{ background: 'transparent', border: '1px solid rgba(26,38,53,0.2)', color: 'rgba(26,38,53,0.55)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
        >
          ← PREV
        </button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{ fontSize: '14px', color: '#1a2635', letterSpacing: '2px' }}>{weekRange}, {monday.getFullYear()}</span>
          <span style={{ marginLeft: '12px', fontSize: '11px', color: 'rgba(26,38,53,0.4)', letterSpacing: '1px' }}>{weekKey}</span>
        </div>
        <button
          onClick={() => nav(1)}
          style={{ background: 'transparent', border: '1px solid rgba(26,38,53,0.2)', color: 'rgba(26,38,53,0.55)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
        >
          NEXT →
        </button>
      </div>

      <HabitTracker weekKey={weekKey} key={refreshKey} />

      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <button
          onClick={() => setShowManage(true)}
          style={{ background: 'rgba(29,78,216,0.08)', border: '1px solid rgba(26,38,53,0.2)', color: '#1a2635', padding: '10px 24px', fontSize: '11px', letterSpacing: '3px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.45)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.2)')}
        >
          // MANAGE HABITS
        </button>
      </div>

      {showManage && (
        <ManageHabitsModal
          onClose={() => setShowManage(false)}
          onSaved={() => setRefreshKey(k => k + 1)}
        />
      )}
    </div>
  );
}

export default function HabitsPage() {
  return (
    <Suspense fallback={<div style={{ color: 'rgba(26,38,53,0.35)', letterSpacing: '2px' }}>// LOADING...</div>}>
      <HabitsPageInner />
    </Suspense>
  );
}
