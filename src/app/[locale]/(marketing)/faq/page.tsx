import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

export function generateMetadata(): Metadata {
  return { title: 'FAQ | Avenue Travel', description: 'Answers to common questions about planning and traveling with Avenue Travel.' };
}

export default async function FAQPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const questions = [
    ['How small are your groups?', 'Most departures host between 8 and 12 travelers, allowing for flexibility and a more personal experience.'],
    ['Can you customize a journey?', 'Yes. Our team can adapt a published itinerary or build a private journey around your interests and travel dates.'],
    ['What is included?', 'Inclusions vary by trip and are listed on each itinerary. Typical inclusions cover accommodation, in-trip transport, selected meals and guided experiences.'],
    ['How far ahead should I book?', 'We recommend booking 3–9 months ahead for the best choice of accommodation and departures.'],
    ['What happens if my plans change?', 'Your booking confirmation outlines cancellation terms. Our team will explain available options before you reserve.'],
  ];

  return (
    <div className="mx-auto max-w-3xl py-8 sm:py-12">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d8069]">Good to know</p>
      <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">Frequently asked questions</h1>
      <div className="mt-7 divide-y divide-slate-200 border-y border-slate-200 sm:mt-10">
        {questions.map(([question, answer]) => (
          <details key={question} className="group py-5">
            <summary className="min-h-14 cursor-pointer list-none py-4 text-base font-semibold marker:hidden sm:text-lg">
              <span className="flex items-center justify-between">{question}<span className="text-slate-400 group-open:rotate-45">+</span></span>
            </summary>
            <p className="mt-4 max-w-2xl leading-7 text-slate-600">{answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
