'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { LANGS, dict } from '@/components/i18n';
import { applyAppData, useAppSite } from '@/components/appData';
import NexoraChat from '@/components/NexoraChat';
import { extra, ScrollProgress, ProcessSection, CtaBanner, FaqItem, SiteFooter } from '@/components/extra';
import { sales, QuickForm, OrderModal, IncludedGrid, MobileBar } from '@/components/sales';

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

function normalizeReview(r) {
  const text = String(r?.text || '').trim();
  if (text.length < 8) return null;
  return {
    text: text.slice(0, 420),
    name: String(r?.name || 'Client').trim() || 'Client',
    title: String(r?.title || r?.type || '').trim(),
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

function readInitialLang() {
  if (typeof window === 'undefined') return 'uk';
  const saved = window.localStorage.getItem('nexora_lang');
  if (saved && dict[saved]) return saved;
  return 'uk';
}

function readInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  return window.localStorage.getItem('nexora_theme') === 'light' ? 'light' : 'dark';
}

export default function PremiumSite() {
  const [lang, setLang] = useState(readInitialLang);
  const appSite = useAppSite();
  const baseT = dict[lang] || dict.uk;
  const t = useMemo(() => applyAppData(baseT, appSite, lang), [baseT, appSite, lang]);
  const s = sales[lang] || sales.uk;
  const ex = extra[lang] || extra.uk;
  const [theme, setTheme] = useState(readInitialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderType, setOrderType] = useState('');
  const [form, setForm] = useState({
    name: '',
    contact: '',
    type: 'Landing Page',
    budget: '',
    message: '',
  });
  const reviews = useReviews(t.demoReviews);
  useReveal(lang, appSite);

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
    document.documentElement.lang = lang === 'uk' ? 'uk' : lang;
    try {
      window.localStorage.setItem('nexora_lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle('nx-light', theme === 'light');
    try {
      window.localStorage.setItem('nexora_theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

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
    if (type) setForm((f) => ({ ...f, type }));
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

  const onOrderSubmit = (e) => {
    e.preventDefault();
    if (orderBusy) return;
    if (!form.name.trim() || !form.contact.trim()) return;
    setOrderBusy(true);
    const message = [form.message, form.budget && `Budget: ${form.budget}`].filter(Boolean).join('\n');
    const msgEl = document.getElementById('order-message');
    if (msgEl) msgEl.value = message;
    try {
      if (typeof window.submitOrder === 'function') window.submitOrder(e);
      else if (typeof window.sendApplication === 'function') {
        window.sendApplication(
          { name: form.name, contact: form.contact, company: form.type, message },
          e.currentTarget.querySelector('button[type="submit"]')
        );
      }
      setForm({ name: '', contact: '', type: 'Landing Page', budget: '', message: '' });
    } finally {
      window.setTimeout(() => setOrderBusy(false), 600);
    }
  };

  const visibleReviews = () => {
    if (!reviews.length) return [];
    const out = [];
    for (let i = 0; i < Math.min(3, reviews.length); i += 1) {
      out.push(reviews[(reviewIdx + i) % reviews.length]);
    }
    return out;
  };

  return (
    <div className="studio">
      <ScrollProgress />
      <div className="studio-glow a" aria-hidden />
      <div className="studio-glow b" aria-hidden />

      <header className="st-header loved-header">
        <a className="st-logo" href="#home" aria-label="Sajtor">
          <span className="st-mark">S</span>
          <b>Sajtor</b>
        </a>
        <nav className={`st-nav loved-nav ${menuOpen ? 'open' : ''}`}>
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
        </nav>
        <div className="st-actions loved-actions">
          <div className="lang-switch" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                className={lang === l.code ? 'on' : ''}
                onClick={() => changeLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="theme-toggle"
            aria-label={theme === 'light' ? t.themeDark : t.themeLight}
            onClick={toggleTheme}
          >
            <i className={`fa-solid ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`} />
          </button>
          <button type="button" className="btn-primary btn-get-started" onClick={() => openOrder()}>
            {t.orderSite}
          </button>
          <button type="button" className="st-burger" aria-label={t.menu} onClick={() => setMenuOpen((v) => !v)}>
            <span />
            <span />
          </button>
        </div>
      </header>

      <main>
        <section className="sx-hero" id="home">
          <div className="sx-hero-copy">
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
            <ul className="sx-checks">
              {t.formBenefits.map((b) => (
                <li key={b}>
                  <i className="fa-solid fa-check" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="sx-callline">
              {s.callLabel} <a href="tel:+380995228560">{t.phone}</a>
            </p>
          </div>
          <aside className="sx-quote" aria-label={s.quoteTitle}>
            <h2>{s.quoteTitle}</h2>
            <p>{s.quoteLead}</p>
            <QuickForm t={t} s={s} variant="hero" />
          </aside>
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
            <button type="button" className="btn-outline" onClick={() => openOrder()}>
              {s.helpBtn}
            </button>
          </div>
        </section>

        <IncludedGrid ex={ex} />

        <section className="st-section" id="portfolio">
          <div className="sec-head reveal">
            <span className="kicker">{t.portfolioKicker}</span>
            <h2>{s.worksTitle}</h2>
            <p>{t.portfolioLead}</p>
          </div>
          <div className="sx-works">
            {t.projects.slice(0, 6).map((p) => {
              const Tag = p.href ? 'a' : 'div';
              const linkProps = p.href ? { href: p.href, target: '_blank', rel: 'noopener noreferrer' } : {};
              return (
                <Tag key={p.name} className="sx-work reveal" {...linkProps}>
                  <div className="sx-work-img">{p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : null}</div>
                  <div className="sx-work-meta">
                    <h3>{p.name}</h3>
                    {p.text ? <p>{p.text}</p> : null}
                    {p.href ? <span>{t.viewProject} →</span> : null}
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
            </div>
            <div className="pf-arrows">
              <button
                type="button"
                aria-label="Prev"
                onClick={() => setReviewIdx((i) => (i - 1 + reviews.length) % Math.max(reviews.length, 1))}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={() => setReviewIdx((i) => (i + 1) % Math.max(reviews.length, 1))}
              >
                →
              </button>
              <button type="button" className="btn-ghost" onClick={openReview}>
                {t.leaveReview}
              </button>
            </div>
          </div>
          <div className="rev-grid">
            {visibleReviews().length ? (
              visibleReviews().map((r, i) => (
                <blockquote key={`${r.name}-${r.title}-${i}`} className="rev-card reveal in">
                  {r.rating ? (
                    <div className="rev-stars" aria-hidden>
                      {'★'.repeat(r.rating)}
                      {'☆'.repeat(Math.max(0, 5 - r.rating))}
                    </div>
                  ) : null}
                  <p>“{r.text}”</p>
                  <footer>
                    <span className="rev-avatar" aria-hidden>
                      {(r.name || 'C').slice(0, 1)}
                    </span>
                    <div>
                      <strong>{r.name}</strong>
                      <em>{r.title}</em>
                    </div>
                  </footer>
                </blockquote>
              ))
            ) : (
              <p className="rev-empty reveal in">{t.reviewsTitle}…</p>
            )}
          </div>
          {/* Bridge for legacy main.js renderReviews / loadReviews — keep in DOM, visually hidden */}
          <div id="reviews-container" className="sr-only" aria-hidden="true" />
        </section>

        <section className="st-section" id="faq">
          <div className="sec-head reveal in">
            <span className="kicker">FAQ</span>
            <h2>{t.faqTitle}</h2>
          </div>
          <div className="faq-grid">
            {[...t.faqItems, ...ex.faqMore].map(([q, a], i) => (
              <FaqItem key={q} q={q} a={a} defaultOpen={i === 0} />
            ))}
          </div>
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
            <a className="contact-chip" href="tel:+380995228560">
              <i className="fa-solid fa-phone" />
              <span>
                <small>UA</small>
                <b>{t.phone}</b>
              </span>
            </a>
            <a className="contact-chip" href="tel:+380950761194">
              <i className="fa-solid fa-phone" />
              <span>
                <small>UA</small>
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
            <form id="order-form" className="order-form" onSubmit={onOrderSubmit}>
              <h3 className="order-form-title">{t.leaveRequest}</h3>
              <label>
                <span>{t.name}</span>
                <input
                  id="order-name"
                  name="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                <span>{t.contact}</span>
                <input
                  id="order-contact"
                  name="contact"
                  required
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
              </label>
              <label>
                <span>{t.projectType}</span>
                <select
                  id="order-type"
                  name="type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  {t.types.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>{t.budget}</span>
                <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
                  <option value="">—</option>
                  {t.budgetOpts.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <label className="full">
                <span>{t.message}</span>
                <textarea
                  id="order-message"
                  name="message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </label>
              <button type="submit" className="btn-primary" disabled={orderBusy}>
                {orderBusy ? t.sending : t.sendRequest}
              </button>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter t={t} ex={ex} />

      <MobileBar t={t} s={s} onOrder={() => openOrder()} />
      <OrderModal t={t} s={s} open={orderOpen} type={orderType} onClose={() => setOrderOpen(false)} />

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
        <div className="support-modal review-modal" role="dialog">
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
          <div className="stars-row" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className="star active"
                onClick={() => typeof window.setRating === 'function' && window.setRating(n)}
              >
                ★
              </button>
            ))}
          </div>
          <input type="hidden" id="review-type" defaultValue="site" />
          <form id="review-form">
            <input id="review-name" name="name" required placeholder={t.name} />
            <input id="review-title" name="title" placeholder="Role / project" />
            <textarea id="review-text" name="text" required rows={4} placeholder={t.message} />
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
