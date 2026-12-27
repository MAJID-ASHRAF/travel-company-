import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { northKashmirContent } from '@/data/northKashmir';

export function generateMetadata(): Metadata {
  return { title: 'Contact | Avenue Travel', description: 'Plan a custom trip or speak with our travel team.' };
}

export default async function ContactPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ destination?: string }>;
}) {
  const { locale } = await props.params;
  const searchParams = await props.searchParams;
  const selectedDestination = northKashmirContent.destinations.find((destination) => destination.slug === searchParams.destination);
  const destinationLocale = locale === 'fr' ? 'fr' : 'en';
  setRequestLocale(locale);

  return (
    <div className="grid gap-8 py-8 sm:gap-12 sm:py-12 lg:grid-cols-[.8fr_1.2fr]">
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d8069]">Start a conversation</p>
        <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">Where would you like to go?</h1>
        <p className="mt-4 max-w-md text-base leading-7 text-slate-600 sm:mt-5 sm:text-lg sm:leading-8">Tell us about your ideas, pace and the moments that matter. A travel designer will be in touch.</p>
        <div className="mt-10 space-y-4 text-sm">
          <p><strong>Email</strong><br /><a className="text-slate-600" href="mailto:hello@avenuetravel.com">hello@avenuetravel.com</a></p>
          <p><strong>Hours</strong><br /><span className="text-slate-600">Monday–Friday, 9:00–18:00</span></p>
        </div>
      </section>
      <form id="trip-enquiry" className="rounded-2xl bg-[#f4efe5] p-5 sm:rounded-[28px] sm:p-10">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-bold">First name<input className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" name="firstName" /></label>
          <label className="text-sm font-bold">Last name<input className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" name="lastName" /></label>
        </div>
        <label className="mt-5 block text-sm font-bold">Email<input className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" name="email" type="email" /></label>
        <label className="mt-5 block text-sm font-bold">Where would you like to go?
          <select defaultValue={selectedDestination?.slug ?? ''} className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 font-normal" name="destination">
            <option value="">{northKashmirContent.destinationPlaceholder[destinationLocale]}</option>
            {northKashmirContent.destinations.map((destination) => (
              <option key={destination.slug} value={destination.slug}>{destination.name[destinationLocale]}</option>
            ))}
          </select>
        </label>
        <label className="mt-5 block text-sm font-bold">Tell us about your trip<textarea className="mt-2 min-h-32 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal" name="message" /></label>
        <button type="submit" className="mt-6 min-h-12 w-full rounded-full bg-[#17231c] px-6 text-sm font-bold text-white sm:w-auto">Send inquiry</button>
      </form>
    </div>
  );
}
