'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import { getQuarterKey } from '@/lib/utils';
import QuarterView from '@/components/quarter/QuarterView';

function addQuarters(qKey: string, n: number): string {
  const [year, qNum] = qKey.split('-Q').map(Number);
  let newQ = qNum + n;
  let newYear = year;
  while (newQ > 4) { newQ -= 4; newYear++; }
  while (newQ < 1) { newQ += 4; newYear--; }
  return `${newYear}-Q${newQ}`;
}

function QuarterPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const quarterKey = searchParams.get('q') || getQuarterKey(new Date());

  function nav(n: number) {
    router.push(`/quarter?q=${addQuarters(quarterKey, n)}`);
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => nav(-1)}
          style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.6)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.25)')}
        >
          ← PREV
        </button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{ fontSize: '16px', color: '#ffb830', letterSpacing: '4px' }}>{quarterKey}</span>
        </div>
        <button
          onClick={() => nav(1)}
          style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.6)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.25)')}
        >
          NEXT →
        </button>
      </div>
      <QuarterView quarterKey={quarterKey} />
    </div>
  );
}

export default function QuarterPage() {
  return (
    <Suspense fallback={<div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>}>
      <QuarterPageInner />
    </Suspense>
  );
}
