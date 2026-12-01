'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { Words } from './Words';
import SafeImg from './SafeImg';
import { useStudio, type CaseOrigin } from './studio-context';

export type CaseState = { index: number; origin: CaseOrigin } | null;

export default function CaseOverlay({ state, onClose }: { state: CaseState; onClose: () => void }) {
  const { t, data, lock, reduced } = useStudio();
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = useRef<NonNullable<CaseState> | null>(null);
  const wasOpen = useRef(false);
  const opener = useRef<Element | null>(null);
  if (state) last.current = state;

  const shown = last.current;
  const project = shown ? data.projects[shown.index] : undefined;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const radius = Math.hypot(window.innerWidth, window.innerHeight) + 40;
    if (state) {
      wasOpen.current = true;
      opener.current = document.activeElement;
      lock(true);
      el.scrollTop = 0;
      const { x, y } = state.origin;
      gsap.killTweensOf(el);
      gsap.set(el, { visibility: 'visible' });
      gsap.fromTo(el, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: reduced ? 0.01 : 1.1, ease: 'expo.inOut' });
      if (!reduced) {
        gsap.fromTo(el.querySelectorAll('.case-title .wi'), { yPercent: 118 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.05, delay: 0.5 });
        gsap.fromTo(el.querySelector('.case-frame'), { yPercent: 12, opacity: 0, scale: 0.94 }, { yPercent: 0, opacity: 1, scale: 1, duration: 1.4, ease: 'expo.out', delay: 0.6 });
        gsap.fromTo(el.querySelector('.case-row'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: 0.8 });
      }
      window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 60);
    } else if (wasOpen.current) {
      wasOpen.current = false;
      const o = last.current?.origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      gsap.killTweensOf(el);
      gsap.to(el, {
        clipPath: `circle(0px at ${o.x}px ${o.y}px)`,
        duration: reduced ? 0.01 : 0.85,
        ease: 'expo.inOut',
        onComplete: () => {
          gsap.set(el, { visibility: 'hidden' });
          lock(false);
          (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, onClose]);

  const text = project ? (project.text ?? t.work.texts[project.name.toUpperCase()] ?? '') : '';

  return (
    <div className="case" ref={root} data-lenis-prevent role="dialog" aria-modal="true" aria-label={project?.name ?? 'Project'} aria-hidden={!state}>
      <button type="button" className="btn btn-ghost case-close" ref={closeBtn} onClick={onClose} tabIndex={state ? 0 : -1}>
        {t.work.close} ✕
      </button>
      {project && (
        <div className="case-inner">
          <h2 className="case-title">
            <Words text={project.name} />
          </h2>
          <div className="case-frame">
            <SafeImg key={project.key} src={project.img} alt={`${project.name} — ${t.work.type}`} name={project.name} sizes="100vw" />
          </div>
          <div className="case-row">
            {text && <p>{text}</p>}
            {project.href && (
              <a className="btn" href={project.href} target="_blank" rel="noopener noreferrer" tabIndex={state ? 0 : -1}>
                {t.work.open}
                <i>↗</i>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
