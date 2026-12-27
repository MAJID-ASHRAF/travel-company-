import { useTranslations } from 'next-intl';
import { AppConfig } from '@/utils/AppConfig';

export const BaseTemplate = (props: {
  leftNav: React.ReactNode;
  rightNav?: React.ReactNode;
  children: React.ReactNode;
}) => {
  const t = useTranslations('BaseTemplate');

  return (
    <div className="min-h-screen w-full text-slate-900 antialiased">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <header className="flex min-h-16 items-center justify-between border-b border-slate-200 sm:min-h-20">
          <span className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">{AppConfig.name}</span>
          <div className="hidden items-center gap-10 lg:flex">
            <nav aria-label={t('main_navigation_label')}>
              <ul className="flex items-center gap-7 text-sm font-semibold">{props.leftNav}</ul>
            </nav>
            {props.rightNav && (
              <nav>
                <ul className="flex items-center gap-4 text-sm font-semibold">{props.rightNav}</ul>
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            {props.rightNav}
            <details className="relative">
              <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border border-slate-200 px-4 text-sm font-bold">{t('menu_label')}</summary>
              <nav className="absolute right-0 z-20 mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <ul className="flex flex-col gap-3 text-sm font-semibold">{props.leftNav}</ul>
              </nav>
            </details>
          </div>
        </header>

        <main className="pb-16">{props.children}</main>

        <footer className="border-t border-slate-200 py-10">
          <div className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-semibold text-slate-900">{AppConfig.name}</span>
            <span>Thoughtful journeys, expertly planned.</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
