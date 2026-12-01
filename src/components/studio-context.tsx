'use client';

import { createContext, useContext, useEffect, useLayoutEffect, type MouseEvent } from 'react';
import type { Dict, Lang } from '@/lib/content';
import type { SiteData } from '@/lib/site-data';

export type CaseOrigin = { x: number; y: number };

export type Studio = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
  data: SiteData;
  /** Загрузчик открылся: можно запускать вступительные анимации */
  ready: boolean;
  /** Пользователь просит поменьше движения */
  reduced: boolean;
  scrollTo: (target: string | HTMLElement | number) => void;
  /** Обработчик клика для якорных ссылок: плавная прокрутка вместо прыжка */
  go: (selector: string) => (e: MouseEvent) => void;
  /** Блокировка прокрутки (меню, окно кейса) */
  lock: (locked: boolean) => void;
  openCase: (index: number, origin: CaseOrigin) => void;
};

export const StudioContext = createContext<Studio | null>(null);

export function useStudio(): Studio {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('StudioContext отсутствует');
  return ctx;
}

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
