import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nexoraads.online';
const LAUNCHED = process.env.NEXT_PUBLIC_LAUNCHED === '1';

export default function robots(): MetadataRoute.Robots {
  return LAUNCHED
    ? { rules: [{ userAgent: '*', allow: '/', disallow: '/api/' }], sitemap: `${SITE_URL}/sitemap.xml` }
    : { rules: [{ userAgent: '*', disallow: '/' }] };
}
