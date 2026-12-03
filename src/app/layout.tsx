import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SpaceBackdrop } from '@/components/SpaceBackdrop';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'ATLAS — The Geography Challenge',
  description: 'Think beyond borders. Explore beyond knowledge. Pixel-art geography challenges: Borderlink, Country Detective, and The Geography Lab.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" data-anim="auto" data-fx="1">
      <body className="flex flex-col min-h-dvh antialiased">
        <AppProvider>
          <SpaceBackdrop />
          <Header />
          <main className="flex-1 relative z-10">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
