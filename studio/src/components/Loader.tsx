'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { BRAND, type Dict } from '@/lib/content';

type Props = {
  t: Dict;
  sceneReady: boolean;
  reduced: boolean;
  /** Шторки начали раскрываться: запускаем въезд сцены и анимацию первого экрана */
  onReveal: () => void;
  /** Загрузчик полностью убран */
  onDone: () => void;
};

/**
 * Загрузчик 0 → 100%. Прогресс складывается из реальных этапов (DOM, шрифты, загрузка страницы, 3D-сцена),
 * но не быстрее минимального времени, чтобы анимация читалась. Жёсткий предел — 9 секунд.
 */
export default function Loader({ t, sceneReady, reduced, onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const state = useRef<HTMLSpanElement>(null);
  const flags = useRef({ dom: false, fonts: false, load: false, gl: false });
  flags.current.gl = sceneReady;

  useEffect(() => {
    const f = flags.current;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const calm = reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MIN = calm ? 500 : 1800;
    const MAX = 9000;
    const t0 = performance.now();
    f.dom = document.readyState !== 'loading';
    if (!f.dom) document.addEventListener('DOMContentLoaded', () => (f.dom = true), { once: true });
    if (document.readyState === 'complete') f.load = true;
    else window.addEventListener('load', () => (f.load = true), { once: true });
    if (document.fonts?.ready) document.fonts.ready.then(() => (f.fonts = true)).catch(() => (f.fonts = true));
    else f.fonts = true;

    let shown = 0;
    let exiting = false;
    let last = -1;

    const exit = () => {
      exiting = true;
      const el = root.current;
      if (!el) return;
      const ui = el.querySelector('.ld-ui');
      const top = el.querySelector('.ld-curtain.top');
      const bot = el.querySelector('.ld-curtain.bot');
      const tl = gsap.timeline({
        onComplete: () => {
          html.style.overflow = prevOverflow;
          onDone();
        },
      });
      if (state.current) state.current.textContent = t.loader.enter;
      tl.to(ui, { scale: 1.06, duration: 0.5, ease: 'power2.in' }, 0)
        .to(ui, { opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.2)
        .add(() => onReveal(), 0.5)
        .to(top, { yPercent: -101, duration: calm ? 0.4 : 1.2, ease: 'expo.inOut' }, 0.5)
        .to(bot, { yPercent: 101, duration: calm ? 0.4 : 1.2, ease: 'expo.inOut' }, 0.5);
    };

    const tick = () => {
      if (exiting) return;
      const el = performance.now() - t0;
      const real = (f.dom ? 10 : 0) + (f.fonts ? 30 : 0) + (f.load ? 20 : 0) + (f.gl ? 40 : 0);
      let target = Math.min(real, (Math.min(el / MIN, 1) ** 0.85) * 100);
      if (el > MAX) target = 100;
      const step = target >= 100 ? Math.max(0.5, (100 - shown) * 0.08) : (target - shown) * 0.09;
      shown = Math.min(100, shown + Math.max(step, 0));
      const v = Math.floor(shown);
      if (v !== last) {
        last = v;
        if (num.current) num.current.textContent = String(v).padStart(3, '0');
        if (state.current) state.current.textContent = t.loader.states[Math.min(3, Math.floor(shown / 26))];
      }
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      if (shown >= 99.9) {
        gsap.ticker.remove(tick);
        exit();
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      html.style.overflow = prevOverflow;
    };
    // Загрузчик запускается один раз на загрузку страницы.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="loader" ref={root} role="status" aria-live="polite" aria-label="Loading">
      <div className="ld-curtain top" />
      <div className="ld-curtain bot" />
      <div className="ld-ui">
        <div className="ld-top">
          <span className="ld-mark">{BRAND.name.toUpperCase()}</span>
          <span className="mono">{t.loader.label}</span>
        </div>
        <div className="ld-mid">
          <div className="ld-num" aria-hidden="true">
            <span ref={num}>000</span>
            <small>%</small>
          </div>
        </div>
        <div className="ld-bottom">
          <span className="mono ld-state" ref={state}>
            {t.loader.states[0]}
          </span>
          <span className="ld-bar">
            <i ref={bar} />
          </span>
          <span className="mono">2026</span>
        </div>
      </div>
    </div>
  );
}
