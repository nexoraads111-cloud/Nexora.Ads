'use client';

import { useEffect, useState } from 'react';
import LeadForm from '@/components/LeadForm';
import { TELEGRAM_URL } from '@/components/jsonld';

/**
 * Продающие блоки Sajtor: тексты первого экрана, окно заказа, «что входит», мобильная панель.
 * Только то, что уже есть в данных сайта: цены из услуг, контакты, обещания из формы заявки.
 * Форма заявки — components/LeadForm.js (отправка и защита от спама — components/leadClient.js).
 */

const PHONE_TEL = 'tel:+380995228560';

export const sales = {
  uk: {
    badge: 'Від €100 · відповідь протягом дня',
    h1a: 'Сайти, які продають',
    h1b: 'ваші послуги онлайн.',
    sub: 'Лендинги, сайти компаній, інтернет-магазини й редизайн. Чітка структура, швидке завантаження й зручність на телефоні — відвідувач одразу бачить, що ви пропонуєте і як замовити.',
    primary: 'Замовити сайт',
    prices: 'Дивитись ціни',
    callLabel: 'Або зателефонуйте:',
    quoteTitle: 'Отримайте розрахунок',
    quoteLead: 'Залиште контакт — відповімо особисто протягом дня.',
    quoteBtn: 'Отримати розрахунок',
    quoteNote: 'Без нав’язливих дзвінків.',
    msgOptional: 'Опис проєкту (необов’язково)',
    modalTitle: 'Замовити сайт',
    modalLead: 'Коротко опишіть задачу — відповімо особисто протягом дня.',
    okTitle: 'Дякуємо! Заявку отримано.',
    okText: 'Відповімо особисто протягом дня.',
    okAgain: 'Надіслати ще одну',
    err: 'Не вдалося надіслати. Напишіть на пошту або зателефонуйте — контакти нижче.',
    noMsg: '(без опису)',
    priceKicker: 'Ціни',
    priceTitle: 'Оберіть формат — ціна зрозуміла одразу',
    priceLead: 'Ціни вказано «від». Точну вартість підкажемо після короткого обговорення задачі.',
    helpTitle: 'Не знаєте, що обрати?',
    helpText: 'Опишіть задачу — підкажемо формат під ваш бюджет.',
    helpBtn: 'Обговорити проєкт',
    helpTg: 'Написати в Telegram',
    worksTitle: 'Наші роботи',
    call: 'Зателефонувати',
  },
  en: {
    badge: 'From €100 · reply within a day',
    h1a: 'Websites that sell',
    h1b: 'your services online.',
    sub: 'Landing pages, company sites, online stores and redesigns. A clear structure, fast loading and a phone-friendly layout — visitors see right away what you offer and how to order.',
    primary: 'Order a website',
    prices: 'See prices',
    callLabel: 'Or call us:',
    quoteTitle: 'Get a quote',
    quoteLead: 'Leave your contact — we reply personally within a day.',
    quoteBtn: 'Get a quote',
    quoteNote: 'No spammy follow-up calls.',
    msgOptional: 'Project description (optional)',
    modalTitle: 'Order a website',
    modalLead: 'Briefly describe the task — we reply personally within a day.',
    okTitle: 'Thank you! Request received.',
    okText: 'We will reply personally within a day.',
    okAgain: 'Send another',
    err: 'Could not send. Email or call us — contacts are below.',
    noMsg: '(no description)',
    priceKicker: 'Pricing',
    priceTitle: 'Pick a format — the price is clear upfront',
    priceLead: 'Prices are “from”. We confirm the exact cost after a short chat about your task.',
    helpTitle: 'Not sure what to pick?',
    helpText: 'Describe your task — we will suggest a format for your budget.',
    helpBtn: 'Discuss the project',
    helpTg: 'Message on Telegram',
    worksTitle: 'Our work',
    call: 'Call us',
  },
  sk: {
    badge: 'Od €100 · odpoveď do jedného dňa',
    h1a: 'Weby, ktoré predávajú',
    h1b: 'vaše služby online.',
    sub: 'Landing pages, firemné weby, online obchody a redizajn. Jasná štruktúra, rýchle načítanie a pohodlie na telefóne — návštevník hneď vidí, čo ponúkate a ako objednať.',
    primary: 'Objednať web',
    prices: 'Pozrieť ceny',
    callLabel: 'Alebo zavolajte:',
    quoteTitle: 'Získajte kalkuláciu',
    quoteLead: 'Zanechajte kontakt — odpovieme osobne do jedného dňa.',
    quoteBtn: 'Získať kalkuláciu',
    quoteNote: 'Bez dotieravých telefonátov.',
    msgOptional: 'Popis projektu (nepovinné)',
    modalTitle: 'Objednať web',
    modalLead: 'Stručne opíšte zadanie — odpovieme osobne do jedného dňa.',
    okTitle: 'Ďakujeme! Dopyt sme prijali.',
    okText: 'Odpovieme osobne do jedného dňa.',
    okAgain: 'Odoslať ďalší',
    err: 'Nepodarilo sa odoslať. Napíšte e-mail alebo zavolajte — kontakty sú nižšie.',
    noMsg: '(bez popisu)',
    priceKicker: 'Ceny',
    priceTitle: 'Vyberte formát — cena je jasná hneď',
    priceLead: 'Ceny sú uvedené „od“. Presnú cenu povieme po krátkom rozhovore o zadaní.',
    helpTitle: 'Neviete, čo vybrať?',
    helpText: 'Opíšte zadanie — poradíme formát podľa vášho rozpočtu.',
    helpBtn: 'Prediskutovať projekt',
    helpTg: 'Napísať na Telegram',
    worksTitle: 'Naše práce',
    call: 'Zavolať',
  },
};

/** Окно заявки поверх страницы: кнопки «Замовити» открывают его сразу, без прокрутки вниз. */
export function OrderModal({ t, s, lang, open, type, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop sx-modal" onClick={onClose}>
      <div
        className="support-modal sx-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={s.modalTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-x" onClick={onClose} aria-label={t.close}>
          ×
        </button>
        <h3>{s.modalTitle}</h3>
        <p>{s.modalLead}</p>
        <LeadForm t={t} s={s} lang={lang} variant="modal" defaultType={type} onDone={onClose} />
        <a className="sx-modal-call" href={PHONE_TEL}>
          <i className="fa-solid fa-phone" /> {t.phone}
        </a>
      </div>
    </div>
  );
}

/** Что входит в каждый сайт: компактная сетка без картинок. */
export function IncludedGrid({ ex }) {
  return (
    <section className="st-section" id="included">
      <div className="sec-head reveal">
        <span className="kicker">{ex.inclKicker}</span>
        <h2>{ex.inclTitle}</h2>
      </div>
      <ul className="sx-incl">
        {ex.incl.map((it) => (
          <li key={it.title} className="reveal">
            <span className="sx-incl-ico">
              <i className={`fa-solid ${it.icon}`} />
            </span>
            <div>
              <b>{it.title}</b>
              <span>{it.text}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Панель внизу экрана на телефоне: заказать или позвонить одним касанием. */
export function MobileBar({ t, s, onOrder }) {
  // Панель появляется после первого экрана (там своя кнопка «Замовити сайт»), прячется,
  // пока на экране форма заявки или открыта клавиатура, и сдвигает кнопку чата (класс на body).
  const [show, setShow] = useState(false);
  useEffect(() => {
    let formVisible = false;
    let typing = false;
    const update = () => {
      setShow(window.scrollY > window.innerHeight * 0.6 && !formVisible && !typing);
      document.body.classList.toggle('sx-hide-fab', formVisible || typing);
    };
    const panel = document.getElementById('order-panel');
    let io;
    if (panel && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          formVisible = entry.isIntersecting;
          update();
        },
        { threshold: 0.15 },
      );
      io.observe(panel);
    }
    const onFocus = (e) => {
      typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');
      update();
    };
    const onBlur = () => {
      typing = false;
      update();
    };
    window.addEventListener('scroll', update, { passive: true });
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onBlur);
    update();
    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', update);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', onBlur);
      document.body.classList.remove('sx-hide-fab');
    };
  }, []);
  useEffect(() => {
    document.body.classList.toggle('sx-bar-on', show);
    return () => document.body.classList.remove('sx-bar-on');
  }, [show]);

  return (
    <div className={`sx-mobbar ${show ? 'show' : ''}`}>
      <button type="button" className="btn-primary" onClick={onOrder}>
        {t.orderSite}
      </button>
      <a className="sx-tg" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
        <i className="fa-brands fa-telegram" />
      </a>
      <a className="sx-call" href={PHONE_TEL} aria-label={s.call}>
        <i className="fa-solid fa-phone" />
      </a>
    </div>
  );
}
