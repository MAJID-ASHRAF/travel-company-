import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'About Avenue Travel', description: 'Thoughtful journeys, expertly planned.' };
}

export default async function AboutPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  return (
    <div className="py-10">
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d8069]">Our story</p>
          <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">Travel with meaning, not a checklist.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:mt-6 sm:text-lg sm:leading-8">
            Avenue Travel creates intimate journeys for curious people. We work with independent guides,
            family-run stays and local experts to reveal the heart of each destination.
          </p>
        </div>
        <img
          className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-auto sm:h-[480px] sm:rounded-[28px]"
          src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1200&q=85"
          alt="Friends traveling together"
        />
      </section>
      <section className="grid gap-5 py-10 sm:gap-6 sm:py-16 md:grid-cols-3">
        {[
          ['01', 'Travel slowly', 'Unhurried itineraries create time for spontaneous conversations and real discovery.'],
          ['02', 'Choose locally', 'Our hosts, guides and makers keep more of the travel experience in local hands.'],
          ['03', 'Stay curious', 'We design for cultural connection, not just a collection of sights.'],
        ].map(([number, title, text]) => (
          <article key={number} className="border-t border-slate-200 pt-5">
            <p className="text-xs font-bold text-[#a17a54]">{number}</p>
            <h2 className="mt-3 text-xl font-semibold">{title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
