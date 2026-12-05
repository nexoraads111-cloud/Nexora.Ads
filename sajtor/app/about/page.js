import { dict } from '@/components/i18n';
import { servicesList, pageGraph, ld } from '@/components/jsonld';

const TITLE = 'Про нас';
const DESCRIPTION =
  'Sajtor — веб-студія: лендинги, бізнес-сайти та інтернет-магазини. Працюємо онлайн по всій Європі, українською, англійською та російською.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: 'https://sajtor.com/about/' },
};

export default function AboutPage() {
  const t = dict.uk;
  const services = servicesList();
  return (
    <main className="privacy-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ld(pageGraph({ path: '/about/', type: 'AboutPage', name: TITLE, description: DESCRIPTION })) }}
      />
      <a href="/">← Sajtor</a>
      <h1>Про Sajtor</h1>
      <p>
        Sajtor — веб-студія. Створюємо лендинги, бізнес-сайти та інтернет-магазини: сучасний дизайн, швидке завантаження
        та продумана структура. Працюємо онлайн по всій Європі (Словаччина, Україна та інші країни), спілкуємось
        українською, англійською та російською.
      </p>

      <h2>Чому обирають наш підхід</h2>
      <ul>
        {t.why.map((w) => (
          <li key={w.title}>
            <strong>{w.title}.</strong> {w.text}
          </li>
        ))}
      </ul>

      <h2>Що ми робимо</h2>
      <ul>
        {services.map((s) => (
          <li key={s.slug}>
            <strong>{s.name}</strong> — {s.description} Від €{s.price}.
          </li>
        ))}
      </ul>

      <h2>Де ми</h2>
      <p>Братислава, Словаччина. Працюємо дистанційно.</p>

      <p>
        <a href="/contact/">Зв’язатися з нами</a> · <a href="/privacy/">{t.privacy}</a>
      </p>
      <p>© {new Date().getFullYear()} Sajtor</p>
    </main>
  );
}
