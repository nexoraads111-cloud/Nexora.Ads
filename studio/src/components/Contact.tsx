'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap, setupReveals } from '@/lib/gsap';
import { CONTACT } from '@/lib/content';
import { Words } from './Words';
import { useServiceRows } from './Services';
import { useIsoLayoutEffect, useStudio } from './studio-context';

const LEADS_URL = process.env.NEXT_PUBLIC_LEADS_URL ?? 'https://app.nexoraads.online/api/public/leads';

type Status = 'idle' | 'need' | 'sending' | 'ok' | 'err';

export default function Contact() {
  const { t, reduced, scrollTo } = useStudio();
  const rows = useServiceRows();
  const root = useRef<HTMLElement>(null);
  const [type, setType] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      setupReveals(el, reduced);
      // Огромное слово внизу «поднимается» из-под края страницы
      gsap.fromTo(
        '.wordmark',
        { yPercent: 38 },
        { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top 100%', end: 'bottom bottom', scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    const pick = (e: Event) => {
      const v = (e as CustomEvent<string>).detail;
      if (typeof v === 'string') setType(v);
    };
    window.addEventListener('nx:pick', pick);
    return () => window.removeEventListener('nx:pick', pick);
  }, []);

  const copyMail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${CONTACT.email}`;
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') ?? '').trim();
    const contact = String(f.get('contact') ?? '').trim();
    const message = String(f.get('message') ?? '').trim();
    if (!name || !contact || message.length < 3) {
      setStatus('need');
      return;
    }
    setStatus('sending');
    try {
      // Заявка уходит прямо в приложение Nexora Control (раздел «Клиенты»), домен сайта разрешён там по CORS
      const res = await fetch(LEADS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          contact,
          message,
          siteType: type || undefined,
          budget: budget || undefined,
          hp: String(f.get('website') ?? ''),
        }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      setStatus('ok');
    } catch {
      setStatus('err');
    }
  };

  const msg = status === 'need' ? t.contact.need : status === 'err' ? t.contact.err : status === 'sending' ? t.contact.sending : '';
  const types = [...rows.map((r) => r.title), t.contact.other];

  return (
    <section className="ct" id="contact" data-scene="5" ref={root}>
      <span className="label" data-fade="0">
        {t.contact.label}
      </span>
      <h2 className="ct-title">
        <span className="line" data-words>
          <Words text={t.contact.l1} />
        </span>
        <span className="line" data-words>
          <Words text={t.contact.l2} em />
        </span>
      </h2>

      <div className="ct-grid">
        <div className="ct-side" data-fade="0.1">
          <p className="ct-lead">{t.contact.lead}</p>
          <dl className="ct-links">
            <div>
              <dt className="mono">{t.contact.mail}</dt>
              <dd>
                <button type="button" onClick={copyMail} data-cursor="link">
                  {CONTACT.email}
                </button>
                {copied && <span className="copied">{t.contact.copied}</span>}
              </dd>
            </div>
            <div>
              <dt className="mono">{t.contact.phone}</dt>
              <dd>
                {CONTACT.phones.map((p) => (
                  <div key={p}>
                    <a href={`tel:${p.replace(/\s+/g, '')}`}>{p}</a>
                  </div>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        {status === 'ok' ? (
          <div className="done" role="status">
            <h3>{t.contact.ok}</h3>
            <button type="button" className="btn btn-ghost" style={{ justifySelf: 'start' }} onClick={() => setStatus('idle')}>
              {t.contact.again}
            </button>
          </div>
        ) : (
          <form className="form" onSubmit={submit} noValidate data-fade="0.2">
            <label className="fld">
              <span>{t.contact.name}</span>
              <input name="name" type="text" autoComplete="name" maxLength={80} required />
            </label>
            <label className="fld">
              <span>{t.contact.contact}</span>
              <input name="contact" type="text" autoComplete="email" maxLength={120} required />
            </label>
            <fieldset className="fld">
              <legend>{t.contact.type}</legend>
              <div className="chips">
                {types.map((x) => (
                  <button key={x} type="button" className="chip" aria-pressed={type === x} onClick={() => setType(type === x ? '' : x)}>
                    {x}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="fld">
              <legend>{t.contact.budget}</legend>
              <div className="chips">
                {t.contact.budgets.map((x) => (
                  <button key={x} type="button" className="chip" aria-pressed={budget === x} onClick={() => setBudget(budget === x ? '' : x)}>
                    {x}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="fld">
              <span>{t.contact.message}</span>
              <textarea name="message" rows={3} maxLength={1500} required />
            </label>
            <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="form-foot">
              <button type="submit" className="btn submit" disabled={status === 'sending'} data-magnetic="0.2">
                {status === 'sending' ? t.contact.sending : t.contact.send}
                <i>→</i>
              </button>
              <p className={`form-msg${status === 'err' || status === 'need' ? ' err' : ''}`} role="status" aria-live="polite">
                {msg}
              </p>
            </div>
          </form>
        )}
      </div>

      <footer className="footer">
        <div className="footer-row mono">
          <span suppressHydrationWarning>{t.footer.rights}</span>
          <a href={CONTACT.privacyUrl} target="_blank" rel="noopener noreferrer">
            {t.footer.privacy}
          </a>
          <button type="button" onClick={() => scrollTo(0)}>
            {t.footer.top} ↑
          </button>
        </div>
        <span className="wordmark" aria-hidden="true">
          SAJTOR
        </span>
      </footer>
    </section>
  );
}
