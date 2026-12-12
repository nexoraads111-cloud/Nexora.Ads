import Script from 'next/script';
import { siteGraph, ld } from '@/components/jsonld';

const GA_MEASUREMENT_ID = 'G-LGPZQYFVFR';
const GTM_CONTAINER_ID = 'GTM-M7V7JBTL';

export const metadata = {
  metadataBase: new URL('https://sajtor.com'),
  title: {
    default: 'Sajtor — Professional Website Design & Development',
    template: '%s | Sajtor',
  },
  description:
    'Sajtor creates modern, responsive websites for businesses across Europe. Professional web design, affordable pricing and custom solutions.',
  keywords: [
    'веб-студія',
    'створення сайтів',
    'landing page',
    'сайт для бізнесу',
    'Sajtor',
    'website development',
  ],
  authors: [{ name: 'Sajtor', url: 'https://sajtor.com' }],
  robots: { index: true, follow: true },
  alternates: {
    canonical: 'https://sajtor.com/',
    languages: {
      uk: 'https://sajtor.com/',
      en: 'https://sajtor.com/',
      sk: 'https://sajtor.com/',
      'x-default': 'https://sajtor.com/',
    },
  },
  openGraph: {
    title: 'Sajtor — Professional Website Design & Development',
    description:
      'Sajtor creates modern, responsive websites for businesses across Europe. Professional web design, affordable pricing and custom solutions.',
    url: 'https://sajtor.com/',
    siteName: 'Sajtor',
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: 'https://sajtor.com/Public/Image/og-sajtor.png', width: 1200, height: 630, alt: 'Sajtor' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sajtor — Professional Website Design & Development',
    description:
      'Sajtor creates modern, responsive websites for businesses across Europe. Professional web design, affordable pricing and custom solutions.',
    images: ['https://sajtor.com/Public/Image/og-sajtor.png'],
  },
  verification: { other: { 'google-site-verification': 'google56c6b547d4fd3ea7' } },
};

export default function RootLayout({ children }) {
  return (
    <html lang="uk">
      <head>
        <link href="/Public/Image/apple-touch-icon-57x57.png" rel="icon" type="image/png" />
        <link href="/Public/Image/apple-touch-icon-57x57.png" rel="apple-touch-icon" sizes="57x57" />
        <link href="/Public/Image/apple-touch-icon-180x180.png" rel="apple-touch-icon" sizes="180x180" />
        <meta name="google-site-verification" content="google56c6b547d4fd3ea7" />
        <meta name="theme-color" content="#07060c" />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PLRX5997"></script>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');`,
          }}
        />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="" href="https://fonts.gstatic.com" rel="preconnect" />
        <link rel="dns-prefetch" href="https://script.google.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          rel="stylesheet"
          media="print"
          id="nx-fa-css"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: "document.getElementById('nx-fa-css').media='all';",
          }}
        />
        <link href="/css/premium.css" rel="stylesheet" />
        <link href="/css/sajtor-v2.css" rel="stylesheet" />
        <link href="/css/sajtor-mobile.css" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(siteGraph) }} />
      </head>
      <body className="nx-premium nx-studio">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="gtm"
          />
        </noscript>
        {children}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-gtag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </body>
    </html>
  );
}
