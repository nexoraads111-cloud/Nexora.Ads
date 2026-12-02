'use client';

import { useRef } from 'react';
import { gsap, setupReveals } from '@/lib/gsap';
import { Words } from './Words';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export default function Process() {
  const { t, reduced } = useStudio();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => setupReveals(el, reduced), el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="proc" id="process" data-scene="4" ref={root}>
      <header className="sec-head">
        <div>
          <span className="label" data-fade="0">
            {t.process.label}
          </span>
          <h2 className="sec-title" data-words>
            <Words text={t.process.title} />
          </h2>
        </div>
      </header>
      <ol className="proc-grid">
        {t.process.steps.map((s, i) => (
          <li className="proc-card" key={s.t} data-fade={String(i * 0.07)}>
            <span className="proc-num mono">0{i + 1}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
