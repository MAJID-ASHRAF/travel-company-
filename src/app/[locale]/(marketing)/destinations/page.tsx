import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/libs/I18nNavigation';
import { destinations } from '@/data/travel';

export function generateMetadata(): Metadata {
  return { title: 'Destinations | Avenue Travel', description: 'Discover journeys across Europe, Asia, Africa and the Americas.' };
}

export default async function DestinationsPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  return (
    <div className="py-6 sm:py-10">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d8069]">Choose a place</p>
        <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">Destinations that stay with you</h1>
      </header>
      <div className="mt-7 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-6">
        {destinations.map((destination) => (
          <Link key={destination.slug} href={`/destinations/${destination.slug}/`} className="group relative overflow-hidden rounded-[28px]">
            <img className="h-[360px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[420px]" src={destination.image} alt={destination.name} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute right-0 bottom-0 left-0 p-5 text-white sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em]">{destination.region}</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{destination.name}</h2>
              <p className="mt-2 text-sm text-white/85">{destination.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
