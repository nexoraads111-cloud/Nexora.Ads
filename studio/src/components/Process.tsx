'use client';

import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { Words } from './Words';
import { useIsoLayoutEffect, useStudio } from './studio-context';

export default function Process() {
  const { t, reduced } = useStudio();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const steps = t.process.steps;

  useIsoLayoutEffect(() => {
    const host = root.current;
    const el = stage.current;
    if (!host || !el) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.proc-step', el);
      const fills = gsap.utils.toArray<HTMLElement>('.proc-rail div i', el);
      const rail = gsap.utils.toArray<HTMLElement>('.proc-rail div', el);
      const n = items.length;

      const words = el.querySelectorAll<HTMLElement>('.proc-title .wi');
      if (!reduced) {
        gsap.set(words, { yPercent: 118, rotate: 3 });
        gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.4, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: host, start: 'top 65%', once: true } });
      }

      // Кроме первого шага остальные ждут за кадром
      items.forEach((it, i) => {
        if (i === 0) return;
        gsap.set(it, { autoAlpha: 0, yPercent: 14 });
        gsap.set(it.querySelector('.proc-num'), { xPercent: 16 });
      });

      const total = n + 0.6;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * (n * 0.9))}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.max(0, Math.min(n - 1, Math.floor(self.progress * total + 0.45)));
            rail.forEach((r, i) => r.classList.toggle('on', i <= idx));
          },
        },
      });

      // Шаги сменяют друг друга: номер уезжает влево, новый выезжает справа
      fills[0] && tl.to(fills[0], { scaleX: 1, duration: 1 }, 0);
      for (let i = 1; i < n; i++) {
        const at = i; // шаг i занимает отрезок [i, i+1]
        const prev = items[i - 1];
        const cur = items[i];
        tl.to(prev, { autoAlpha: 0, yPercent: -14, duration: 0.45, ease: 'power2.in' }, at - 0.45)
          .to(prev.querySelector('.proc-num'), { xPercent: -16, duration: 0.45, ease: 'power2.in' }, at - 0.45)
          .to(cur, { autoAlpha: 1, yPercent: 0, duration: 0.55, ease: 'power2.out' }, at - 0.1)
          .to(cur.querySelector('.proc-num'), { xPercent: 0, duration: 0.55, ease: 'power2.out' }, at - 0.1)
          .to(fills[i], { scaleX: 1, duration: 1 }, at);
      }
      tl.to({}, { duration: 0.01 }, total - 0.01); // удерживаем последний шаг до конца закрепления
    }, host);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <section className="proc" id="process" data-scene="4" ref={root}>
      <div className="proc-stage" ref={stage}>
        <div>
          <span className="label">{t.process.label}</span>
          <h2 className="proc-title">
            <Words text={t.process.title} />
          </h2>
        </div>
        <div className="proc-body">
          {steps.map((s, i) => (
            <div className="proc-step" key={s.t}>
              <div className="proc-num" aria-hidden="true">
                0{i + 1}
              </div>
              <div className="proc-info">
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="proc-rail">
          {steps.map((s, i) => (
            <div key={s.t} className={i === 0 ? 'on' : ''}>
              <i />
              <span className="mono">
                0{i + 1} {s.t}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
