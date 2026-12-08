'use client';

import { useEffect, useState } from 'react';

/**
 * Данные из приложения Nexora Control (app.nexoraads.online): услуги с ценами и работы для портфолио.
 * Если приложение недоступно или пусто, сайт показывает прежние данные из i18n.js — ничего не ломается.
 */
export const APP_SITE_URL = 'https://app.nexoraads.online/api/public/site';
const CACHE_KEY = 'nexora_app_site_v1';

const MATCHERS = [
  ['Landing Page', /лендинг|landing/i],
  ['Business Website', /бізнес|бизнес|business|корпоратив/i],
  ['Online Store', /магазин|store|shop|e-?commerce/i],
  ['Redesign', /редизайн|redesign/i],
];

const WORDS = {
  uk: { from: 'від ', order: 'Замовити', orderFor: 'Замовити за ', custom: 'Договірна' },
  en: { from: 'from ', order: 'Order', orderFor: 'Order for ', custom: 'Custom quote' },
  sk: { from: 'od ', order: 'Objednať', orderFor: 'Objednať za ', custom: 'Podľa dohody' },
};

/** В студии нет рекламных услуг: такая позиция из приложения на сайт не попадает. */
const ADS = /реклам|advert|\bads\b|таргет|\bppc\b|контекстн/i;
const isAds = (o) => ADS.test(`${o?.name ?? o?.title ?? ''} ${o?.description ?? ''}`);

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const httpUrl = (v) => (typeof v === 'string' && /^https?:\/\//i.test(v.trim()) ? v.trim() : '');

/** Приводит ответ API к безопасному виду; всё лишнее отбрасывает. */
export function sanitizeAppSite(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const services = (Array.isArray(raw.services) ? raw.services : [])
    .map((s) => ({
      name: str(s?.name, 80),
      description: str(s?.description, 300),
      price: Number(s?.price),
      priceFrom: s?.priceFrom !== false,
    }))
    .filter((s) => s.name && Number.isFinite(s.price) && s.price >= 0 && !isAds(s));
  const portfolio = (Array.isArray(raw.portfolio) ? raw.portfolio : [])
    .map((p) => ({
      title: str(p?.title, 80),
      description: str(p?.description, 300),
      url: httpUrl(p?.url),
      imageUrl: httpUrl(p?.imageUrl),
    }))
    .filter((p) => p.title && !isAds(p));
  return { services, portfolio };
}

export function useAppSite() {
  const [data, setData] = useState(null);
  useEffect(() => {
    try {
      const cached = sanitizeAppSite(JSON.parse(window.localStorage.getItem(CACHE_KEY) || 'null'));
      if (cached) setData(cached);
    } catch {
      /* ignore */
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 6000);
    fetch(APP_SITE_URL, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const clean = sanitizeAppSite(json);
        if (!clean) return;
        setData(clean);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(clean));
        } catch {
          /* ignore */
        }
      })
      .catch(() => {
        /* приложение недоступно — остаются старые данные */
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, []);
  return data;
}

function money(n) {
  return `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
}

function priceTexts(lang, s) {
  const w = WORDS[lang] || WORDS.uk;
  if (!(s.price > 0)) return { price: w.custom, cta: w.order };
  return {
    price: `${s.priceFrom ? w.from : ''}${money(s.price)}`,
    cta: `${w.orderFor}${money(s.price)}`,
  };
}

function mergeServices(base, appServices, lang) {
  const used = new Set();
  const cards = appServices.map((s) => {
    const hit = MATCHERS.find(([id, re]) => !used.has(id) && re.test(s.name));
    const texts = priceTexts(lang, s);
    if (hit) {
      used.add(hit[0]);
      const card = base.find((b) => b.id === hit[0]);
      if (card) return { ...card, ...texts };
    }
    return {
      id: s.name,
      icon: 'fa-star',
      title: s.name,
      text: s.description,
      items: [],
      accent: false,
      ...texts,
    };
  });
  return cards.map((c, i) => ({ ...c, num: String(i + 1).padStart(2, '0') }));
}

function mergePortfolio(base, appItems) {
  const key = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/gi, '');
  const oldByKey = new Map(base.map((b) => [key(b.name), b]));
  const fresh = appItems.map((p) => {
    const old = oldByKey.get(key(p.title)); // та же работа уже была на сайте — недостающее берём из неё
    return {
      name: p.title,
      tag: old?.tag || '',
      text: p.description || old?.text || '',
      href: p.url || old?.href || '',
      img: p.imageUrl || old?.img || '',
    };
  });
  // Работы из приложения идут первыми; прежние остаются, если их не заменили работой с тем же названием.
  const taken = new Set(fresh.map((p) => key(p.name)));
  return [...fresh, ...base.filter((b) => !taken.has(key(b.name)))];
}

/** Возвращает словарь языка, в котором цены/услуги/работы заменены данными из приложения (если они есть). */
export function applyAppData(t, app, lang) {
  if (!app) return t;
  const next = { ...t };
  if (app.services.length) {
    next.services = mergeServices(t.services, app.services, lang);
    const known = new Set(t.services.map((s) => s.id));
    const extra = next.services.map((s) => s.id).filter((id) => !known.has(id));
    if (extra.length) next.types = [...t.types.slice(0, -1), ...extra, t.types[t.types.length - 1]];
  }
  if (app.portfolio.length) next.projects = mergePortfolio(t.projects, app.portfolio);
  return next;
}
