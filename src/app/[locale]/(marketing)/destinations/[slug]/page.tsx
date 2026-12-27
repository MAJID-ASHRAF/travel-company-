import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/libs/I18nNavigation';
import { routing } from '@/libs/I18nRouting';
import { destinations, tours } from '@/data/travel';

type DestinationPageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => destinations.map((destination) => ({ locale, slug: destination.slug })));
}

export async function generateMetadata(props: DestinationPageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const destination = destinations.find((item) => item.slug === slug);
  return destination
    ? { title: `${destination.name} Tours | Avenue Travel`, description: destination.description }
    : { title: 'Destination not found' };
}

export default async function DestinationPage(props: DestinationPageProps) {
  const { locale, slug } = await props.params;
  setRequestLocale(locale);
  const destination = destinations.find((item) => item.slug === slug);
  if (!destination) notFound();
  const relatedTours = tours.filter((tour) => tour.destination === destination.name);

  return (
    <article className="py-5 sm:py-8">
      <Link href="/destinations/" className="text-sm font-bold text-slate-500 hover:text-slate-900">← All destinations</Link>
      <section className="relative mt-5 h-[400px] overflow-hidden rounded-2xl sm:mt-6 sm:h-[520px] sm:rounded-[28px]">
        <img className="h-full w-full object-cover" src={destination.image} alt={destination.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="absolute bottom-0 left-0 max-w-2xl p-5 text-white sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em]">{destination.region}</p>
          <h1 className="mt-3 text-4xl leading-tight font-semibold sm:text-5xl">{destination.name}</h1>
          <p className="mt-3 text-base text-white/90 sm:mt-4 sm:text-lg">{destination.description}</p>
        </div>
      </section>
      <section className="py-10 sm:py-16">
        <h2 className="text-2xl font-semibold sm:text-3xl">Journeys in {destination.name}</h2>
        {relatedTours.length > 0 ? (
          <div className="mt-7 grid gap-6 md:grid-cols-2">
            {relatedTours.map((tour) => (
              <Link key={tour.slug} href={`/tours/${tour.slug}/`} className="group overflow-hidden rounded-2xl border border-slate-200">
                <img className="h-64 w-full object-cover transition duration-500 group-hover:scale-105" src={tour.image} alt={tour.name} />
                <div className="p-5"><p className="text-xs text-slate-500">{tour.duration} · {tour.style}</p><h3 className="mt-2 text-xl font-semibold">{tour.name}</h3></div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl bg-slate-50 p-7">
            <p className="text-slate-600">Private and custom journeys are available in {destination.name}. Tell us what you have in mind.</p>
            <Link href="/contact/" className="mt-4 inline-block font-bold underline underline-offset-4">Plan a custom journey</Link>
          </div>
        )}
      </section>
    </article>
  );
}
