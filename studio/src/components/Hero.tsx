'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { Words } from './Words';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export default function Hero() {
  const { t, data, ready, reduced, go, openCase } = useStudio();
  const root = useRef<HTMLElement>(null);

  // Скрытое состояние до открытия загрузчика
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.set('.hero-title .wi', { yPercent: 110 });
      gsap.set('.hero-kicker, .hero-lead, .hero-ctas, .hero-perks, .hero-trust', { opacity: 0, y: 16 });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Мягкое вступление после открытия загрузчика (и при смене языка)
  useEffect(() => {
    const el = root.current;
    if (!el || !ready) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to('.hero-title .wi', { yPercent: 0, duration: reduced ? 0.01 : 1.1, stagger: 0.07 }, 0)
        .to('.hero-kicker', { opacity: 1, y: 0, duration: 0.9 }, 0.1)
        .to('.hero-lead', { opacity: 1, y: 0, duration: 0.9 }, 0.4)
        .to('.hero-ctas', { opacity: 1, y: 0, duration: 0.9 }, 0.5)
        .to('.hero-perks', { opacity: 1, y: 0, duration: 0.9 }, 0.6)
        .to('.hero-trust', { opacity: 1, y: 0, duration: 0.9 }, 0.75);
    }, el);
    return () => ctx.revert();
  }, [ready, reduced]);

  return (
    <section className="hero" id="top" data-scene="0" ref={root}>
      <div className="hero-main">
        <div className="hero-kicker mono">
          <i className="dot-live" />
          <span>{t.hero.kicker}</span>
          <span className="sep">/</span>
          <span>{t.hero.status}</span>
        </div>
        <h1 className="hero-title">
          <span className="line">
            <Words text={t.hero.l1} />
          </span>
          <span className="line">
            <Words text={t.hero.l2a} /> <Words text={t.hero.l2em} em />
          </span>
        </h1>
        <p className="hero-lead">{t.hero.lead}</p>
        <div className="hero-ctas">
          <a className="btn" href="#contact" onClick={go('#contact')} data-magnetic="0.2">
            {t.hero.cta}
            <i>→</i>
          </a>
          <a className="btn btn-ghost" href="#work" onClick={go('#work')} data-magnetic="0.2">
            {t.hero.cta2}
          </a>
        </div>
        <ul className="hero-perks">
          {t.hero.perks.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      <div className="hero-trust">
        <span className="mono">{t.hero.trust}</span>
        <div>
          {data.projects.map((p, i) => (
            <button key={p.key} type="button" onClick={(e) => openCase(i, { x: e.clientX, y: e.clientY })}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
