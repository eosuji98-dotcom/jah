'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/week', label: 'WEEK' },
  { href: '/habits', label: 'HABITS' },
  { href: '/quarter', label: 'QUARTER' },
  { href: '/year', label: 'YEAR' },
  { href: '/bucket', label: 'BUCKET LIST' },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '200px',
      height: '100vh',
      background: 'rgb(4,2,0)',
      borderRight: '1px solid rgba(255,152,32,0.2)',
      padding: '24px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      zIndex: 100,
    }}>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '20px', letterSpacing: '4px', color: '#ffb830', fontWeight: 'bold' }}>JAH</div>
        <div style={{ fontSize: '10px', color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// DASHBOARD</div>
      </div>

      <a
        href="http://127.0.0.1:8777"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontSize: '11px',
          color: 'rgba(255,184,48,0.4)',
          textDecoration: 'none',
          letterSpacing: '2px',
          marginBottom: '16px',
          display: 'block',
        }}
      >
        ← ORB
      </a>

      <div style={{ borderTop: '1px solid rgba(255,152,32,0.15)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {links.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              style={{
                color: active ? '#ffcc44' : 'rgba(255,184,48,0.5)',
                textDecoration: 'none',
                fontSize: '12px',
                letterSpacing: '2px',
                padding: '8px 4px',
                display: 'block',
                transition: 'color 0.15s',
                borderLeft: active ? '2px solid #ffcc44' : '2px solid transparent',
                paddingLeft: '8px',
              }}
              onMouseEnter={(e) => {
                if (!active) (e.target as HTMLElement).style.color = '#ffb830';
              }}
              onMouseLeave={(e) => {
                if (!active) (e.target as HTMLElement).style.color = 'rgba(255,184,48,0.5)';
              }}
            >
              {active ? '> ' : ''}{label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
