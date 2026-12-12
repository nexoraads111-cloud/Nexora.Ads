import { dict } from '@/components/i18n';
import { SAME_AS, pageGraph, ld } from '@/components/jsonld';

const TITLE = 'Контакти';
const DESCRIPTION = 'Контакти Sajtor: email, телефони, форма заявки. Відповідаємо протягом дня. UA · EN · SK.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: 'https://sajtor.com/contact/' },
};

export default function ContactPage() {
  const t = dict.uk;
  return (
    <main className="privacy-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ld(pageGraph({ path: '/contact/', type: 'ContactPage', name: TITLE, description: DESCRIPTION })) }}
      />
      <a href="/">← Sajtor</a>
      <h1>Контакти</h1>
      <p>Напишіть або зателефонуйте — відповідаємо протягом дня. Мови спілкування: українська, англійська, словацька.</p>

      <h2>Зв’язок</h2>
      <ul>
        <li>
          Email: <a href={`mailto:${t.email}`}>{t.email}</a>
        </li>
        <li>
          Телефон: <a href="tel:+380995228560">{t.phone}</a>
        </li>
        <li>
          Телефон: <a href="tel:+421950761194">{t.phone2}</a>
        </li>
        {SAME_AS.map((u) => (
          <li key={u}>
            {u.includes('t.me') ? 'Telegram' : 'Instagram'}:{' '}
            <a href={u} rel="me noopener" target="_blank">
              {u.replace('https://', '')}
            </a>
          </li>
        ))}
      </ul>

      <h2>Де ми</h2>
      <p>Братислава, Словаччина. Працюємо онлайн по всій Європі.</p>

      <h2>Замовити сайт</h2>
      <p>
        Заповніть форму заявки на головній сторінці — вона одразу потрапляє до нас: <a href="/#contact">залишити заявку</a>.
      </p>

      <p>
        <a href="/about/">{t.nav.about}</a> · <a href="/privacy/">{t.privacy}</a>
      </p>
      <p>© {new Date().getFullYear()} Sajtor</p>
    </main>
  );
}
