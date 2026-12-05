'use client';

import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { ScrubWords } from './Words';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export default function Manifesto() {
  const { t, reduced } = useStudio();
  const wrap = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = pin.current;
    const host = wrap.current;
    if (!el || !host) return;
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>('.mw');
      const facts = el.querySelectorAll<HTMLElement>('.mf-facts li');
      if (reduced) {
        gsap.set(words, { opacity: 1 });
        return;
      }
      gsap.set(facts, { opacity: 0, y: 28 });
      gsap.set('.mf .label', { opacity: 0, x: -20 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * (window.innerWidth < 900 ? 1.7 : 2.3))}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to('.mf .label', { opacity: 1, x: 0, duration: 0.25, ease: 'power2.out' }, 0)
        // Слова проявляются по одному, текст при этом слегка плывёт вверх
        .to(words, { opacity: 1, ease: 'none', stagger: { each: 0.09 }, duration: 0.3 }, 0.05)
        .to('.mf-text', { yPercent: -6, ease: 'none', duration: words.length * 0.09 + 0.3 }, 0.05)
        .to(facts, { opacity: 1, y: 0, stagger: 0.14, duration: 0.5, ease: 'power2.out' }, '>-0.1')
        .to({}, { duration: 0.35 });
    }, host);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="mf-wrap" id="about" data-scene="1" ref={wrap}>
      <div className="mf" ref={pin}>
        <span className="label">{t.manifesto.label}</span>
        <ScrubWords text={t.manifesto.text} className="mf-text" />
        <ul className="mf-facts">
          {t.manifesto.facts.map((f, i) => (
            <li key={f}>
              <b>0{i + 1}</b>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
