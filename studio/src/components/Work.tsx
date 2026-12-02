'use client';

import { useRef } from 'react';
import { gsap, setupReveals } from '@/lib/gsap';
import { Words } from './Words';
import SafeImg from './SafeImg';
import { useIsoLayoutEffect, useStudio } from './studio-context';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Work() {
  const { t, data, reduced, openCase, go } = useStudio();
  const root = useRef<HTMLElement>(null);
  const projects = data.projects;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => setupReveals(el, reduced), el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="work" id="work" data-scene="3" ref={root}>
      <header className="sec-head">
        <div>
          <span className="label" data-fade="0">
            {t.work.label}
          </span>
          <h2 className="sec-title" data-words>
            <Words text={t.work.title} />
          </h2>
        </div>
        <span className="work-count mono" aria-hidden="true" data-fade="0.1">
          {pad(projects.length)}
        </span>
      </header>

      <div className="work-grid">
        {projects.map((p, i) => {
          const text = p.text ?? t.work.texts[p.name.toUpperCase()] ?? '';
          return (
            <article className="proj" key={p.key} data-fade={String((i % 2) * 0.08)}>
              <div
                className="proj-media"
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
                <span className="proj-tag mono">
                  {pad(i + 1)} — {p.tag}
                </span>
                <div className="inner">
                  <SafeImg src={p.img} alt={`${p.name} — ${t.work.type}`} name={p.name} sizes="(max-width: 900px) 100vw, 50vw" priority={i < 2} />
                </div>
              </div>
              <div className="proj-info">
                <h3 className="proj-title">{p.name}</h3>
                {text && <p>{text}</p>}
                <div className="proj-actions">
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
            </article>
          );
        })}
      </div>

      <div className="cta-band" data-fade="0">
        <h3>
          {t.contact.l1} {t.contact.l2}
        </h3>
        <a className="btn" href="#contact" onClick={go('#contact')} data-magnetic="0.2">
          {t.nav.start}
          <i>→</i>
        </a>
      </div>
    </section>
  );
}
