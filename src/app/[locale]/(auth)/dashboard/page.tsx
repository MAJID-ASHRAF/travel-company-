import { setRequestLocale } from 'next-intl/server';
import { currentUser } from '@clerk/nextjs/server';
import { Link } from '@/libs/I18nNavigation';

export default async function DashboardPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const user = await currentUser();

  return (
    <div className="py-10">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Account</p>
      <h1 className="mt-3 text-4xl font-semibold">Welcome, {user?.firstName ?? 'traveler'}</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {([
          ['Saved journeys', 'View and organize trips you are interested in.', '/tours/'],
          ['Destination ideas', 'Explore places for your next journey.', '/destinations/'],
          ['Plan a trip', 'Tell our team what you would like to experience.', '/contact/'],
        ] as [string, string, string][]).map(([title, description, href]) => (
          <Link key={title} href={href} className="rounded-2xl border border-slate-200 p-6 hover:border-slate-400">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
