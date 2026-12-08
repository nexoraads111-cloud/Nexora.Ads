/**
 * Отправка заявок с сайта: проверка полей и защита от спама на стороне браузера.
 *
 * Слои защиты:
 *  1. скрытое поле-приманка (человек его не видит) — если заполнено, заявка тихо отбрасывается;
 *  2. проверка контакта (email / Telegram / телефон) и ограничение числа ссылок в описании;
 *  3. местные лимиты: не больше 3 заявок за 15 минут и 6 за сутки с одного браузера, повтор той же заявки не уходит;
 *  4. одноразовый токен от приложения Nexora Control с небольшой «задачей» для браузера (proof-of-work):
 *     бот без браузера не может отправить заявку, а человек ничего не замечает;
 *  5. тот же токен и лимиты проверяются на сервере (app.nexoraads.online/api/public/leads).
 */

const TOKEN_URL = 'https://app.nexoraads.online/api/public/lead-token';
const LS_KEY = 'sj_leads_v1';
const MIN_TOKEN_AGE_MS = 2700; // сервер не принимает токен моложе ~2.5 с: человек столько и заполняет форму
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Приводит контакт к виду, который понимает приложение; возвращает { ok, value }. */
export function normalizeContact(method, raw) {
  const v = String(raw || '').trim();
  if (method === 'email') {
    return EMAIL_RE.test(v) && v.length <= 200 ? { ok: true, value: v.toLowerCase() } : { ok: false };
  }
  if (method === 'telegram') {
    const link = v.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/@?([A-Za-z0-9_]{4,32})\/?$/i);
    if (link) return { ok: true, value: `@${link[1]}` };
    const handle = v.match(/^@?([A-Za-z0-9_]{4,32})$/);
    return handle ? { ok: true, value: `@${handle[1]}` } : { ok: false };
  }
  if (method === 'phone') {
    const digits = v.replace(/\D/g, '');
    return /^\+?[\d\s().-]{6,}$/.test(v) && digits.length >= 7 && digits.length <= 15 ? { ok: true, value: v } : { ok: false };
  }
  return { ok: false };
}

export function countLinks(text) {
  return (String(text || '').match(/https?:\/\/|www\./gi) || []).length;
}

/** Проверка полей формы. Возвращает объект ошибок: { name?, contact?, message? } (пустой — всё в порядке). */
export function validateLead({ name, method, contact, message }, ui) {
  const errors = {};
  if (String(name || '').trim().length < 2) errors.name = ui.errName;
  const c = normalizeContact(method, contact);
  if (!c.ok) errors.contact = method === 'email' ? ui.errEmail : method === 'telegram' ? ui.errTelegram : ui.errPhone;
  if (countLinks(message) > 2) errors.message = ui.errLinks;
  return errors;
}

// ---------- местные лимиты ----------
function readLog() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(LS_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => x && typeof x.t === 'number') : [];
  } catch {
    return [];
  }
}
function writeLog(list) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(list.slice(-20)));
  } catch {
    /* ignore */
  }
}
function fingerprint(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i += 1) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h);
}

// ---------- токен и proof-of-work ----------
let tokenPromise = null;

function leadingZeroBits(bytes) {
  let bits = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    if (b === 0) {
      bits += 8;
      continue;
    }
    bits += Math.clz32(b) - 24;
    break;
  }
  return bits;
}

async function solvePow(token, bits) {
  if (!window.crypto?.subtle) return null;
  const enc = new TextEncoder();
  for (let n = 0; n < 4000000; n += 1) {
    const digest = new Uint8Array(await window.crypto.subtle.digest('SHA-256', enc.encode(`${token}:${n}`)));
    if (leadingZeroBits(digest) >= bits) return String(n);
    if (n % 300 === 299) await new Promise((r) => window.setTimeout(r, 0)); // не подвешиваем страницу
  }
  return null;
}

async function fetchToken() {
  const res = await fetch(TOKEN_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('token_http');
  const json = await res.json();
  if (!json || typeof json.token !== 'string') throw new Error('token_format');
  const issuedAt = Date.now();
  const pw = await solvePow(json.token, Number(json.bits) || 0);
  return { token: json.token, pw, issuedAt };
}

/** Заранее просит у приложения токен (вызывается, когда человек начал заполнять форму). */
export function warmUp() {
  if (typeof window === 'undefined') return;
  if (!tokenPromise) tokenPromise = fetchToken().catch(() => null);
}

const sleep = (ms) => new Promise((r) => window.setTimeout(r, ms));

async function waitForSender() {
  for (let i = 0; i < 40; i += 1) {
    if (typeof window.sendApplication === 'function') return true;
    await sleep(100);
  }
  return false;
}

/**
 * Отправляет заявку. Возвращает { ok: true } или { ok: false, reason: 'limit' | 'send' }.
 * data: { name, contact, type, budget, message, hp }
 */
export async function submitLead(data) {
  // 1. Приманка: бот заполнил скрытое поле — делаем вид, что всё хорошо.
  if (String(data.hp || '').trim() !== '') return { ok: true, silent: true };

  const now = Date.now();
  const log = readLog().filter((x) => now - x.t < 24 * 3600 * 1000);
  const fp = fingerprint(`${data.contact}|${data.message || ''}|${data.type || ''}`);

  // 2. Та же заявка только что уже ушла — повторно не отправляем.
  if (log.some((x) => x.f === fp && now - x.t < 10 * 60 * 1000)) return { ok: true, dup: true };

  // 3. Лимиты с одного браузера.
  const recent = log.filter((x) => now - x.t < 15 * 60 * 1000).length;
  if (recent >= 3 || log.length >= 6) return { ok: false, reason: 'limit' };

  // 4. Токен: ждём не дольше 9 секунд; без токена заявка всё равно уходит резервным каналом.
  warmUp();
  const tk = await Promise.race([tokenPromise, sleep(9000).then(() => null)]);
  if (tk && now - tk.issuedAt < MIN_TOKEN_AGE_MS) await sleep(MIN_TOKEN_AGE_MS - (now - tk.issuedAt));

  if (!(await waitForSender())) return { ok: false, reason: 'send' };

  let ok = false;
  try {
    window.__nxLeadStatus = undefined;
    ok =
      (await window.sendApplication(
        {
          name: String(data.name).trim(),
          contact: data.contact,
          company: data.type,
          budget: data.budget || '',
          message: String(data.message || '').trim(),
          hp: '',
          tk: tk?.token || '',
          pw: tk?.pw || '',
          quiet: true,
        },
        null,
      )) !== false;
  } catch {
    ok = false;
  }
  tokenPromise = null; // токен одноразовый: следующая заявка запросит новый

  if (!ok) return { ok: false, reason: window.__nxLeadStatus === 429 ? 'limit' : 'send' };
  writeLog([...log, { t: Date.now(), f: fp }]);
  return { ok: true };
}
