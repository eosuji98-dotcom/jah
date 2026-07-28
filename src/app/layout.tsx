import type { Metadata } from 'next';
import './globals.css';
import Nav from '@/components/Nav';

export const metadata: Metadata = {
  title: 'JAH // DASHBOARD',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: '#C9D4DA', color: '#1a2635', fontFamily: '"Courier New", monospace', margin: 0 }}>
        <Nav />
        <main style={{ marginLeft: '200px', minHeight: '100vh', padding: '24px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
