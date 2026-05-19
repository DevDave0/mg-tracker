import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import BottomNav from '@/components/BottomNav';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MG Track',
  description: 'Daily health tracker for Myasthenia Gravis',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen`} style={{ background: '#f5f4f2' }}>
        <main className="max-w-lg mx-auto px-4 pt-8 pb-28">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
