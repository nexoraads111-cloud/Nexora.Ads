'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, setupReveals } from '@/lib/gsap';
import { sceneState } from '@/lib/sceneState';
import { Words } from './Words';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export type ServiceRow = { key: string; title: string; text: string; items: string[]; price: string };

export function useServiceRows(): ServiceRow[] {
  const { t, data } = useStudio();
  return data.services.map((s) => {
    const base = s.baseId ? t.services.list.find((x) => x.id === s.baseId) : undefined;
    const price = s.price > 0 ? (s.priceFrom ? `${t.services.from} €${s.price}` : `€${s.price}`) : t.services.custom;
    return {
      key: s.key,
      title: s.name ?? base?.title ?? '',
      text: s.description ?? base?.text ?? '',
      items: base ? [...base.items] : [],
      price,
    };
  });
}

export default function Services() {
  const { t, reduced, scrollTo } = useStudio();
  const rows = useServiceRows();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const openRef = useRef(0);
  const refreshTimer = useRef<number>(0);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => setupReveals(el, reduced), el);
    return () => ctx.revert();
  }, [reduced]);

  // Наведение/раскрытие услуги подсвечивает 3D-сцену
  useEffect(() => {
    openRef.current = open;
    sceneState.hover = open >= 0 ? Math.min(4, open + 1) : 0;
    return () => {
      sceneState.hover = 0;
      window.clearTimeout(refreshTimer.current);
    };
  }, [open]);

  const toggle = (i: number) => {
    setOpen((cur) => (cur === i ? -1 : i));
    // Высота страницы поменялась — пересчитываем позиции анимаций после раскрытия
    window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => ScrollTrigger.refresh(), 900);
  };

  const order = (title: string) => {
    window.dispatchEvent(new CustomEvent('nx:pick', { detail: title }));
    scrollTo('#contact');
  };

  return (
    <section className="svc" id="services" data-scene="2" ref={root}>
      <header className="sec-head">
        <div>
          <span className="label" data-fade="0">
            {t.services.label}
          </span>
          <h2 className="sec-title" data-words>
            <Words text={t.services.title} />
          </h2>
        </div>
        <span className="sec-hint mono" data-fade="0.2">
          <span className="hint-desk">{t.services.hint}</span>
          <span className="hint-touch">{t.services.hintTouch}</span>
        </span>
      </header>
      <ul className="svc-list">
        {rows.map((r, i) => {
          const isOpen = open === i;
          return (
            <li key={r.key} className={`svc-row${isOpen ? ' open' : ''}`} data-fade={String(Math.min(i, 3) * 0.06)}>
              <button
                type="button"
                className="svc-btn"
                aria-expanded={isOpen}
                aria-controls={`svc-${i}`}
                onClick={() => toggle(i)}
                onMouseEnter={() => {
                  sceneState.hover = Math.min(4, i + 1);
                }}
                onMouseLeave={() => {
                  sceneState.hover = openRef.current >= 0 ? Math.min(4, openRef.current + 1) : 0;
                }}
              >
                <span className="svc-idx mono">0{i + 1}</span>
                <span className="svc-name">{r.title}</span>
                <span className="svc-price">{r.price}</span>
                <span className="svc-plus" aria-hidden="true" />
              </button>
              <div className="svc-body" id={`svc-${i}`} role="region" aria-hidden={!isOpen}>
                <div>
                  <div className="svc-inner">
                    <p>{r.text}</p>
                    {r.items.length > 0 && (
                      <ul className="svc-items">
                        {r.items.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                    )}
                    <button type="button" className="btn btn-ghost svc-cta" tabIndex={isOpen ? 0 : -1} onClick={() => order(r.title)}>
                      {t.services.order}
                      <i>→</i>
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
