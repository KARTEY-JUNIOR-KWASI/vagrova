import type { Metadata, Viewport } from 'next';
import './globals.css';
import PwaManager from '@/components/PwaManager';
import CookieConsentBanner from '@/components/CookieConsentBanner';
import DeveloperLockGate from '@/components/DeveloperLockGate';

export const metadata: Metadata = {
  title: 'Vagrova — Heavy Haulage & Machinery Booking',
  description: 'Book tippers, flatbeds, lowbeds, container carriers, tankers, and crane trucks across Ghana.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Vagrova',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png?v=xmas2026-2', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png?v=xmas2026-2', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png?v=xmas2026-2', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#0D6D78',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <DeveloperLockGate>
          <PwaManager />
          <CookieConsentBanner />
          {children}
        </DeveloperLockGate>
      </body>
    </html>
  );
}
