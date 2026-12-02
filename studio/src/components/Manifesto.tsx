'use client';

import { useRef } from 'react';
import { gsap, setupReveals } from '@/lib/gsap';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export default function Manifesto() {
  const { t, reduced } = useStudio();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => setupReveals(el, reduced), el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="mf" id="about" data-scene="1" ref={root}>
      <span className="label" data-fade="0">
        {t.manifesto.label}
      </span>
      <p className="mf-text" data-fade="0.05">
        {t.manifesto.text}
      </p>
      <ul className="mf-facts">
        {t.manifesto.facts.map((f, i) => (
          <li key={f.v} data-fade={String(i * 0.07)}>
            <b>{f.k}</b>
            <span>{f.v}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
