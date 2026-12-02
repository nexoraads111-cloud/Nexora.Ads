'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { BRAND, CONTACT, LANGS } from '@/lib/content';
import { useIsoLayoutEffect, useStudio } from './studio-context';

const MENU_ORIGIN = 'calc(100% - 44px) 44px';

export default function Nav() {
  const { t, lang, setLang, ready, reduced, go, lock, scrollTo } = useStudio();
  const nav = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const [open, setOpen] = useState(false);

  const links = [
    { id: 'services', n: 2, label: t.nav.services },
    { id: 'work', n: 3, label: t.nav.work },
    { id: 'process', n: 4, label: t.nav.process },
    { id: 'contact', n: 5, label: t.nav.contact },
  ];

  // Начальное скрытое состояние до открытия загрузчика
  useIsoLayoutEffect(() => {
    if (reduced) return;
    const el = nav.current;
    if (!el || ready) return;
    gsap.set(el.querySelectorAll('.logo, .nav-links a, .nav-right > *'), { opacity: 0, y: -22 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const el = nav.current;
    if (!el) return;
    gsap.to(el.querySelectorAll('.logo, .nav-links a, .nav-right > *'), {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.07,
      delay: 0.4,
      clearProps: 'transform',
    });
  }, [ready]);

  // Скрываем панель при прокрутке вниз, возвращаем при прокрутке вверх
  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        el.classList.toggle('hide', !openRef.current && self.direction === 1 && y > 320);
      },
    });
    return () => st.kill();
  }, []);

  const toggle = useCallback(
    (next: boolean) => {
      const m = menu.current;
      if (!m || openRef.current === next) return;
      openRef.current = next;
      setOpen(next);
      const closed = `circle(0px at ${MENU_ORIGIN})`;
      const full = `circle(150vmax at ${MENU_ORIGIN})`;
      const items = m.querySelectorAll('.menu-link > span, .menu-foot > *');
      if (next) {
        lock(true);
        nav.current?.classList.remove('hide');
        gsap.killTweensOf([m, items]);
        gsap.set(m, { visibility: 'visible' });
        gsap.fromTo(m, { clipPath: closed }, { clipPath: full, duration: reduced ? 0.01 : 1.05, ease: 'expo.inOut' });
        gsap.fromTo(items, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: reduced ? 0 : 0.35 });
      } else {
        gsap.killTweensOf([m, items]);
        gsap.to(m, {
          clipPath: closed,
          duration: reduced ? 0.01 : 0.8,
          ease: 'expo.inOut',
          onComplete: () => {
            gsap.set(m, { visibility: 'hidden' });
            lock(false);
          },
        });
      }
    },
    [lock, reduced],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openRef.current) toggle(false);
    };
    const onResize = () => {
      if (window.innerWidth > 900 && openRef.current) toggle(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [toggle]);

  const jump = (sel: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (openRef.current) {
      toggle(false);
      // ждём, пока меню полностью закроется и Lenis снова запустится — иначе старт сбросит прокрутку
      window.setTimeout(() => scrollTo(sel), 900);
    } else {
      scrollTo(sel);
    }
  };

  return (
    <>
      <header className="nav" ref={nav}>
        <a className="logo" href="#top" onClick={go('#top')} aria-label={BRAND.full}>
          <i />
          {BRAND.name}
          <span>{BRAND.suffix}</span>
        </a>
        <nav className="nav-links" aria-label="Main">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} data-nav={l.n} onClick={go(`#${l.id}`)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-right">
          <div className="lang" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
          <a className="btn nav-cta" href="#contact" onClick={go('#contact')} data-magnetic="0.25">
            {t.nav.start}
          </a>
          <button
            type="button"
            className="burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => toggle(!openRef.current)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>

      <div className="menu" id="menu" ref={menu} data-lenis-prevent aria-hidden={!open}>
        <nav className="menu-links" aria-label="Menu">
          {links.map((l, i) => (
            <div key={l.id} style={{ overflow: 'hidden' }}>
              <a className="menu-link" href={`#${l.id}`} onClick={jump(`#${l.id}`)} tabIndex={open ? 0 : -1}>
                <span style={{ display: 'block' }}>
                  <small>0{i + 1}</small>
                  {l.label}
                </span>
              </a>
            </div>
          ))}
        </nav>
        <div className="menu-foot">
          <div className="lang" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code)} tabIndex={open ? 0 : -1}>
                {l.label}
              </button>
            ))}
          </div>
          <a href={`mailto:${CONTACT.email}`} tabIndex={open ? 0 : -1}>
            {CONTACT.email}
          </a>
        </div>
      </div>
    </>
  );
}
