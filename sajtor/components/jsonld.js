// Структурированные данные (schema.org JSON-LD). Серверный модуль, без 'use client'.
// Тексты услуг и FAQ берутся из i18n.js (те же, что видит посетитель), чтобы не расходились.
import { dict } from './i18n';

export const SITE = 'https://sajtor.com';
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;

// Реальные профили. Добавляйте сюда новые ссылки (Telegram-канал, LinkedIn и т.д.), когда они появятся.
export const TELEGRAM_URL = 'https://t.me/sajtorweb';
export const SAME_AS = ['https://instagram.com/vladislav.ads', TELEGRAM_URL];

const LANGS = ['Ukrainian', 'English', 'Slovak'];

export const organizationNode = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': ORG_ID,
  name: 'Sajtor',
  alternateName: 'Sajtor web studio',
  description:
    'Sajtor — веб-студія: лендинги, бізнес-сайти та інтернет-магазини. Сучасний дизайн, швидке завантаження, продумана структура.',
  url: `${SITE}/`,
  logo: `${SITE}/Public/Image/apple-touch-icon-57x57.png`,
  image: `${SITE}/Public/Image/og-sajtor.png`,
  email: 'nexora.ads111@gmail.com',
  telephone: ['+380995228560', '+421950761194'],
  priceRange: '€100+',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Bratislava',
    addressCountry: 'SK',
  },
  areaServed: [
    { '@type': 'Country', name: 'Slovakia' },
    { '@type': 'Country', name: 'Ukraine' },
    { '@type': 'Continent', name: 'Europe' },
  ],
  knowsLanguage: ['uk', 'en', 'sk'],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'nexora.ads111@gmail.com',
      telephone: '+380995228560',
      availableLanguage: LANGS,
      url: `${SITE}/contact/`,
    },
  ],
  sameAs: SAME_AS,
};

export const websiteNode = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE}/`,
  name: 'Sajtor',
  publisher: { '@id': ORG_ID },
  inLanguage: ['uk', 'en', 'sk'],
};

/** Общий граф для всех страниц (layout). */
export const siteGraph = { '@context': 'https://schema.org', '@graph': [organizationNode, websiteNode] };

// Цена берётся из строки вида «від €150».
const priceOf = (s) => Number(String(s.price).replace(/[^\d]/g, ''));
const slugOf = (s) => String(s.id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const servicesList = () =>
  dict.uk.services.map((s) => ({ slug: slugOf(s), name: s.title, description: s.text, price: priceOf(s), features: s.items }));

/** Граф главной страницы: WebPage, 4 услуги + каталог предложений, FAQ. */
export function homeGraph() {
  const services = servicesList();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE}/#webpage`,
        url: `${SITE}/`,
        name: 'Sajtor — Professional Website Design & Development',
        description:
          'Sajtor creates modern, responsive websites for businesses across Europe. Professional web design, affordable pricing and custom solutions.',
        inLanguage: 'uk',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
      },
      {
        '@type': 'OfferCatalog',
        '@id': `${SITE}/#services`,
        name: dict.uk.servicesTitle,
        itemListElement: services.map((s) => ({ '@id': `${SITE}/#service-${s.slug}` })),
      },
      ...services.map((s) => ({
        '@type': 'Service',
        '@id': `${SITE}/#service-${s.slug}`,
        name: s.name,
        serviceType: s.name,
        description: s.description,
        provider: { '@id': ORG_ID },
        areaServed: ['Slovakia', 'Ukraine', 'Europe'],
        url: `${SITE}/#services`,
        offers: {
          '@type': 'Offer',
          url: `${SITE}/#contact`,
          price: s.price,
          priceCurrency: 'EUR',
          priceSpecification: { '@type': 'PriceSpecification', minPrice: s.price, priceCurrency: 'EUR' },
        },
      })),
      {
        '@type': 'FAQPage',
        '@id': `${SITE}/#faq`,
        inLanguage: 'uk',
        mainEntity: dict.uk.faqItems.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  };
}

/** Граф внутренней страницы (about / contact / privacy) с хлебными крошками. */
export function pageGraph({ path, type, name, description }) {
  const url = `${SITE}${path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: 'uk',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sajtor', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    ],
  };
}

/** Безопасная сериализация для <script type="application/ld+json">. */
export const ld = (graph) => JSON.stringify(graph).replace(/</g, '\\u003c');
