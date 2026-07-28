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
          style={{ background: 'transparent', border: '1px solid rgba(255,152,32,0.25)', color: 'rgba(255,184,48,0.6)', padding: '6px 12px', fontSize: '11px', letterSpacing: '2px' }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.6)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,152,32,0.25)')}
        >
          ← PREV
        </button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{ fontSize: '20px', color: '#ffb830', letterSpacing: '6px' }}>{year}</span>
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
      <YearView year={year} />
    </div>
  );
}

export default function YearPage() {
  return (
    <Suspense fallback={<div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>}>
      <YearPageInner />
    </Suspense>
  );
}
