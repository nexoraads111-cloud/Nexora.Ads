'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { Words } from './Words';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export default function Hero() {
  const { t, ready, reduced, go } = useStudio();
  const root = useRef<HTMLElement>(null);

  // Скрытое состояние до открытия загрузчика + анимации, управляемые прокруткой
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.set('.hero-title .wi', { yPercent: 118, rotate: 4 });
        gsap.set('.hero-kicker, .hero-lead, .hero-ctas, .badge, .marquee', { opacity: 0, y: 30 });
        gsap.set('.scroll-hint', { opacity: 0 });
      }
      const scrub = { trigger: el, start: 'top top', end: 'bottom top', scrub: true };
      // Камера «отъезжает»: заголовок уходит вверх и уменьшается, фон остаётся
      gsap.to('.hero-main', { yPercent: -14, ease: 'none', scrollTrigger: scrub });
      gsap.to('.hero-title', { scale: 0.88, transformOrigin: '0% 100%', ease: 'none', scrollTrigger: scrub });
      gsap.to('.hero-lead, .hero-ctas', { opacity: 0, ease: 'none', scrollTrigger: { ...scrub, end: '60% top' } });
      gsap.to('.badge', { rotate: 120, yPercent: -40, ease: 'none', scrollTrigger: scrub });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Вступление после открытия загрузчика (и при смене языка)
  useEffect(() => {
    const el = root.current;
    if (!el || !ready) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to('.hero-title .wi', { yPercent: 0, rotate: 0, duration: reduced ? 0.01 : 1.8, stagger: 0.09 }, 0)
        .to('.hero-kicker', { opacity: 1, y: 0, duration: 1.2 }, 0.15)
        .to('.hero-lead', { opacity: 1, y: 0, duration: 1.3 }, 0.55)
        .to('.hero-ctas', { opacity: 1, y: 0, duration: 1.3 }, 0.67)
        .to('.badge', { opacity: 1, y: 0, duration: 1.5 }, 0.75)
        .to('.marquee', { opacity: 1, y: 0, duration: 1.3 }, 0.95)
        .to('.scroll-hint', { opacity: 1, duration: 1.2 }, 1.1);
    }, el);
    return () => ctx.revert();
  }, [ready, reduced]);

  const marquee = [t.hero.cta, 'Next.js', 'Design', 'Landing', 'Business', 'Store', 'Redesign', 'UA · EN · RU', 'SEO', 'Mobile'];

  return (
    <section className="hero" id="top" data-scene="0" ref={root}>
      <div className="hero-main">
        <div className="hero-kicker mono">
          <i className="dot-live" />
          <span>{t.hero.kicker}</span>
          <span style={{ opacity: 0.5 }}>/</span>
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
        <div className="hero-row">
          <div>
            <p className="hero-lead">{t.hero.lead}</p>
            <div className="hero-ctas">
              <a className="btn" href="#contact" onClick={go('#contact')} data-magnetic="0.25">
                {t.hero.cta}
                <i>→</i>
              </a>
              <a className="btn btn-ghost" href="#work" onClick={go('#work')} data-magnetic="0.25">
                {t.hero.cta2}
              </a>
            </div>
          </div>
          <a className="badge" href="#contact" onClick={go('#contact')} aria-label={t.hero.cta} data-magnetic="0.2">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path id="badge-circle" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
              </defs>
              <text>
                <textPath href="#badge-circle" textLength="292" lengthAdjust="spacing">
                  {t.hero.badge}
                </textPath>
              </text>
            </svg>
            <b>↗</b>
          </a>
        </div>
      </div>
      <div className="scroll-hint mono" aria-hidden="true">
        <span>{t.hero.scroll}</span>
        <i />
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {marquee.map((m, i) => (
            <span key={`a-${i}`}>{m}</span>
          ))}
        </div>
        <div className="marquee-track" aria-hidden="true">
          {marquee.map((m, i) => (
            <span key={`b-${i}`}>{m}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
