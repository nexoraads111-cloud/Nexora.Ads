'use client';

import { useEffect, useRef, useState } from 'react';
import { TELEGRAM_URL } from '@/components/jsonld';

/**
 * Дополнительные разделы сайта Sajtor: технологии, цифры из реальных данных, «что входит»,
 * процесс, призыв к заявке, FAQ-аккордеон, большой подвал, полоса прокрутки.
 * Все цифры считаются из данных сайта (услуги, портфолио) — ничего не выдумано.
 */

export const extra = {
  uk: {
    techLabel: 'Технології',
    techExtra: [
      ['fa-solid fa-mobile-screen', 'Адаптив'],
      ['fa-solid fa-bolt', 'Швидкість'],
      ['fa-solid fa-palette', 'UI/UX'],
    ],
    stats: {
      projects: ['проєкт', 'проєкти', 'проєктів', 'у портфоліо'],
      formats: ['формат', 'формати', 'форматів', 'сайтів'],
      langs: ['мова', 'мови', 'мов', 'сайту'],
      from: 'стартова ціна',
    },
    inclKicker: 'Що входить',
    inclTitle: 'Усе потрібне — в кожному сайті',
    inclLead: 'Основа, на якій тримається кожен наш сайт.',
    incl: [
      { icon: 'fa-mobile-screen', title: 'Адаптивна верстка', text: 'Телефон, планшет і комп’ютер.' },
      { icon: 'fa-bolt', title: 'Швидке завантаження', text: 'Оптимізовані зображення й легка структура.' },
      { icon: 'fa-envelope-open-text', title: 'Форма заявок', text: 'Заявки приходять вам на пошту або в месенджер.' },
      { icon: 'fa-magnifying-glass-chart', title: 'Базове SEO', text: 'Основа для видимості сайту в пошуку.' },
      { icon: 'fa-hand-pointer', title: 'Зручність на телефоні', text: 'Сайт легко користуватися однією рукою.' },
      { icon: 'fa-screwdriver-wrench', title: 'Підтримка', text: 'Технічна підтримка й обслуговування сайтів.' },
    ],
    chipA: 'Адаптив',
    chipB: 'UA · EN · SK',
    procKicker: 'Процес',
    procTitle: 'Простий і зрозумілий процес',
    procLead: 'Чотири кроки від ідеї до запуску.',
    steps: [
      { title: 'Обговорення', text: 'Уточнюємо цілі, аудиторію та задачі бізнесу.' },
      { title: 'Дизайн', text: 'Робимо структуру, візуал і мобільну версію.' },
      { title: 'Розробка', text: 'Верстка, форми, швидкість і тестування.' },
      { title: 'Запуск', text: 'Підключаємо домен і супроводжуємо після релізу.' },
    ],
    ctaTitle: 'Готові почати свій сайт?',
    faqMore: [
      ['Що потрібно від мене для старту?', 'Коротко про бізнес, приклади сайтів, які подобаються, логотип і тексти. Якщо текстів немає — допоможемо їх сформулювати.'],
      ['Чи буде сайт зручним на телефоні?', 'Так. Усі сайти адаптивні: телефон, планшет і комп’ютер.'],
      ['Чи працюєте з клієнтами з ЄС?', 'Так. Працюємо онлайн по всій Європі: Словаччина, Україна та інші країни.'],
    ],
    footNav: 'Навігація',
    navIncluded: 'Що входить',
    navProcess: 'Процес',
    toTop: 'Нагору',
  },

  en: {
    techLabel: 'Technologies',
    techExtra: [
      ['fa-solid fa-mobile-screen', 'Responsive'],
      ['fa-solid fa-bolt', 'Speed'],
      ['fa-solid fa-palette', 'UI/UX'],
    ],
    stats: {
      projects: ['project', 'projects', 'projects', 'in the portfolio'],
      formats: ['website format', 'website formats', 'website formats', ''],
      langs: ['site language', 'site languages', 'site languages', ''],
      from: 'starting price',
    },
    inclKicker: 'What’s included',
    inclTitle: 'Everything you need in every website',
    inclLead: 'The foundation every one of our websites stands on.',
    incl: [
      { icon: 'fa-mobile-screen', title: 'Responsive layout', text: 'Phone, tablet and desktop.' },
      { icon: 'fa-bolt', title: 'Fast loading', text: 'Optimized images and a light structure.' },
      { icon: 'fa-envelope-open-text', title: 'Lead form', text: 'Requests reach you by email or messenger.' },
      { icon: 'fa-magnifying-glass-chart', title: 'Basic SEO', text: 'A foundation for search visibility.' },
      { icon: 'fa-hand-pointer', title: 'Easy on a phone', text: 'The site is simple to use with one hand.' },
      { icon: 'fa-screwdriver-wrench', title: 'Support', text: 'Technical support and website maintenance.' },
    ],
    chipA: 'Responsive',
    chipB: 'UA · EN · SK',
    procKicker: 'Process',
    procTitle: 'A simple, clear process',
    procLead: 'Four steps from idea to launch.',
    steps: [
      { title: 'Discussion', text: 'We clarify goals, audience and business tasks.' },
      { title: 'Design', text: 'We shape the structure, visuals and mobile version.' },
      { title: 'Development', text: 'Layout, forms, speed and testing.' },
      { title: 'Launch', text: 'We connect the domain and support you after release.' },
    ],
    ctaTitle: 'Ready to start your website?',
    faqMore: [
      ['What do you need from me to start?', 'A short note about your business, examples of sites you like, a logo and texts. If you have no texts, we will help you write them.'],
      ['Will the website be easy to use on a phone?', 'Yes. All websites are responsive: phone, tablet and desktop.'],
      ['Do you work with clients from the EU?', 'Yes. We work online across Europe: Slovakia, Ukraine and other countries.'],
    ],
    footNav: 'Navigation',
    navIncluded: 'What’s included',
    navProcess: 'Process',
    toTop: 'Back to top',
  },

  sk: {
    techLabel: 'Technológie',
    techExtra: [
      ['fa-solid fa-mobile-screen', 'Responzívnosť'],
      ['fa-solid fa-bolt', 'Rýchlosť'],
      ['fa-solid fa-palette', 'UI/UX'],
    ],
    stats: {
      projects: ['projekt', 'projekty', 'projektov', 'v portfóliu'],
      formats: ['formát', 'formáty', 'formátov', 'webov'],
      langs: ['jazyk', 'jazyky', 'jazykov', 'webu'],
      from: 'štartovacia cena',
    },
    inclKicker: 'Čo je v cene',
    inclTitle: 'Všetko potrebné — v každom webe',
    inclLead: 'Základ, na ktorom stojí každý náš web.',
    incl: [
      { icon: 'fa-mobile-screen', title: 'Responzívna štruktúra', text: 'Telefón, tablet aj počítač.' },
      { icon: 'fa-bolt', title: 'Rýchle načítanie', text: 'Optimalizované obrázky a ľahká štruktúra.' },
      { icon: 'fa-envelope-open-text', title: 'Formulár na dopyty', text: 'Dopyty chodia vám na e-mail alebo do messengeru.' },
      { icon: 'fa-magnifying-glass-chart', title: 'Základné SEO', text: 'Základ pre viditeľnosť webu vo vyhľadávaní.' },
      { icon: 'fa-hand-pointer', title: 'Pohodlie na telefóne', text: 'Web sa dá ľahko ovládať jednou rukou.' },
      { icon: 'fa-screwdriver-wrench', title: 'Podpora', text: 'Technická podpora a údržba webov.' },
    ],
    chipA: 'Responzívnosť',
    chipB: 'UA · EN · SK',
    procKicker: 'Postup',
    procTitle: 'Jednoduchý a zrozumiteľný postup',
    procLead: 'Štyri kroky od nápadu po spustenie.',
    steps: [
      { title: 'Rozhovor', text: 'Upresníme ciele, publikum a úlohy biznisu.' },
      { title: 'Dizajn', text: 'Pripravíme štruktúru, vizuál a mobilnú verziu.' },
      { title: 'Vývoj', text: 'Kódovanie, formuláre, rýchlosť a testovanie.' },
      { title: 'Spustenie', text: 'Pripojíme doménu a podporujeme aj po spustení.' },
    ],
    ctaTitle: 'Ste pripravení začať svoj web?',
    faqMore: [
      ['Čo potrebujete ode mňa na začiatok?', 'Stručne o biznise, príklady webov, ktoré sa vám páčia, logo a texty. Ak texty nemáte — pomôžeme ich sformulovať.'],
      ['Bude web pohodlný na telefóne?', 'Áno. Všetky weby sú responzívne: telefón, tablet aj počítač.'],
      ['Pracujete s klientmi z EÚ?', 'Áno. Pracujeme online po celej Európe: Slovensko, Ukrajina a ďalšie krajiny.'],
    ],
    footNav: 'Navigácia',
    navIncluded: 'Čo je v cene',
    navProcess: 'Postup',
    toTop: 'Hore',
  },
};

const TECH = [
  ['fa-brands fa-html5', 'HTML5'],
  ['fa-brands fa-css3-alt', 'CSS3'],
  ['fa-brands fa-js', 'JavaScript'],
  ['fa-brands fa-react', 'React'],
  ['fa-solid fa-n', 'Next.js'],
  ['fa-brands fa-wordpress', 'WordPress'],
  ['fa-brands fa-figma', 'Figma'],
  ['fa-solid fa-magnifying-glass-chart', 'SEO'],
];

const host = (href) => String(href || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** Тонкая полоса прогресса прокрутки вверху страницы. */
export function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="sj-progress" aria-hidden>
      <i ref={bar} />
    </div>
  );
}

/** Бегущая лента технологий (лента повторяется дважды для бесшовной анимации). */
export function TechStrip({ ex }) {
  const items = [...TECH, ...ex.techExtra];
  const loop = [...items, ...items];
  return (
    <section className="sj-tech" aria-label={ex.techLabel}>
      <div className="sj-tech-track">
        {loop.map(([icon, label], k) => (
          <span className="sj-tech-item" key={`${label}-${k}`} aria-hidden={k >= items.length ? true : undefined}>
            <i className={icon} />
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}

function Count({ to, prefix = '' }) {
  const [value, setValue] = useState(to);
  const ref = useRef(null);
  useEffect(() => {
    setValue(to);
    const el = ref.current;
    if (!el || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0] || !entries[0].isIntersecting) return;
        io.disconnect();
        const start = window.performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / 1100);
          setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = window.requestAnimationFrame(tick);
        };
        raf = window.requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [to]);
  return <b ref={ref}>{`${prefix}${value}`}</b>;
}

/** Склонение по числу: [одна, несколько, много, хвост]; для английского — единственное и множественное. */
export function plural(n, forms, lang) {
  const [one, few, many, tail] = forms;
  let word = many;
  if (lang === 'en') {
    word = n === 1 ? one : few;
  } else if (lang === 'sk') {
    word = n === 1 ? one : n >= 2 && n <= 4 ? few : many;
  } else {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) word = one;
    else if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) word = few;
  }
  return tail ? `${word} ${tail}` : word;
}

/** Цифры считаются из данных сайта: число работ, форматов, языков и минимальная цена. */
export function StatsRow({ t, ex, lang }) {
  const prices = (t.services || [])
    .map((s) => {
      const m = String(s.price || '').match(/(\d+(?:[.,]\d+)?)/);
      return m ? Math.round(parseFloat(m[1].replace(',', '.'))) : 0;
    })
    .filter((n) => n > 0);
  const stats = [
    { n: (t.projects || []).length, forms: ex.stats.projects },
    { n: (t.services || []).length, forms: ex.stats.formats },
    { n: 3, forms: ex.stats.langs },
    prices.length ? { n: Math.min(...prices), prefix: '€', label: ex.stats.from } : null,
  ]
    .filter((s) => s && s.n > 0)
    .map((s) => ({ ...s, label: s.label || plural(s.n, s.forms, lang) }));
  return (
    <section className="st-section sj-stats-wrap" aria-label="Sajtor">
      <div className="sj-stats">
        {stats.map((s) => (
          <div className="sj-stat reveal" key={s.label}>
            <Count to={s.n} prefix={s.prefix || ''} />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** «Что входит»: чек-лист и крупный скриншот реальной работы. */
export function IncludedSection({ t, ex, shot, openOrder }) {
  return (
    <section className="st-section" id="included">
      <div className="sj-split">
        <div className="sj-split-text">
          <div className="sec-head reveal">
            <span className="kicker">{ex.inclKicker}</span>
            <h2>{ex.inclTitle}</h2>
            <p>{ex.inclLead}</p>
          </div>
          <ul className="sj-checks">
            {ex.incl.map((it) => (
              <li key={it.title} className="reveal">
                <span className="sj-check-ico">
                  <i className={`fa-solid ${it.icon}`} />
                </span>
                <div>
                  <b>{it.title}</b>
                  <span>{it.text}</span>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary" onClick={() => openOrder()}>
            {t.orderSite}
          </button>
        </div>
        {shot ? (
          <div className="sj-split-visual reveal" aria-hidden>
            <div className="sj-browser">
              <div className="sj-browser-bar">
                <i />
                <i />
                <i />
                <em>{host(shot.href)}</em>
              </div>
              <img src={shot.img} alt="" loading="lazy" />
            </div>
            <span className="sj-chip sj-chip-a">
              <i className="fa-solid fa-mobile-screen" /> {ex.chipA}
            </span>
            <span className="sj-chip sj-chip-b">
              <i className="fa-solid fa-language" /> {ex.chipB}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function ProcessSection({ ex }) {
  return (
    <section className="st-section" id="process">
      <div className="sec-head reveal">
        <span className="kicker">{ex.procKicker}</span>
        <h2>{ex.procTitle}</h2>
        <p>{ex.procLead}</p>
      </div>
      <ol className="sj-steps">
        {ex.steps.map((s, i) => (
          <li key={s.title} className="sj-step reveal">
            <span className="sj-step-num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CtaBanner({ t, ex, openOrder }) {
  return (
    <section className="st-section" aria-label={ex.ctaTitle}>
      <div className="sj-cta reveal">
        <div>
          <h2>{ex.ctaTitle}</h2>
          <p>{t.formLead}</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => openOrder()}>
          {t.orderSite}
        </button>
      </div>
    </section>
  );
}

/**
 * FAQ: аккордеон с большими зонами нажатия, плавным раскрытием и одним открытым вопросом.
 * Слева на широком экране — заголовок и кнопка «Задать вопрос», справа — список.
 */
export function FaqAccordion({ items, kicker, title, ctaTitle, ctaText, ctaBtn, onAsk }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="fq">
      <div className="fq-side reveal">
        <span className="kicker">{kicker}</span>
        <h2>{title}</h2>
      </div>
      <div className="fq-list">
        {items.map(([q, a], i) => {
          const isOpen = open === i;
          return (
            <article key={q} className={`fq-item ${isOpen ? 'open' : ''}`}>
              <h3>
                <button
                  type="button"
                  id={`fq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`fq-a-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span className="fq-n" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="fq-qt">{q}</span>
                  <span className="fq-ico" aria-hidden>
                    <i className="fa-solid fa-plus" />
                  </span>
                </button>
              </h3>
              <div id={`fq-a-${i}`} role="region" aria-labelledby={`fq-q-${i}`} className="fq-a">
                <div>
                  <p>{a}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="fq-ask">
        <b>{ctaTitle}</b>
        <span>{ctaText}</span>
        <button type="button" className="btn-primary" onClick={onAsk}>
          {ctaBtn}
        </button>
      </div>
    </div>
  );
}

export function SiteFooter({ t, ex }) {
  const year = new Date().getFullYear();
  return (
    <footer className="st-footer sj-footer">
      <div className="sj-foot-grid">
        <div className="foot-brand">
          <a className="st-logo" href="#home">
            <span className="st-mark">S</span>
            <b>{t.brand}</b>
          </a>
          <p>{t.footerBlurb}</p>
          <span className="sj-foot-langs">UA · EN · SK</span>
        </div>
        <nav aria-label={ex.footNav}>
          <h4>{ex.footNav}</h4>
          <a href="#home">{t.nav.home}</a>
          <a href="#services">{t.nav.services}</a>
          <a href="#included">{ex.navIncluded}</a>
          <a href="#about">{t.nav.about}</a>
          <a href="#process">{ex.navProcess}</a>
          <a href="#portfolio">{t.nav.portfolio}</a>
          <a href="#reviews">{t.reviewsKicker}</a>
          <a href="#faq">{t.nav.faq}</a>
          <a href="#contact">{t.nav.contact}</a>
        </nav>
        <nav aria-label={t.servicesKicker}>
          <h4>{t.servicesKicker}</h4>
          {t.services.map((s) => (
            <a key={s.id} href="#services">
              {s.title}
            </a>
          ))}
        </nav>
        <div className="foot-contacts">
          <h4>{t.contactsTitle}</h4>
          <a href={`mailto:${t.email}`}>{t.email}</a>
          <a href="tel:+380995228560">{t.phone}</a>
          <a href="tel:+421950761194">{t.phone2}</a>
          <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <a href="/about/">{t.nav.about}</a>
          <a href="/contact/">{t.nav.contact}</a>
          <a href="/privacy/">{t.privacy}</a>
        </div>
      </div>
      <div className="sj-foot-bottom">
        <p className="copy">
          © {year} {t.brand}. {t.footerCopy}
        </p>
        <button type="button" className="sj-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          {ex.toTop} ↑
        </button>
      </div>
    </footer>
  );
}
