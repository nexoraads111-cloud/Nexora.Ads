import { SERVICE_IDS, type ServiceId } from './content';

/**
 * Данные сайта: услуги с ценами и работы для портфолио.
 * Источник правды — приложение Nexora Control (раздел «Сайт»). Если оно недоступно или пусто,
 * показываются встроенные данные: сайт никогда не остаётся пустым.
 */

export type ServiceData = {
  key: string;
  baseId: ServiceId | null;
  name: string | null; // null — берём перевод из словаря
  description: string | null;
  price: number;
  priceFrom: boolean;
};

export type ProjectData = {
  key: string;
  name: string;
  tag: string;
  href: string;
  img: string; // пусто — рисуем градиентную заглушку
  w: number;
  h: number;
  text: string | null; // null — берём перевод из словаря
};

export type SiteData = { services: ServiceData[]; projects: ProjectData[]; fromApp: boolean };

const APP_API = process.env.NEXORA_APP_API ?? 'https://app.nexoraads.online/api/public/site';
const OLD_SITE = 'https://nexoraads.online/Public/Image';

const DEFAULT_PRICES: Record<ServiceId, number> = { landing: 150, business: 300, store: 600, redesign: 100 };

const DEFAULT_SERVICES: ServiceData[] = SERVICE_IDS.map((id) => ({
  key: id,
  baseId: id,
  name: null,
  description: null,
  price: DEFAULT_PRICES[id],
  priceFrom: true,
}));

const DEFAULT_PROJECTS: ProjectData[] = [
  { key: 'stroolook', name: 'STROLOOK', tag: 'Business', href: 'https://stroplook.sk', img: `${OLD_SITE}/Stroplooksk.png`, w: 1850, h: 959, text: null },
  { key: 'ukstav', name: 'UKSTAV', tag: 'Business', href: 'https://ukstav.sk', img: `${OLD_SITE}/Ukstav.png`, w: 1858, h: 958, text: null },
  { key: 'dospreton', name: 'DOSPRETON', tag: 'Business', href: 'https://dospreton-stav.cz', img: `${OLD_SITE}/DospretonStav.jpg`, w: 1200, h: 750, text: null },
  { key: 'diurdstav', name: 'DIURDSTAV', tag: 'Business', href: 'https://www.diurdstav.sk', img: `${OLD_SITE}/DiurdStav.png`, w: 1536, h: 1024, text: null },
];

const MATCHERS: [ServiceId, RegExp][] = [
  ['landing', /лендинг|landing/i],
  ['business', /бізнес|бизнес|business|корпоратив/i],
  ['store', /магазин|store|shop|e-?commerce/i],
  ['redesign', /редизайн|redesign/i],
];

/** В студии нет рекламных услуг: если такая позиция придёт из приложения, на сайт она не попадает. */
const ADS = /реклам|advert|\bads\b|таргет|\bppc\b|контекстн/i;

const s = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const http = (v: unknown): string => (typeof v === 'string' && /^https?:\/\//i.test(v.trim()) ? v.trim() : '');
const norm = (v: string): string => v.toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/gi, '');

type RawApp = { services?: unknown; portfolio?: unknown };

function mergeServices(raw: unknown): ServiceData[] {
  const list = Array.isArray(raw) ? raw : [];
  const used = new Set<ServiceId>();
  const out: ServiceData[] = [];
  list.forEach((item: unknown, i: number) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const name = s(r.name, 80);
    const price = Number(r.price);
    if (!name || !Number.isFinite(price) || price < 0) return;
    if (ADS.test(`${name} ${s(r.description, 300)}`)) return;
    const hit = MATCHERS.find(([id, re]) => !used.has(id) && re.test(name));
    if (hit) used.add(hit[0]);
    out.push({
      key: `${hit ? hit[0] : 'x'}-${i}`,
      baseId: hit ? hit[0] : null,
      name: hit ? null : name,
      description: hit ? null : s(r.description, 300) || null,
      price,
      priceFrom: r.priceFrom !== false,
    });
  });
  return out;
}

function mergeProjects(raw: unknown): ProjectData[] {
  const list = Array.isArray(raw) ? raw : [];
  const fresh: ProjectData[] = [];
  list.forEach((item: unknown, i: number) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const name = s(r.title, 80);
    if (!name || ADS.test(`${name} ${s(r.description, 300)}`)) return;
    const old = DEFAULT_PROJECTS.find((p) => norm(p.name) === norm(name));
    fresh.push({
      key: `app-${i}`,
      name,
      tag: old?.tag ?? 'Website',
      href: http(r.url) || old?.href || '',
      img: http(r.imageUrl) || old?.img || '',
      w: old?.w ?? 1600,
      h: old?.h ?? 1000,
      text: s(r.description, 300) || null,
    });
  });
  const taken = new Set(fresh.map((p) => norm(p.name)));
  return [...fresh, ...DEFAULT_PROJECTS.filter((p) => !taken.has(norm(p.name)))];
}

export async function getSiteData(): Promise<SiteData> {
  try {
    const res = await fetch(APP_API, { next: { revalidate: 120 }, signal: AbortSignal.timeout(5000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const json = (await res.json()) as RawApp;
    const services = mergeServices(json.services);
    const projects = mergeProjects(json.portfolio);
    return {
      services: services.length ? services : DEFAULT_SERVICES,
      projects,
      fromApp: services.length > 0 || (Array.isArray(json.portfolio) && json.portfolio.length > 0),
    };
  } catch {
    return { services: DEFAULT_SERVICES, projects: DEFAULT_PROJECTS, fromApp: false };
  }
}
