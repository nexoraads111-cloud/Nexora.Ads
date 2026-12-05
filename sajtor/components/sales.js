'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Продающие блоки Sajtor: первый экран с быстрой заявкой, окно заказа, «что входит», мобильная панель.
 * Только то, что уже есть в данных сайта: цены из услуг, контакты, обещания из формы заявки.
 * Заявки уходят тем же каналом, что и форма внизу страницы (window.sendApplication → Google Apps Script).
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
    worksTitle: 'Our work',
    call: 'Call us',
  },
  ru: {
    badge: 'От €100 · ответим в течение дня',
    h1a: 'Сайты, которые продают',
    h1b: 'ваши услуги онлайн.',
    sub: 'Лендинги, сайты компаний, интернет-магазины и редизайн. Чёткая структура, быстрая загрузка и удобство на телефоне — посетитель сразу видит, что вы предлагаете и как заказать.',
    primary: 'Заказать сайт',
    prices: 'Смотреть цены',
    callLabel: 'Или позвоните:',
    quoteTitle: 'Получите расчёт',
    quoteLead: 'Оставьте контакт — ответим лично в течение дня.',
    quoteBtn: 'Получить расчёт',
    quoteNote: 'Без навязчивых звонков.',
    msgOptional: 'Описание проекта (необязательно)',
    modalTitle: 'Заказать сайт',
    modalLead: 'Коротко опишите задачу — ответим лично в течение дня.',
    okTitle: 'Спасибо! Заявка получена.',
    okText: 'Ответим лично в течение дня.',
    okAgain: 'Отправить ещё одну',
    err: 'Не удалось отправить. Напишите на почту или позвоните — контакты ниже.',
    noMsg: '(без описания)',
    priceKicker: 'Цены',
    priceTitle: 'Выберите формат — цена понятна сразу',
    priceLead: 'Цены указаны «от». Точную стоимость подскажем после короткого обсуждения задачи.',
    helpTitle: 'Не знаете, что выбрать?',
    helpText: 'Опишите задачу — подскажем формат под ваш бюджет.',
    helpBtn: 'Обсудить проект',
    worksTitle: 'Наши работы',
    call: 'Позвонить',
  },
};

/** Отправка заявки тем же каналом, что и форма внизу: window.sendApplication (main.js → Google Apps Script). */
async function submitLead(data) {
  if (typeof window === 'undefined' || typeof window.sendApplication !== 'function') return false;
  try {
    const ok = await window.sendApplication(data, null);
    return ok !== false;
  } catch {
    return false;
  }
}

export function QuickForm({ t, s, variant, defaultType, onDone }) {
  const isModal = variant === 'modal';
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [type, setType] = useState(defaultType || t.types[0]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const nameRef = useRef(null);

  useEffect(() => {
    if (defaultType) setType(defaultType);
  }, [defaultType]);

  useEffect(() => {
    if (isModal) nameRef.current?.focus();
  }, [isModal]);

  const options = t.types.includes(type) ? t.types : [type, ...t.types];

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'busy') return;
    if (!name.trim() || !contact.trim()) return;
    setStatus('busy');
    const ok = await submitLead({
      name: name.trim(),
      contact: contact.trim(),
      company: type,
      message: message.trim() || s.noMsg,
    });
    if (ok) {
      setName('');
      setContact('');
      setMessage('');
      setStatus('ok');
      if (onDone) window.setTimeout(onDone, 1800);
    } else {
      setStatus('err');
    }
  };

  if (status === 'ok') {
    return (
      <div className="sx-ok" role="status">
        <span className="sx-ok-ico" aria-hidden>
          <i className="fa-solid fa-check" />
        </span>
        <b>{s.okTitle}</b>
        <span>{s.okText}</span>
        {!isModal ? (
          <button type="button" className="btn-ghost" onClick={() => setStatus('idle')}>
            {s.okAgain}
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form className="sx-form" onSubmit={onSubmit}>
      <label>
        <span>{t.name}</span>
        <input ref={nameRef} name="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        <span>{t.contact}</span>
        <input name="contact" autoComplete="email" required value={contact} onChange={(e) => setContact(e.target.value)} />
      </label>
      <label>
        <span>{t.projectType}</span>
        <select name="type" value={type} onChange={(e) => setType(e.target.value)}>
          {options.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </label>
      {isModal ? (
        <label>
          <span>{s.msgOptional}</span>
          <textarea name="message" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
      ) : null}
      {status === 'err' ? (
        <p className="sx-err" role="alert">
          {s.err}
        </p>
      ) : null}
      <button type="submit" className="btn-primary sx-submit" disabled={status === 'busy'}>
        {status === 'busy' ? t.sending : isModal ? t.sendRequest : s.quoteBtn}
      </button>
      {!isModal ? <small className="sx-note">{s.quoteNote}</small> : null}
    </form>
  );
}

/** Окно заявки поверх страницы: кнопки «Замовити» открывают его сразу, без прокрутки вниз. */
export function OrderModal({ t, s, open, type, onClose }) {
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
        <QuickForm t={t} s={s} variant="modal" defaultType={type} onDone={onClose} />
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
  return (
    <div className="sx-mobbar">
      <button type="button" className="btn-primary" onClick={onOrder}>
        {t.orderSite}
      </button>
      <a className="sx-call" href={PHONE_TEL} aria-label={s.call}>
        <i className="fa-solid fa-phone" />
      </a>
    </div>
  );
}
