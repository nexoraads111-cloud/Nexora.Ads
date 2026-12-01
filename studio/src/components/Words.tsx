import type { ElementType } from 'react';

/** Разбивает текст на слова в масках: каждое слово можно выезжать снизу отдельно. */
export function Words({ text, em }: { text: string; em?: boolean }) {
  const words = text.split(' ').filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <span className="mask">
            <span className={em ? 'wi em' : 'wi'}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </>
  );
}

/** Для текстов, где слова проявляются по прокрутке (манифест). */
export function ScrubWords({ text, as: Tag = 'p', className }: { text: string; as?: ElementType; className?: string }) {
  const words = text.split(' ').filter(Boolean);
  return (
    <Tag className={className}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <span className="mw">{w}</span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
