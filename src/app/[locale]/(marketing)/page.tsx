import type { Metadata } from 'next';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { KashmirJourney } from '@/components/KashmirJourney';
import { seasonKeys, stopKeys } from '@/data/kashmirPhotos';
import { AppConfig } from '@/utils/AppConfig';

type IndexPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: IndexPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'JourneyPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function Index(props: IndexPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const availableSeasons = seasonKeys.filter((season) =>
    stopKeys.every((stop) => {
      const base = join(process.cwd(), 'public', 'destinations', stop, season);
      return ['.webp', '.avif', '-mobile.webp', '-mobile.avif'].every((suffix) => existsSync(`${base}${suffix}`));
    }),
  );

  return <KashmirJourney siteName={AppConfig.name} availableSeasons={availableSeasons} />;
}
