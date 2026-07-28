import type { Metadata } from 'next';
import './globals.css';
import Nav from '@/components/Nav';
import { initDb } from '@/lib/init';

export const metadata: Metadata = {
  title: 'JAH // DASHBOARD',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  try { await initDb(); } catch {}
  return (
    <html lang="en">
      <body style={{ background: '#000', color: '#ffb830', fontFamily: '"Courier New", monospace', margin: 0 }}>
        <Nav />
        <main style={{ marginLeft: '200px', minHeight: '100vh', padding: '24px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
