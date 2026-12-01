'use client';

import Image from 'next/image';
import { useState } from 'react';

type Props = {
  src: string;
  alt: string;
  name: string;
  sizes: string;
  priority?: boolean;
};

/** Скриншот проекта. Если картинка не загрузилась — аккуратная градиентная заглушка вместо пустоты. */
export default function SafeImg({ src, alt, name, sizes, priority }: Props) {
  const [bad, setBad] = useState(!src);
  if (bad) {
    return (
      <div className="ph" aria-hidden="true">
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      quality={82}
      onError={() => setBad(true)}
      style={{ objectFit: 'cover', objectPosition: 'top center' }}
    />
  );
}
