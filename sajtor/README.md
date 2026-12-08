# Sajtor — сайт веб-студии (sajtor.com)

Копия прежнего сайта студии (без 3D), переименованная в Sajtor и очищенная от рекламных текстов.
Исходный сайт nexoraads.online (папка `web/`) не затронут.

- Next.js 14, статический экспорт (`output: 'export'`), 3 языка UA / EN / SK.
- Услуги, цены и портфолио приходят из приложения Nexora Control; если оно недоступно, показываются данные из `components/i18n.js`.
  Рекламные позиции из приложения на сайт не попадают.
- Заявки и отзывы уходят через Google Apps Script (`public/js/nexora-config.js`), как и на прежнем сайте.
- Первый экран показывает скриншоты реальных проектов (`components/PremiumSite.js`).

## Запуск

```bash
npm install
npm run dev     # разработка
npm run build   # статическая сборка в out/
```

Развёртывание: Vercel, Root Directory = `sajtor`.
