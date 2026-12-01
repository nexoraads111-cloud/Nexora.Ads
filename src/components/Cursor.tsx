'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

/**
 * Индивидуальный курсор: точка + кольцо с инерцией. Меняет форму над ссылками, работами и полями.
 * Включается только на устройствах с мышью. Заодно даёт «магнитный» эффект элементам с data-magnetic.
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = root.current;
    if (!el || !dot.current || !ring.current) return;
    document.documentElement.classList.add('has-cursor');
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 });

    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' });

    let magnet: HTMLElement | null = null;
    const setMode = (mode: string, text: string) => {
      el.classList.remove('link', 'view', 'drag', 'text');
      if (mode) el.classList.add(mode);
      if (label.current) label.current.textContent = text;
    };
    const resetMagnet = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      magnet = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      el.style.opacity = '1';
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const target = e.target as HTMLElement | null;
      const host = target?.closest<HTMLElement>('[data-cursor]') ?? null;
      const mode =
        host?.dataset.cursor ??
        (target?.closest('input,textarea') ? 'text' : target?.closest('a,button,[role="button"]') ? 'link' : '');
      setMode(mode, host?.dataset.cursorLabel ?? '');

      const m = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (m !== magnet) resetMagnet();
      if (m) {
        magnet = m;
        const r = m.getBoundingClientRect();
        const strength = Number(m.dataset.magnetic) || 0.3;
        gsap.to(m, { x: (e.clientX - (r.left + r.width / 2)) * strength, y: (e.clientY - (r.top + r.height / 2)) * strength, duration: 0.5, ease: 'power3.out' });
      }
    };
    const onDown = () => el.classList.add('down');
    const onUp = () => el.classList.remove('down');
    const onLeave = () => {
      el.style.opacity = '0';
      resetMagnet();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="cur" ref={root} aria-hidden="true">
      <div className="cur-ring" ref={ring}>
        <span ref={label} />
      </div>
      <div className="cur-dot" ref={dot} />
    </div>
  );
}
