import type { Metadata } from 'next';
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from 'next/font/google';

import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
// Plus Jakarta Sans has no taka sign (৳), so the browser takes that one character from here.
const bengali = Noto_Sans_Bengali({ subsets: ['bengali'], weight: ['500', '700', '800'], variable: '--font-bengali', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'BairHo Admin', template: '%s · BairHo Admin' },
  description: 'BairHo staff dashboard (preview with sample data).',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${bengali.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
