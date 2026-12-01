# Nexora.Ads

Сайт веб-студии NexoraWeb.

- **Сайт:** https://nexoraads.online
- **Бэкенд:** Google Apps Script (заявки и отзывы на почту)

## Структура

| Папка | Описание |
|-------|----------|
| `web/` | Next.js → GitHub Pages |
| `studio/` | Нова інтерактивна версія сайту (Next.js 15, Three.js, GSAP) — окремий проєкт, у збірку `web/` і на живий сайт не потрапляє; розгортається окремо (Vercel) |
| `google-apps-script/` | Таблица + Gmail + модерация отзывов |

## Как работает

1. **Заявка** — форма на сайте → Google Apps Script → письмо на почту
2. **Отзыв** — форма → письмо с кнопками **Принять / Отклонить** → отзыв на сайте

Сайт обращается к GAS **напрямую** (без Render). URL и секрет в `web/public/js/nexora-config.js`.

## Деплой сайта

GitHub → Settings → Pages → Source: **GitHub Actions**

```bash
cd web && npm install && npm run build
```

Готовий статичний сайт (`web/out/`) також лежить у корені репозиторію — його збирає GitHub Action.

### Hostinger

Це **статичний** сайт (`output: 'export'` у `web/next.config.mjs`). Node.js-режим Hostinger для Next.js
підміняє `output` на `standalone`, тому `out/` не створюється, а збірка падає з
«No output directory found». Тому Hostinger **не збирає** `main`: GitHub Action після кожної збірки
публікує готовий сайт у гілку `hostinger-static` (папка `dist/` + мінімальний `package.json`),
а Hostinger автоматично розгортає саме цю гілку (Output directory = `dist`, Application type = Vite).
Не перемикайте автодеплой Hostinger назад на `main`.

## Настройка Google Apps Script

См. `google-apps-script/README.md`
