import type { Metadata, Viewport } from 'next';
import './globals.css';
import Nav from '@/components/Nav';
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration';

export const metadata: Metadata = {
  title: 'JAH // DASHBOARD',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Jah',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  themeColor: '#1a2635',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body style={{ background: '#C9D4DA', color: '#1a2635', fontFamily: '"Courier New", monospace', margin: 0 }}>
        <Nav />
        <main style={{ marginLeft: '200px', minHeight: '100vh', padding: '24px' }}>
          {children}
        </main>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
