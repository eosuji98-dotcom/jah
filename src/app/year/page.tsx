'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import YearView from '@/components/year/YearView';

function YearPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const year = parseInt(searchParams.get('y') || String(new Date().getFullYear()));

  function nav(n: number) {
    router.push(`/year?y=${year + n}`);
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => nav(-1)}
          style={{ background: 'transparent', border: '1px solid rgba(26,38,53,0.2)', color: 'rgba(26,38,53,0.55)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.45)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.2)')}
        >
          ← PREV
        </button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{ fontSize: '20px', color: '#1a2635', letterSpacing: '6px' }}>{year}</span>
        </div>
        <button
          onClick={() => nav(1)}
          style={{ background: 'transparent', border: '1px solid rgba(26,38,53,0.2)', color: 'rgba(26,38,53,0.55)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.45)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.2)')}
        >
          NEXT →
        </button>
      </div>
      <YearView year={year} />
    </div>
  );
}

export default function YearPage() {
  return (
    <Suspense fallback={<div style={{ color: 'rgba(26,38,53,0.35)', letterSpacing: '2px' }}>// LOADING...</div>}>
      <YearPageInner />
    </Suspense>
  );
}
