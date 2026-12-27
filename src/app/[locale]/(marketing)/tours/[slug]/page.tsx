import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/libs/I18nRouting';
import { Link } from '@/libs/I18nNavigation';
import { tours } from '@/data/travel';

type TourPageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => tours.map((tour) => ({ locale, slug: tour.slug })));
}

export async function generateMetadata(props: TourPageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const tour = tours.find((item) => item.slug === slug);
  return tour
    ? { title: `${tour.name} | Avenue Travel`, description: tour.summary }
    : { title: 'Journey not found' };
}

export default async function TourPage(props: TourPageProps) {
  const { locale, slug } = await props.params;
  setRequestLocale(locale);
  const tour = tours.find((item) => item.slug === slug);
  if (!tour) notFound();

  return (
    <article className="py-5 sm:py-8">
      <Link href="/tours/" className="text-sm font-bold text-slate-500 hover:text-slate-900">← All tours</Link>
      <div className="mt-5 grid gap-5 sm:mt-6 sm:gap-8 lg:grid-cols-[1.4fr_.6fr]">
        <img className="h-[360px] w-full rounded-2xl object-cover sm:h-[520px] sm:rounded-[28px]" src={tour.image} alt={tour.name} />
        <aside className="h-fit rounded-2xl border border-slate-200 p-5 sm:rounded-[28px] sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{tour.destination} · {tour.style}</p>
          <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{tour.name}</h1>
          <p className="mt-5 leading-7 text-slate-600">{tour.summary}</p>
          <dl className="mt-7 grid grid-cols-2 gap-5 border-t border-slate-200 pt-6">
            <div><dt className="text-xs text-slate-500">Duration</dt><dd className="mt-1 font-semibold">{tour.duration}</dd></div>
            <div><dt className="text-xs text-slate-500">Rating</dt><dd className="mt-1 font-semibold">★ {tour.rating}</dd></div>
          </dl>
          <p className="mt-7 text-sm text-slate-500">From</p>
          <p className="mt-1 text-3xl font-semibold">${tour.price.toLocaleString()}</p>
          <Link href="/contact/" className="mt-6 block rounded-full bg-[#17231c] px-5 py-3 text-center text-sm font-bold text-white">Plan this trip</Link>
        </aside>
      </div>
      <section className="grid gap-7 py-10 sm:gap-10 sm:py-16 md:grid-cols-3">
        {[
          ['A warm welcome', 'Arrive to a private transfer and a thoughtfully chosen first evening.'],
          ['Local perspective', 'Meet experts, makers and hosts who know the destination personally.'],
          ['Time to wander', 'Independent moments are built into every itinerary.'],
        ].map(([title, text]) => (
          <article key={title}><h2 className="text-xl font-semibold">{title}</h2><p className="mt-3 leading-7 text-slate-600">{text}</p></article>
        ))}
      </section>
    </article>
  );
}
