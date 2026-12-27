import { setRequestLocale } from 'next-intl/server';
import { currentUser } from '@clerk/nextjs/server';
import { Link } from '@/libs/I18nNavigation';

export default async function DashboardPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const user = await currentUser();

  return (
    <div className="py-6 sm:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Account</p>
      <h1 className="mt-3 text-3xl leading-tight font-semibold sm:text-4xl">Welcome, {user?.firstName ?? 'traveler'}</h1>
      <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-5 md:grid-cols-3">
        {([
          ['Saved journeys', 'View and organize trips you are interested in.', '/tours/'],
          ['Destination ideas', 'Explore places for your next journey.', '/destinations/'],
          ['Plan a trip', 'Tell our team what you would like to experience.', '/contact/'],
        ] as [string, string, string][]).map(([title, description, href]) => (
          <Link key={title} href={href} className="rounded-2xl border border-slate-200 p-5 hover:border-slate-400 sm:p-6">
            <h2 className="text-lg font-semibold sm:text-xl">{title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
