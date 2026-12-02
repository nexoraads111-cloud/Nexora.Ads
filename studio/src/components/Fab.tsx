'use client';

import { useEffect, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { useStudio } from './studio-context';

/** Плавающая кнопка «Почати проєкт» для телефонов: появляется после первого экрана и прячется у формы. */
export default function Fab() {
  const { t, lang, go } = useStudio();
  const [show, setShow] = useState(false);

  // При смене языка разделы пересоздаются, поэтому триггер строим заново
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: '#top',
      start: 'bottom 30%',
      endTrigger: '#contact',
      end: 'top 70%',
      onToggle: (self) => setShow(self.isActive),
    });
    return () => st.kill();
  }, [lang]);

  return (
    <a className={`fab${show ? ' on' : ''}`} href="#contact" onClick={go('#contact')} tabIndex={show ? 0 : -1} aria-hidden={!show}>
      {t.nav.start}
      <i>→</i>
    </a>
  );
}
