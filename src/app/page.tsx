import Experience from '@/components/Experience';
import { getSiteData } from '@/lib/site-data';

// Данные из приложения Nexora Control обновляются раз в пару минут, остальное отдаётся статикой.
export const revalidate = 120;

export default async function Page() {
  const data = await getSiteData();
  return <Experience data={data} />;
}
