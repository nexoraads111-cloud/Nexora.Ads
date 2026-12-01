'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, easeInOutExpo } from '@/lib/gsap';
import { DICT, type Lang } from '@/lib/content';
import type { SiteData } from '@/lib/site-data';
import { sceneState } from '@/lib/sceneState';
import { StudioContext, type CaseOrigin, type Studio } from './studio-context';
import Loader from './Loader';
import Cursor from './Cursor';
import Nav from './Nav';
import Hero from './Hero';
import Manifesto from './Manifesto';
import Services from './Services';
import Work from './Work';
import Process from './Process';
import Contact from './Contact';
import CaseOverlay, { type CaseState } from './CaseOverlay';

// Трёхмерная сцена грузится отдельным чанком и только в браузере
const Scene3D = dynamic(() => import('./Scene3D'), { ssr: false });

const SECTIONS = 6;
const pad = (n: number) => String(n + 1).padStart(2, '0');

function detectLang(): Lang | null {
  try {
    const saved = localStorage.getItem('nx-lang');
    if (saved === 'uk' || saved === 'en' || saved === 'ru') return saved;
  } catch {
    /* хранилище недоступно — берём язык браузера */
  }
  const n = (navigator.language || '').toLowerCase();
  if (n.startsWith('uk')) return 'uk';
  if (n.startsWith('ru')) return 'ru';
  return 'en';
}

export default function Experience({ data }: { data: SiteData }) {
  const [lang, setLangState] = useState<Lang>('uk');
  const [reduced, setReduced] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [caseState, setCaseState] = useState<CaseState>(null);

  const t = DICT[lang];
  const lenisRef = useRef<Lenis | null>(null);
  const locks = useRef({ loader: true, ui: 0 });
  const topbar = useRef<HTMLElement>(null);
  const hudRoot = useRef<HTMLDivElement>(null);
  const hudNum = useRef<HTMLElement>(null);
  const hudName = useRef<HTMLSpanElement>(null);
  const hudBar = useRef<HTMLElement>(null);
  const names = useRef<string[]>([]);
  names.current = ['Nexora Ads', t.manifesto.label, t.nav.services, t.nav.work, t.nav.process, t.nav.contact];
  const reducedRef = useRef(false);
  reducedRef.current = reduced;

  const syncLock = useCallback(() => {
    const locked = locks.current.loader || locks.current.ui > 0;
    const l = lenisRef.current;
    if (l) {
      if (locked) l.stop();
      else l.start();
    }
    document.documentElement.style.overflow = locked ? 'hidden' : '';
  }, []);

  const lock = useCallback(
    (v: boolean) => {
      locks.current.ui = Math.max(0, locks.current.ui + (v ? 1 : -1));
      syncLock();
    },
    [syncLock],
  );

  const scrollTo = useCallback((target: string | HTMLElement | number) => {
    let y = window.scrollY;
    if (typeof target === 'number') y = target;
    else if (target === '#top') y = 0;
    else {
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
      if (el) y = el.getBoundingClientRect().top + window.scrollY;
    }
    const l = lenisRef.current;
    if (l) {
      const dist = Math.abs(y - window.scrollY);
      l.scrollTo(y, { duration: Math.min(2.6, 0.9 + dist / 3800), easing: easeInOutExpo, force: true });
    } else {
      window.scrollTo({ top: y, behavior: reducedRef.current ? 'auto' : 'smooth' });
    }
  }, []);

  const go = useCallback(
    (selector: string) => (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      scrollTo(selector);
    },
    [scrollTo],
  );

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('nx-lang', l);
    } catch {
      /* не критично */
    }
  }, []);

  const openCase = useCallback((index: number, origin: CaseOrigin) => setCaseState({ index, origin }), []);
  const closeCase = useCallback(() => setCaseState(null), []);

  // ── Первичная настройка: язык, предпочтения пользователя, адаптивность
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mb = window.matchMedia('(max-width: 900px)');
    const apply = () => {
      sceneState.reduced = rm.matches;
      sceneState.mobile = mb.matches;
      setReduced(rm.matches);
    };
    apply();
    rm.addEventListener('change', apply);
    mb.addEventListener('change', apply);
    const guess = detectLang();
    if (guess) setLangState(guess);
    return () => {
      rm.removeEventListener('change', apply);
      mb.removeEventListener('change', apply);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
  }, [t.htmlLang]);

  // ── Плавная прокрутка (Lenis) + единый кадр для GSAP, Lenis и 3D-сцены
  useEffect(() => {
    let lenis: Lenis | null = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (x: number) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
        smoothWheel: true,
        wheelMultiplier: 0.9,
      });
      lenis.on('scroll', () => ScrollTrigger.update());
      lenisRef.current = lenis;
      syncLock();
    }
    let lastY = window.scrollY;
    const tick = (time: number) => {
      lenis?.raf(time * 1000);
      const y = window.scrollY;
      const max = ScrollTrigger.maxScroll(window) || 1;
      const p = Math.min(1, Math.max(0, y / max));
      sceneState.velocity = y - lastY;
      sceneState.scroll = p;
      lastY = y;
      if (topbar.current) topbar.current.style.transform = `scaleX(${p})`;
      if (hudBar.current) hudBar.current.style.transform = `scaleX(${sceneState.local})`;
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [reduced, syncLock]);

  // ── Отслеживание разделов: какая «сцена» сейчас на экране (меню, HUD, 3D)
  useEffect(() => {
    const paint = (i: number) => {
      sceneState.section = i;
      hudRoot.current?.classList.toggle('off', i === 0);
      if (hudNum.current) hudNum.current.textContent = pad(i);
      if (hudName.current) hudName.current.textContent = names.current[i] ?? '';
      document.querySelectorAll<HTMLElement>('[data-nav]').forEach((a) => a.classList.toggle('on', Number(a.dataset.nav) === i));
    };
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]')).map((el) => {
      const i = Number(el.dataset.scene);
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        refreshPriority: -1,
        onToggle: (self) => {
          if (self.isActive) paint(i);
        },
        onUpdate: (self) => {
          if (sceneState.section === i) sceneState.local = self.progress;
        },
      });
    });
    paint(sceneState.section);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      triggers.forEach((s) => s.kill());
    };
  }, [lang]);

  // Шрифты и картинки меняют высоту страницы — пересчитываем позиции анимаций
  useEffect(() => {
    let alive = true;
    const refresh = () => alive && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener('load', refresh);
    return () => {
      alive = false;
      window.removeEventListener('load', refresh);
    };
  }, []);

  const onSceneReady = useCallback(() => setSceneReady(true), []);

  const onReveal = useCallback(() => {
    locks.current.loader = false;
    syncLock();
    setReady(true);
    if (sceneState.reduced) sceneState.intro = 1;
    else gsap.to(sceneState, { intro: 1, duration: 3.4, ease: 'power3.out' });
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [syncLock]);

  const onLoaderDone = useCallback(() => setLoaderDone(true), []);

  const value = useMemo<Studio>(
    () => ({ lang, setLang, t, data, ready, reduced, scrollTo, go, lock, openCase }),
    [lang, setLang, t, data, ready, reduced, scrollTo, go, lock, openCase],
  );

  return (
    <StudioContext.Provider value={value}>
      <Scene3D onReady={onSceneReady} />
      <div className="vig" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="topbar" aria-hidden="true">
        <i ref={topbar} />
      </div>

      <Nav />

      <main key={lang} id="main">
        <Hero />
        <Manifesto />
        <Services />
        <Work />
        <Process />
        <Contact />
      </main>

      <div className="hud mono off" aria-hidden="true" ref={hudRoot}>
        <b ref={hudNum}>01</b>
        <span>/ {pad(SECTIONS - 1)}</span>
        <span className="bar">
          <i ref={hudBar} />
        </span>
        <span ref={hudName} />
      </div>

      <CaseOverlay state={caseState} onClose={closeCase} />
      <Cursor />
      {!loaderDone && <Loader t={t} sceneReady={sceneReady} reduced={reduced} onReveal={onReveal} onDone={onLoaderDone} />}
    </StudioContext.Provider>
  );
}
