import HomeClient from '@/components/HomeClient';
import { homeGraph, ld } from '@/components/jsonld';

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(homeGraph()) }} />
      <HomeClient />
    </>
  );
}
