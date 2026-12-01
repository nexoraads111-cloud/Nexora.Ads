'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { Words } from './Words';
import SafeImg from './SafeImg';
import { useIsoLayoutEffect, useStudio } from './studio-context';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Work() {
  const { t, data, reduced, openCase, go } = useStudio();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLElement>(null);
  const projects = data.projects;
  const total = projects.length;

  useIsoLayoutEffect(() => {
    const host = root.current;
    const stage = pin.current;
    const rail = track.current;
    if (!host || !stage || !rail) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>('.slide', rail);
      const setCount = (i: number) => {
        if (counter.current) counter.current.textContent = pad(Math.max(1, Math.min(total, i)));
      };

      // Заголовок раздела
      const words = host.querySelectorAll<HTMLElement>('.work-head .wi');
      if (!reduced) {
        gsap.set(words, { yPercent: 118, rotate: 3 });
        gsap.to(words, {
          yPercent: 0,
          rotate: 0,
          duration: 1.4,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: { trigger: host, start: 'top 70%', once: true },
        });
      }

      // ── Десктоп: закреплённая сцена, горизонтальная прокрутка с параллаксом
      mm.add('(min-width: 901px)', () => {
        const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth);
        const run = gsap.to(rail, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => setCount(Math.round(self.progress * (total - 1)) + 1),
          },
        });

        slides.forEach((slide) => {
          const media = slide.querySelector<HTMLElement>('.slide-media');
          const inner = slide.querySelector<HTMLElement>('.slide-media .inner');
          const title = slide.querySelector<HTMLElement>('.slide-title');
          const meta = slide.querySelector<HTMLElement>('.slide-meta');
          const edge = { containerAnimation: run, start: 'left 92%', end: 'right 8%', scrub: true };
          // Картинка внутри рамки едет медленнее рамки — эффект глубины
          if (inner) gsap.fromTo(inner, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: slide, ...edge } });
          // Огромный заголовок обгоняет картинку
          if (title) gsap.fromTo(title, { x: 160 }, { x: -160, ease: 'none', scrollTrigger: { trigger: slide, ...edge } });
          if (!reduced && media) {
            gsap.fromTo(
              media,
              { clipPath: 'inset(0% 0% 100% 0% round 22px)' },
              {
                clipPath: 'inset(0% 0% 0% 0% round 22px)',
                ease: 'power3.out',
                duration: 1,
                clearProps: 'clipPath',
                scrollTrigger: { trigger: slide, containerAnimation: run, start: 'left 96%', once: true },
              },
            );
            if (meta) {
              gsap.from(meta, {
                opacity: 0,
                y: 40,
                duration: 1,
                ease: 'expo.out',
                scrollTrigger: { trigger: slide, containerAnimation: run, start: 'left 70%', once: true },
              });
            }
          }
        });
      });

      // ── Мобильная версия: вертикальная лента, те же проявления
      mm.add('(max-width: 900px)', () => {
        setCount(1);
        slides.forEach((slide, i) => {
          const media = slide.querySelector<HTMLElement>('.slide-media');
          const inner = slide.querySelector<HTMLElement>('.slide-media .inner');
          const info = slide.querySelector<HTMLElement>('.slide-info');
          if (inner) gsap.fromTo(inner, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: slide, start: 'top bottom', end: 'bottom top', scrub: true } });
          if (!reduced && media) {
            gsap.fromTo(
              media,
              { clipPath: 'inset(0% 0% 100% 0% round 16px)' },
              { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: slide, start: 'top 85%', once: true } },
            );
            if (info) gsap.from(info, { opacity: 0, y: 40, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: slide, start: 'top 60%', once: true } });
          }
          ScrollTrigger.create({ trigger: slide, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setCount(i + 1) });
        });
      });
    }, host);
    return () => {
      mm.revert();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, total]);

  return (
    <section className="work" id="work" data-scene="3" ref={root}>
      <div className="work-pin" ref={pin}>
        <div className="work-head">
          <div>
            <span className="label">{t.work.label}</span>
            <h2 className="sec-title">
              <Words text={t.work.title} />
            </h2>
          </div>
          <div className="work-count" aria-hidden="true">
            <b ref={counter}>01</b> / {pad(total)}
          </div>
        </div>
        <div className="work-track" ref={track}>
          {projects.map((p, i) => {
            const text = p.text ?? t.work.texts[p.name.toUpperCase()] ?? '';
            return (
              <article className="slide" key={p.key}>
                <div
                  className="slide-media"
                  data-cursor="view"
                  data-cursor-label={t.work.view}
                  role="button"
                  tabIndex={0}
                  aria-label={`${t.work.details}: ${p.name}`}
                  onClick={(e) => openCase(i, { x: e.clientX, y: e.clientY })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      const r = e.currentTarget.getBoundingClientRect();
                      openCase(i, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
                    }
                  }}
                >
                  <span className="slide-no mono">
                    {pad(i + 1)} — {p.tag}
                  </span>
                  <div className="inner">
                    <SafeImg src={p.img} alt={`${p.name} — ${t.work.type}`} name={p.name} sizes="(max-width: 900px) 100vw, 66vw" priority={i === 0} />
                  </div>
                </div>
                <div className="slide-info">
                  <h3 className="slide-title">{p.name}</h3>
                  <div className="slide-meta">
                    {text && <p>{text}</p>}
                    <div className="slide-actions">
                      <button type="button" className="pill" onClick={(e) => openCase(i, { x: e.clientX, y: e.clientY })}>
                        {t.work.details}
                      </button>
                      {p.href && (
                        <a className="pill" href={p.href} target="_blank" rel="noopener noreferrer">
                          {t.work.open} ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          <div className="slide-end">
            <h3>
              {t.contact.l1} {t.contact.l2}
            </h3>
            <a className="btn" href="#contact" onClick={go('#contact')} data-magnetic="0.25">
              {t.nav.start}
              <i>→</i>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
