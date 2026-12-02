'use client';

import { useEffect, useRef } from 'react';
import { gsap, setupReveals } from '@/lib/gsap';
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

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => setupReveals(el, reduced), el);
    return () => ctx.revert();
  }, [reduced]);

  // Наведение на карточку мягко подсвечивает 3D-сцену
  useEffect(() => () => {
    sceneState.hover = 0;
  }, []);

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
        <p className="sec-sub" data-fade="0.1">
          {t.services.sub}
        </p>
      </header>
      <ul className="svc-grid">
        {rows.map((r, i) => (
          <li
            key={r.key}
            className="svc-card"
            data-fade={String(Math.min(i, 3) * 0.07)}
            onMouseEnter={() => {
              sceneState.hover = Math.min(4, i + 1);
            }}
            onMouseLeave={() => {
              sceneState.hover = 0;
            }}
          >
            <span className="svc-idx mono">0{i + 1}</span>
            <h3 className="svc-name">{r.title}</h3>
            {r.text && <p className="svc-text">{r.text}</p>}
            {r.items.length > 0 && (
              <ul className="svc-items">
                {r.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            )}
            <div className="svc-foot">
              <span className="svc-price">{r.price}</span>
              <button type="button" className="btn btn-ghost svc-cta" onClick={() => order(r.title)}>
                {t.services.order}
                <i>→</i>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
