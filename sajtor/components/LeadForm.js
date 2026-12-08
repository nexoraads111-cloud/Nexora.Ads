'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ui } from '@/components/ui';
import { normalizeContact, submitLead, validateLead, warmUp } from '@/components/leadClient';

/**
 * Форма заявки Sajtor — одна на окно заказа и на блок «Контакты».
 * Короткая: имя, способ связи (e-mail / Telegram / телефон), что нужно. Бюджет и описание — по желанию.
 * Проверка полей и защита от спама: components/leadClient.js.
 */
export default function LeadForm({ t, s, lang, variant, defaultType, onDone }) {
  const u = ui[lang] || ui.uk;
  const uid = useId();
  const isModal = variant === 'modal';
  const [name, setName] = useState('');
  const [method, setMethod] = useState('email');
  const [contact, setContact] = useState('');
  const [type, setType] = useState(defaultType || t.types[0]);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [more, setMore] = useState(false);
  const [hp, setHp] = useState('');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | busy | ok | err | limit
  const nameRef = useRef(null);
  const contactRef = useRef(null);

  useEffect(() => {
    if (defaultType) setType(defaultType);
  }, [defaultType]);

  useEffect(() => {
    if (isModal) {
      nameRef.current?.focus();
      warmUp(); // человек открыл окно заказа — готовим проверку заранее
    }
  }, [isModal]);

  // Ошибки пересчитываются при смене языка и способа связи.
  const compute = (next = {}) => validateLead({ name, method, contact, message, ...next }, u);

  const show = (field) => (touched[field] || errors[field]) && compute()[field];

  const touch = (field) => setTouched((p) => ({ ...p, [field]: true }));

  const pickMethod = (m) => {
    setMethod(m);
    setErrors({});
    window.setTimeout(() => contactRef.current?.focus(), 0);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'busy') return;
    const found = compute();
    if (Object.keys(found).length) {
      setErrors(found);
      setTouched({ name: true, contact: true, message: true });
      if (found.name) nameRef.current?.focus();
      else if (found.contact) contactRef.current?.focus();
      return;
    }
    setStatus('busy');
    const c = normalizeContact(method, contact);
    const res = await submitLead({
      name,
      contact: c.value,
      type,
      budget,
      message: message.trim() || s.noMsg,
      hp,
    });
    if (res.ok) {
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'generate_lead', lead_type: type, lead_channel: method });
      } catch {
        /* аналитика не должна ломать форму */
      }
      setName('');
      setContact('');
      setMessage('');
      setBudget('');
      setMore(false);
      setErrors({});
      setTouched({});
      setStatus('ok');
      if (onDone) window.setTimeout(onDone, 2400);
    } else {
      setStatus(res.reason === 'limit' ? 'limit' : 'err');
    }
  };

  if (status === 'ok') {
    return (
      <div className="lf-ok" role="status">
        <span className="lf-ok-ico" aria-hidden>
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

  const placeholders = { email: u.phEmail, telegram: u.phTelegram, phone: u.phPhone };
  const inputProps = {
    email: { type: 'email', inputMode: 'email', autoComplete: 'email', autoCapitalize: 'none' },
    telegram: { type: 'text', inputMode: 'text', autoComplete: 'off', autoCapitalize: 'none', spellCheck: false },
    phone: { type: 'tel', inputMode: 'tel', autoComplete: 'tel' },
  }[method];
  const nameErr = show('name');
  const contactErr = show('contact');
  const messageErr = show('message');
  const busy = status === 'busy';

  return (
    <form className={`lf ${isModal ? 'lf-modal' : ''}`} onSubmit={onSubmit} onFocus={warmUp} noValidate>
      <div className={`lf-field ${nameErr ? 'bad' : ''}`}>
        <label htmlFor={`${uid}-name`}>{u.fName}</label>
        <input
          ref={nameRef}
          id={`${uid}-name`}
          type="text"
          name="name"
          autoComplete="name"
          placeholder={u.fNamePh}
          maxLength={100}
          value={name}
          aria-invalid={nameErr ? 'true' : undefined}
          aria-describedby={nameErr ? `${uid}-name-e` : undefined}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => touch('name')}
        />
        {nameErr ? (
          <small id={`${uid}-name-e`} className="lf-err" role="alert">
            {nameErr}
          </small>
        ) : null}
      </div>

      <div className={`lf-field ${contactErr ? 'bad' : ''}`}>
        <span className="lf-label" id={`${uid}-via`}>
          {u.fContactVia}
        </span>
        <div className="lf-seg" role="radiogroup" aria-labelledby={`${uid}-via`}>
          {[
            ['email', u.chEmail, 'fa-envelope'],
            ['telegram', u.chTelegram, 'fa-paper-plane'],
            ['phone', u.chPhone, 'fa-phone'],
          ].map(([key, label, icon]) => (
            <label key={key} className={method === key ? 'on' : ''}>
              <input type="radio" name={`${uid}-method`} value={key} checked={method === key} onChange={() => pickMethod(key)} />
              <i className={`fa-solid ${icon}`} aria-hidden />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <input
          ref={contactRef}
          id={`${uid}-contact`}
          name="contact"
          aria-labelledby={`${uid}-via`}
          placeholder={placeholders[method]}
          maxLength={120}
          value={contact}
          aria-invalid={contactErr ? 'true' : undefined}
          aria-describedby={contactErr ? `${uid}-contact-e` : undefined}
          onChange={(e) => setContact(e.target.value)}
          onBlur={() => touch('contact')}
          {...inputProps}
        />
        {contactErr ? (
          <small id={`${uid}-contact-e`} className="lf-err" role="alert">
            {contactErr}
          </small>
        ) : null}
      </div>

      <div className="lf-field">
        <span className="lf-label" id={`${uid}-type`}>
          {u.fType}
        </span>
        <div className="lf-chips" role="radiogroup" aria-labelledby={`${uid}-type`}>
          {t.types.map((x) => (
            <label key={x} className={type === x ? 'on' : ''}>
              <input type="radio" name={`${uid}-type`} value={x} checked={type === x} onChange={() => setType(x)} />
              <span>{x}</span>
            </label>
          ))}
        </div>
      </div>

      <button type="button" className="lf-more" aria-expanded={more} aria-controls={`${uid}-more`} onClick={() => setMore((v) => !v)}>
        <i className={`fa-solid ${more ? 'fa-minus' : 'fa-plus'}`} aria-hidden />
        <span>
          {more ? u.fLess : u.fMore} <em>({u.optional})</em>
        </span>
      </button>

      <div id={`${uid}-more`} className={`lf-extra ${more ? 'open' : ''}`}>
        <div>
          <div className="lf-field">
            <span className="lf-label" id={`${uid}-budget`}>
              {u.fBudget}
            </span>
            <div className="lf-chips" role="radiogroup" aria-labelledby={`${uid}-budget`}>
              {t.budgetOpts.map((x) => (
                <label key={x} className={budget === x ? 'on' : ''}>
                  <input
                    type="radio"
                    name={`${uid}-budget`}
                    value={x}
                    checked={budget === x}
                    onChange={() => setBudget(x)}
                    onClick={() => budget === x && setBudget('')}
                    tabIndex={more ? 0 : -1}
                  />
                  <span>{x}</span>
                </label>
              ))}
            </div>
          </div>
          <div className={`lf-field ${messageErr ? 'bad' : ''}`}>
            <label htmlFor={`${uid}-msg`}>{u.fMessage}</label>
            <textarea
              id={`${uid}-msg`}
              name="message"
              rows={3}
              maxLength={2000}
              placeholder={u.fMessagePh}
              value={message}
              tabIndex={more ? 0 : -1}
              aria-invalid={messageErr ? 'true' : undefined}
              onChange={(e) => setMessage(e.target.value)}
              onBlur={() => touch('message')}
            />
            {messageErr ? (
              <small className="lf-err" role="alert">
                {messageErr}
              </small>
            ) : null}
          </div>
        </div>
      </div>

      {/* Приманка для ботов: человек не видит и не заполняет. */}
      <div className="lf-trap" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
        </label>
      </div>

      {status === 'err' || status === 'limit' ? (
        <p className="lf-fail" role="alert">
          {status === 'limit' ? u.errLimit : s.err}
        </p>
      ) : null}

      <button type="submit" className="btn-primary lf-submit" disabled={busy} aria-busy={busy}>
        {busy ? t.sending : t.sendRequest}
      </button>
      <p className="lf-consent">
        {u.consent} <a href="/privacy/">{u.consentLink}</a>.
      </p>
    </form>
  );
}
