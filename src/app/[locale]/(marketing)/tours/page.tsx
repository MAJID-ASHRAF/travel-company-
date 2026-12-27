import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/libs/I18nNavigation';
import { tours } from '@/data/travel';

type ToursPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ region?: string; style?: string }>;
};

export function generateMetadata(): Metadata {
  return { title: 'Small-Group Tours | Avenue Travel', description: 'Explore curated tours around the world.' };
}

export default async function ToursPage(props: ToursPageProps) {
  const { locale } = await props.params;
  const filters = await props.searchParams;
  setRequestLocale(locale);

  const regions = Array.from(new Set(tours.map((tour) => tour.region)));
  const styles = Array.from(new Set(tours.map((tour) => tour.style)));
  const filteredTours = tours.filter((tour) =>
    (!filters.region || tour.region === filters.region) &&
    (!filters.style || tour.style === filters.style),
  );

  return (
    <div className="py-6 sm:py-10">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d8069]">Find your journey</p>
        <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">Tours for the curious traveler</h1>
        <p className="mt-4 text-base leading-7 text-slate-600 sm:mt-5 sm:text-lg sm:leading-8">Small groups, characterful stays and a generous amount of free time.</p>
      </header>

      <form className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 p-3 sm:mt-10 sm:flex-row sm:p-4" method="get">
        <select name="region" defaultValue={filters.region ?? ''} className="min-h-11 w-full rounded-full border border-slate-200 px-4 text-sm sm:w-auto">
          <option value="">All regions</option>
          {regions.map((region) => <option key={region}>{region}</option>)}
        </select>
        <select name="style" defaultValue={filters.style ?? ''} className="min-h-11 w-full rounded-full border border-slate-200 px-4 text-sm sm:w-auto">
          <option value="">All styles</option>
          {styles.map((style) => <option key={style}>{style}</option>)}
        </select>
        <button className="min-h-11 w-full rounded-full bg-[#17231c] px-5 text-sm font-bold text-white sm:w-auto" type="submit">Apply filters</button>
      </form>

      <p className="mt-6 text-sm text-slate-500 sm:mt-8">{filteredTours.length} journeys found</p>
      <div className="mt-4 grid gap-6 sm:mt-5 sm:gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filteredTours.map((tour) => (
          <Link key={tour.slug} href={`/tours/${tour.slug}/`} className="group border-b border-slate-200 pb-6">
            <div className="overflow-hidden rounded-2xl">
              <img className="h-60 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-72" src={tour.image} alt={tour.name} />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-slate-500 sm:mt-5">{tour.destination} · {tour.duration}</p>
            <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{tour.name}</h2>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span><strong>${tour.price.toLocaleString()}</strong> per person</span>
              <span>★ {tour.rating} ({tour.reviews})</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
