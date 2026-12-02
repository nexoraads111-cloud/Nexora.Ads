import type { Metadata, Viewport } from 'next';
import { Inter_Tight, JetBrains_Mono, Playfair_Display } from 'next/font/google';
import { BRAND, CONTACT } from '@/lib/content';
import './globals.css';

const sans = Inter_Tight({ subsets: ['latin', 'cyrillic'], variable: '--font-sans', display: 'swap' });
const serif = Playfair_Display({ subsets: ['latin', 'cyrillic'], style: ['italic', 'normal'], variable: '--font-serif', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin', 'cyrillic'], variable: '--font-mono', display: 'swap' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sajtor.com';
// Пока сайт не запущен на боевом домене, не даём поисковикам его индексировать.
const LAUNCHED = process.env.NEXT_PUBLIC_LAUNCHED === '1';

const TITLE = `${BRAND.full} — веб-студія | сайти для бізнесу`;
const DESCRIPTION = 'Сучасний дизайн, швидке завантаження та продумана структура. Landing Page від €150, сайт компанії від €300, інтернет-магазин від €600, редизайн від €100.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: BRAND.full,
  alternates: { canonical: '/' },
  robots: LAUNCHED ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: 'website', siteName: BRAND.full, title: TITLE, description: DESCRIPTION, locale: 'uk_UA' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: '#050409',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: BRAND.full,
  url: SITE_URL,
  email: CONTACT.email,
  telephone: '+380995228560',
  description: DESCRIPTION,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        {children}
        <noscript>
          <style>{`.loader{display:none!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
