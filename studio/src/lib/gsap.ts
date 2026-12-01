import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;
export function setupGsap() {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}
setupGsap();

export { gsap, ScrollTrigger };

export const easeInOutExpo = (x: number): number =>
  x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;

/**
 * Проигрывает анимацию один раз, когда элемент входит в зону видимости.
 * Срабатывает и в том случае, если страница уже прокручена дальше (смена языка, перезагрузка).
 */
export function onceIn(trigger: Element, start: string, play: () => void): ScrollTrigger {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    play();
  };
  return ScrollTrigger.create({
    trigger,
    start,
    onEnter: go,
    onRefresh: (self) => {
      if (self.scroll() > self.start) go();
    },
  });
}

/**
 * Единые проявления текста и блоков:
 * [data-words] — слова выезжают из масок, [data-fade] — блок мягко поднимается (значение — задержка).
 */
export function setupReveals(root: HTMLElement, reduced: boolean): void {
  if (reduced) return;
  root.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
    const words = el.querySelectorAll<HTMLElement>('.wi');
    gsap.set(words, { yPercent: 118, rotate: 3 });
    onceIn(el, 'top 88%', () => {
      gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.4, ease: 'expo.out', stagger: 0.06 });
    });
  });
  root.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
    gsap.set(el, { opacity: 0, y: 44 });
    const delay = Number(el.dataset.fade) || 0;
    onceIn(el, 'top 93%', () => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.3, ease: 'expo.out', delay });
    });
  });
}
