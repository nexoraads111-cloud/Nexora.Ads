'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { LANGS, dict } from '@/components/i18n';
import { applyAppData, useAppSite } from '@/components/appData';
import NexoraChat from '@/components/NexoraChat';
import { extra, plural, ScrollProgress, ProcessSection, CtaBanner, FaqAccordion, SiteFooter } from '@/components/extra';
import { sales, OrderModal, IncludedGrid, MobileBar } from '@/components/sales';
import { ui } from '@/components/ui';
import LeadForm from '@/components/LeadForm';
import { TELEGRAM_URL } from '@/components/jsonld';

const MONO_URL = 'https://send.monobank.ua/jar/A5b5mA3d2';
const IBAN = 'SK60 0200 0000 0050 2575 0257';
const GAS_EXEC =
  'https://script.google.com/macros/s/AKfycbzgkzDQx_eGsSI5vudKtRHmMOqZtqggbxGO4ZOcETjUflIAOpwOxgnLDJd3ioz72FDK/exec';
const BLOCKED_REVIEWS = new Set(['r_1782853940234', 'r_1782835228464']);
function useReveal(lang, dataKey) {
  useEffect(() => {
    const mark = () => {
      document.querySelectorAll('.reveal').forEach((n) => n.classList.add('in'));
    };
    mark();
    const id = window.requestAnimationFrame(mark);
    if (!('IntersectionObserver' in window)) return () => window.cancelAnimationFrame(id);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((n) => io.observe(n));
    return () => {
      window.cancelAnimationFrame(id);
      io.disconnect();
    };
  }, [lang, dataKey]);
}

// Служебная метка типа записи («Отзыв» и т. п.) — не роль и не проект, на карточке её не показываем.
const GENERIC_ROLE = /^(отзыв|відгук|review|reviews|recenzia|recenzie|testimonial)$/i;
const roleOf = (v) => {
  const t = String(v || '').trim();
  return GENERIC_ROLE.test(t) ? '' : t;
};

function normalizeReview(r) {
  const text = String(r?.text || '').trim();
  if (text.length < 8) return null;
  return {
    text: text.slice(0, 420),
    name: String(r?.name || 'Client').trim() || 'Client',
    title: roleOf(r?.title || r?.type),
    rating: Math.max(1, Math.min(5, Number(r?.rating) || 5)),
  };
}

function parseDomReviews(root) {
  if (!root) return [];
  return [...root.querySelectorAll('.nx-review-card, .review-card, article.review, [data-review]')]
    .map((card) => {
      const text =
        card.querySelector('.review-text, p')?.textContent?.trim() ||
        '';
      const name =
        card.querySelector('.wm-review-author b, .review-name, .author, b')?.textContent?.trim() ||
        'Client';
      const title =
        card.querySelector('.wm-review-author span, .review-role, .role')?.textContent?.trim() || '';
      return normalizeReview({ text, name, title });
    })
    .filter(Boolean);
}

function useReviews(fallback) {
  const [items, setItems] = useState(fallback);
  const liveRef = useRef(null);

  useEffect(() => {
    if (liveRef.current?.length) setItems(liveRef.current);
    else setItems(fallback);
  }, [fallback]);

  useEffect(() => {
    let cancelled = false;
    const apply = (list) => {
      const clean = (list || []).map(normalizeReview).filter(Boolean);
      if (!clean.length || cancelled) return;
      liveRef.current = clean;
      setItems(clean);
    };

    const syncDom = () => apply(parseDomReviews(document.getElementById('reviews-container')));

    const obs = new MutationObserver(syncDom);
    const bind = () => {
      const root = document.getElementById('reviews-container');
      if (!root) return false;
      obs.observe(root, { childList: true, subtree: true });
      syncDom();
      return true;
    };
    bind();
    const bootT = window.setTimeout(bind, 600);

    const fetchLive = async (attempt = 0) => {
      try {
        const url =
          (typeof window !== 'undefined' && window.NEXORA_GAS_URL) || GAS_EXEC;
        const res = await fetch(`${url}?action=reviews&_=${Date.now()}`, {
          cache: 'no-store',
          redirect: 'follow',
        });
        const data = JSON.parse(await res.text());
        if (!Array.isArray(data)) throw new Error('bad_format');
        const clean = data
          .filter((x) => !BLOCKED_REVIEWS.has(String(x.id)))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        apply(clean);
      } catch {
        if (!cancelled && attempt < 8) {
          window.setTimeout(() => fetchLive(attempt + 1), 700 + attempt * 250);
        }
      }
    };
    fetchLive();
    const late = window.setTimeout(() => fetchLive(0), 1800);

    return () => {
      cancelled = true;
      obs.disconnect();
      window.clearTimeout(bootT);
      window.clearTimeout(late);
    };
  }, []);

  return items;
}

const hostOf = (href) => String(href || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** Язык при первом заходе: сохранённый выбор, иначе язык браузера (SK / EN / UA). Вызывается только после загрузки страницы. */
function detectLang() {
  try {
    const saved = window.localStorage.getItem('nexora_lang');
    if (saved && dict[saved]) return saved;
  } catch {
    /* ignore */
  }
  const nav = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
  if (nav.startsWith('sk')) return 'sk';
  if (nav.startsWith('en')) return 'en';
  return 'uk';
}

function minPrice(services) {
  const prices = (services || [])
    .map((x) => {
      const m = String(x.price || '').match(/(\d+(?:[.,]\d+)?)/);
      return m ? Math.round(parseFloat(m[1].replace(',', '.'))) : 0;
    })
    .filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : 0;
}

/** Выпадающее меню языка: полные названия, текущий отмечен, закрывается по клику снаружи и Esc. */
function LangMenu({ lang, onChange, title }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const key = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  const cur = LANGS.find((l) => l.code === lang) || LANGS[0];
  return (
    <div className="lm" ref={ref}>
      <button
        type="button"
        className="lm-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${title}: ${cur.name}`}
        onClick={() => setOpen((v) => !v)}
      >
        <i className="fa-solid fa-globe" aria-hidden />
        <b>{cur.label}</b>
        <i className="fa-solid fa-chevron-down lm-chev" aria-hidden />
      </button>
      {open ? (
        <ul className="lm-list" role="listbox" aria-label={title}>
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                className={l.code === lang ? 'on' : ''}
                onClick={() => {
                  onChange(l.code);
                  setOpen(false);
                }}
              >
                <span className="lm-code">{l.label}</span>
                <span className="lm-name">{l.name}</span>
                {l.code === lang ? <i className="fa-solid fa-check" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Витрина первого экрана: реальные проекты в окне браузера, листаются сами и по точкам. */
function HeroShowcase({ projects, u, from }) {
  const list = (projects || []).filter((p) => p.img).slice(0, 5);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (list.length < 2 || hold) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => setI((v) => (v + 1) % list.length), 3800);
    return () => window.clearInterval(id);
  }, [list.length, hold]);
  if (!list.length) return null;
  const cur = list[i % list.length];
  const Card = cur.href ? 'a' : 'div';
  const cardProps = cur.href ? { href: cur.href, target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <div className="hs" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="hs-frame">
        <div className="hs-bar" aria-hidden>
          <span className="hs-dot" />
          <span className="hs-dot" />
          <span className="hs-dot" />
          <span className="hs-url">
            <i className="fa-solid fa-lock" />
            {hostOf(cur.href) || cur.name}
          </span>
        </div>
        <div className="hs-screen">
          {list.map((x, k) => (
            <img
              key={x.name}
              src={x.img}
              alt={k === i % list.length ? x.name : ''}
              className={k === i % list.length ? 'on' : ''}
              loading={k === 0 ? 'eager' : 'lazy'}
              decoding="async"
              width="1200"
              height="750"
            />
          ))}
        </div>
      </div>
      <Card className="hs-card" {...cardProps}>
        <b>{cur.name}</b>
        {cur.tag ? <span>{cur.tag}</span> : null}
        {cur.href ? <em>{u.openSite} →</em> : null}
      </Card>
      {from ? (
        <div className="hs-price" aria-hidden>
          <small>{u.fromPrice}</small>
          <b>€{from}</b>
        </div>
      ) : null}
      {list.length > 1 ? (
        <div className="hs-dots">
          {list.map((x, k) => (
            <button
              key={x.name}
              type="button"
              className={k === i % list.length ? 'on' : ''}
              aria-label={x.name}
              aria-current={k === i % list.length}
              onClick={() => setI(k)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Слайдер отзывов: свайп на телефоне, стрелки и точки на компьютере. Тексты отзывов не меняются. */
function RevSlider({ reviews, u, lang }) {
  const trackRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: true });
  const n = reviews.length;

  const measure = () => {
    const el = trackRef.current;
    if (!el || !el.children.length) return;
    const step = el.children.length > 1 ? el.children[1].offsetLeft - el.children[0].offsetLeft : el.clientWidth;
    setIdx(Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / Math.max(step, 1)))));
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    let raf = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(measure);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    measure();
    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [n]);

  const go = (target) => {
    const el = trackRef.current;
    if (!el || !el.children.length) return;
    const i = Math.min(n - 1, Math.max(0, target));
    const smooth = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    el.scrollTo({ left: el.children[i].offsetLeft - el.children[0].offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
  };

  const fits = edge.start && edge.end;
  return (
    <div className="rv">
      <div className="rv-track" ref={trackRef} tabIndex={0} role="region" aria-label={u.revGo}>
        {reviews.map((r, i) => (
          <blockquote key={`${r.name}-${r.title}-${i}`} className="rv-card">
            <div className="rv-top">
              <span className="rv-q" aria-hidden>
                “
              </span>
              <div className="rv-stars" role="img" aria-label={`${r.rating} ${u.revOf}`}>
                {'★'.repeat(r.rating)}
                <span>{'★'.repeat(Math.max(0, 5 - r.rating))}</span>
              </div>
            </div>
            <p>{r.text}</p>
            <footer>
              <span className="rv-avatar" aria-hidden>
                {(r.name || 'C').slice(0, 1).toUpperCase()}
              </span>
              <div>
                <strong>{r.name}</strong>
                {r.title ? <em>{r.title}</em> : null}
              </div>
            </footer>
          </blockquote>
        ))}
      </div>
      {!fits ? (
        <div className="rv-ctrl">
          <button type="button" aria-label={u.revPrev} disabled={edge.start} onClick={() => go(idx - 1)}>
            <i className="fa-solid fa-arrow-left" aria-hidden />
          </button>
          <div className="rv-dots" aria-hidden>
            {reviews.map((r, i) => (
              <button key={`${r.name}-${i}`} type="button" tabIndex={-1} className={i === idx ? 'on' : ''} onClick={() => go(i)} />
            ))}
          </div>
          <button type="button" aria-label={u.revNext} disabled={edge.end} onClick={() => go(idx + 1)}>
            <i className="fa-solid fa-arrow-right" aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function PremiumSite() {
  const [lang, setLang] = useState('uk');
  const appSite = useAppSite();
  const baseT = dict[lang] || dict.uk;
  const t = useMemo(() => applyAppData(baseT, appSite, lang), [baseT, appSite, lang]);
  const s = sales[lang] || sales.uk;
  const ex = extra[lang] || extra.uk;
  const u = ui[lang] || ui.uk;
  const [theme, setTheme] = useState('dark');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderType, setOrderType] = useState('');
  const reviews = useReviews(t.demoReviews);
  useReveal(lang, appSite);

  // Язык и тема читаются после загрузки страницы, чтобы HTML сервера и браузера совпадали.
  useEffect(() => {
    setLang(detectLang());
    try {
      if (window.localStorage.getItem('nexora_theme') === 'light') setTheme('light');
    } catch {
      /* ignore */
    }
  }, []);

  const changeLang = (code) => {
    setLang(code);
    try {
      window.localStorage.setItem('nexora_lang', code);
    } catch {
      /* ignore */
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem('nexora_theme', next);
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle('nx-light', theme === 'light');
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('nav-open', menuOpen);
    return () => document.documentElement.classList.remove('nav-open');
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSupportOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Кнопки «Замовити» открывают окно заявки поверх страницы — без прокрутки к форме внизу.
  const openOrder = (type) => {
    setMenuOpen(false);
    setOrderType(type || '');
    setOrderOpen(true);
  };

  const openReview = () => {
    if (typeof window.openReviewModal === 'function') window.openReviewModal();
    else document.getElementById('reviewModal')?.classList.add('active');
  };

  const copyIban = async () => {
    try {
      await navigator.clipboard.writeText(IBAN.replace(/\s/g, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  const fromPrice = minPrice(t.services);
  const revCount = reviews.length;

  return (
    <div className="studio">
      <ScrollProgress />
      <div className="studio-glow a" aria-hidden />
      <div className="studio-glow b" aria-hidden />

      <div className={`st-bar ${scrolled ? 'scrolled' : ''}`}>
        <header className="st-header loved-header">
          <a className="st-logo" href="#home" aria-label="Sajtor">
            <span className="st-mark">S</span>
            <b>Sajtor</b>
          </a>
          <nav id="site-nav" className={`st-nav loved-nav ${menuOpen ? 'open' : ''}`} aria-label="Menu">
            <a href="#services" onClick={() => setMenuOpen(false)}>
              {t.nav.pricing}
            </a>
            <a href="#portfolio" onClick={() => setMenuOpen(false)}>
              {t.nav.portfolio}
            </a>
            <a href="#reviews" onClick={() => setMenuOpen(false)}>
              {t.reviewsKicker}
            </a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>
              {t.nav.faq}
            </a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>
              {t.nav.contact}
            </a>
            <button type="button" className="btn-primary st-nav-order" onClick={() => openOrder()}>
              {t.orderSite}
            </button>
          </nav>
          <div className="st-actions loved-actions">
            <LangMenu lang={lang} onChange={changeLang} title={u.langTitle} />
            <button
              type="button"
              className="theme-toggle"
              aria-label={theme === 'light' ? t.themeDark : t.themeLight}
              onClick={toggleTheme}
            >
              <i className={`fa-solid ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`} />
            </button>
            <button type="button" className="btn-primary btn-get-started st-order-top" onClick={() => openOrder()}>
              {t.orderSite}
            </button>
            <button
              type="button"
              className="st-burger"
              aria-label={menuOpen ? u.menuClose : t.menu}
              aria-expanded={menuOpen}
              aria-controls="site-nav"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </header>
      </div>
      {menuOpen ? <button type="button" className="st-scrim" aria-label={u.menuClose} onClick={() => setMenuOpen(false)} /> : null}

      <main>
        <section className="hero2" id="home">
          <div className="hero2-in">
            <div className="hero2-copy">
              <span className="sx-badge">{s.badge}</span>
              <h1>
                <span className="grad-line">{s.h1a}</span>
                <span className="plain-line">{s.h1b}</span>
              </h1>
              <p className="sx-sub">{s.sub}</p>
              <div className="sx-hero-cta">
                <button type="button" className="btn-primary btn-start-site" onClick={() => openOrder()}>
                  {s.primary} →
                </button>
                <a className="btn-outline" href="#services">
                  {s.prices}
                </a>
              </div>
              <ul className="hero2-trust">
                {u.heroTrust.map((x) => (
                  <li key={x}>
                    <i className="fa-solid fa-check" aria-hidden />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <HeroShowcase projects={t.projects} u={u} from={fromPrice} />
          </div>
          <a className="hero2-scroll" href="#services" aria-label={u.scrollDown}>
            <i className="fa-solid fa-chevron-down" aria-hidden />
          </a>
        </section>

        <section className="st-section" id="services">
          <div className="sec-head reveal">
            <span className="kicker">{s.priceKicker}</span>
            <h2>{s.priceTitle}</h2>
            <p>{s.priceLead}</p>
          </div>
          <div className="svc-grid">
            {t.services.map((sv) => (
              <article key={sv.id} className={`svc-card reveal ${sv.accent ? 'accent' : ''}`}>
                <div className="svc-top">
                  <span className="num">{sv.num}</span>
                  <i className={`fa-solid ${sv.icon}`} />
                </div>
                <h3>{sv.title}</h3>
                <p>{sv.text}</p>
                <b className="price">{sv.price}</b>
                {sv.items?.length ? (
                  <ul>
                    {sv.items.map((it) => (
                      <li key={it}>
                        <i className="fa-solid fa-check" />
                        {it}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <button type="button" className="btn-primary" onClick={() => openOrder(sv.id)}>
                  {sv.cta}
                </button>
              </article>
            ))}
          </div>
          <div className="sx-help reveal">
            <div>
              <b>{s.helpTitle}</b>
              <span>{s.helpText}</span>
            </div>
            <div className="sx-help-actions">
              <a className="btn-outline" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                <i className="fa-brands fa-telegram" />
                {s.helpTg}
              </a>
              <button type="button" className="btn-outline" onClick={() => openOrder()}>
                {s.helpBtn}
              </button>
            </div>
          </div>
        </section>

        <IncludedGrid ex={ex} />

        <section className="st-section" id="portfolio">
          <div className="sec-head reveal">
            <span className="kicker">{t.portfolioKicker}</span>
            <h2>{s.worksTitle}</h2>
            <p>{t.portfolioLead}</p>
          </div>
          <div className="pw">
            {t.projects.map((p) => {
              const Tag = p.href ? 'a' : 'div';
              const linkProps = p.href
                ? { href: p.href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${p.name} — ${u.openSite}` }
                : {};
              return (
                <Tag key={p.name} className="pw-card reveal" {...linkProps}>
                  <div className="pw-shot">
                    <div className="pw-bar" aria-hidden>
                      <span />
                      <span />
                      <span />
                      <em>{hostOf(p.href) || p.name}</em>
                    </div>
                    <div className="pw-img">{p.img ? <img src={p.img} alt={p.name} loading="lazy" decoding="async" width="1200" height="750" /> : null}</div>
                  </div>
                  <div className="pw-meta">
                    <div className="pw-title">
                      <h3>{p.name}</h3>
                      {p.tag ? <span className="pw-tag">{p.tag}</span> : null}
                    </div>
                    {p.text ? <p>{p.text}</p> : null}
                    {p.href ? (
                      <span className="pw-go">
                        {u.openSite} <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden />
                      </span>
                    ) : null}
                  </div>
                </Tag>
              );
            })}
          </div>
        </section>

        <CtaBanner t={t} ex={ex} openOrder={openOrder} />

        <section className="st-section" id="about">
          <div className="sec-head reveal">
            <span className="kicker">{t.whyKicker}</span>
            <h2>{t.whyTitle}</h2>
          </div>
          <div className="why-grid">
            {t.why.map((w) => (
              <article key={w.title} className="why-card reveal">
                <div className="why-ico">
                  <i className={`fa-solid ${w.icon}`} />
                </div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </article>
            ))}
          </div>
        </section>

        <ProcessSection ex={ex} />

        <section className="st-section" id="reviews">
          <div className="sec-head row reveal">
            <div>
              <span className="kicker">{t.reviewsKicker}</span>
              <h2>{t.reviewsTitle}</h2>
              {revCount ? (
                <p className="rv-count">
                  {revCount} {plural(revCount, u.revWord, lang)}
                </p>
              ) : null}
            </div>
            <button type="button" className="btn-outline rv-leave" onClick={openReview}>
              <i className="fa-regular fa-pen-to-square" aria-hidden /> {t.leaveReview}
            </button>
          </div>
          {revCount ? <RevSlider reviews={reviews} u={u} lang={lang} /> : <p className="rev-empty">{t.reviewsTitle}…</p>}
          {/* Bridge for legacy main.js renderReviews / loadReviews — keep in DOM, visually hidden */}
          <div id="reviews-container" className="sr-only" aria-hidden="true" />
        </section>

        <section className="st-section" id="faq">
          <FaqAccordion
            items={[...t.faqItems, ...ex.faqMore]}
            kicker={u.faqKicker}
            title={t.faqTitle}
            ctaTitle={u.faqCtaTitle}
            ctaText={u.faqCtaText}
            ctaBtn={u.faqCtaBtn}
            onAsk={() => openOrder()}
          />
        </section>

        <section className="st-section st-contact" id="contact">
          <div className="sec-head reveal">
            <span className="kicker">{t.contactsTitle}</span>
            <h2>{t.formTitle}</h2>
            <p>{t.contactsLead}</p>
          </div>

          <div className="contact-clean reveal">
            <a className="contact-chip" href={`mailto:${t.email}`}>
              <i className="fa-solid fa-envelope" />
              <span>
                <small>Email</small>
                <b>{t.email}</b>
              </span>
            </a>
            <a className="contact-chip" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              <i className="fa-brands fa-telegram" />
              <span>
                <small>Telegram</small>
                <b>@sajtorweb</b>
              </span>
            </a>
            <a className="contact-chip" href="tel:+380995228560">
              <i className="fa-solid fa-phone" />
              <span>
                <small>UA</small>
                <b>{t.phone}</b>
              </span>
            </a>
            <a className="contact-chip" href="tel:+421950761194">
              <i className="fa-solid fa-phone" />
              <span>
                <small>SK</small>
                <b>{t.phone2}</b>
              </span>
            </a>
          </div>

          <div id="order-panel" className="order-panel reveal">
            <aside className="order-benefits">
              <h3>{t.formBenefitsTitle}</h3>
              <ul>
                {t.formBenefits.map((b) => (
                  <li key={b}>
                    <i className="fa-solid fa-check" />
                    {b}
                  </li>
                ))}
              </ul>
              <p className="order-note">{t.formLead}</p>
            </aside>
            <div className="order-form-wrap">
              <h3 className="order-form-title">{t.leaveRequest}</h3>
              <LeadForm t={t} s={s} lang={lang} variant="inline" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter t={t} ex={ex} />

      <MobileBar t={t} s={s} onOrder={() => openOrder()} />
      <OrderModal t={t} s={s} lang={lang} open={orderOpen} type={orderType} onClose={() => setOrderOpen(false)} />

      <NexoraChat t={t} lang={lang} onOrder={() => openOrder()} />

      {supportOpen && (
        <div className="modal-backdrop" onClick={() => setSupportOpen(false)}>
          <div className="support-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button type="button" className="modal-x" onClick={() => setSupportOpen(false)} aria-label={t.close}>
              ×
            </button>
            <h3>{t.supportTitle}</h3>
            <p>{t.supportLead}</p>
            <div className="support-grid">
              <div>
                <h4>{t.monoTitle}</h4>
                <a className="btn-primary" href={MONO_URL} target="_blank" rel="noopener noreferrer">
                  {t.monoBtn}
                </a>
              </div>
              <div>
                <h4>{t.ibanTitle}</h4>
                <p className="iban">{IBAN}</p>
                <small>{t.ibanHint}</small>
                <button type="button" className="btn-outline" onClick={copyIban}>
                  {copied ? t.copied : t.copy}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div id="orderModal" className="sr-only" aria-hidden="true" />
      <div id="reviewModal" className="modal-backdrop" aria-hidden="true">
        <div className="support-modal review-modal" role="dialog" aria-label={t.modalReview}>
          <button
            type="button"
            className="modal-x"
            onClick={() => {
              if (typeof window.closeReviewModal === 'function') window.closeReviewModal();
              else document.getElementById('reviewModal')?.classList.remove('active');
            }}
            aria-label={t.close}
          >
            ×
          </button>
          <h3>{t.modalReview}</h3>
          <p>{t.modalReviewLead}</p>
          <div className="stars-row" role="group" aria-label={u.revRating}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className="star active"
                aria-label={`${n} ${u.revOf}`}
                onClick={() => typeof window.setRating === 'function' && window.setRating(n)}
              >
                ★
              </button>
            ))}
          </div>
          <input type="hidden" id="review-type" defaultValue="site" />
          <form id="review-form">
            <input id="review-name" name="name" required maxLength={80} placeholder={t.name} autoComplete="name" />
            <input id="review-title" name="title" maxLength={80} placeholder={u.revRole} />
            <textarea id="review-text" name="text" required rows={4} maxLength={600} placeholder={t.message} />
            <div className="lf-trap" aria-hidden="true">
              <label>
                Website
                <input type="text" id="review-hp" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <button type="submit" className="btn-primary">
              {t.send}
            </button>
          </form>
        </div>
      </div>
      <div id="toast" className="toast" aria-live="polite" />
    </div>
  );
}
