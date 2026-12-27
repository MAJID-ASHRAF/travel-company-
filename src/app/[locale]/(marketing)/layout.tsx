import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { Link } from '@/libs/I18nNavigation';
import { BaseTemplate } from '@/templates/BaseTemplate';

export default async function Layout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: 'RootLayout',
  });

  return (
    <>
      <BaseTemplate
        leftNav={
          <>
            <li>
              <Link href="/" className="text-slate-600 transition hover:text-slate-950">
                {t('home_link')}
              </Link>
            </li>
            <li>
              <Link href="/destinations/" className="text-slate-600 transition hover:text-slate-950">
                {t('destinations_link')}
              </Link>
            </li>
            <li>
              <Link href="/tours/" className="text-slate-600 transition hover:text-slate-950">
                {t('tours_link')}
              </Link>
            </li>
            <li>
              <Link href="/about/" className="text-slate-600 transition hover:text-slate-950">
                {t('about_link')}
              </Link>
            </li>
            <li>
              <Link href="/faq/" className="text-slate-600 transition hover:text-slate-950">
                {t('faq_link')}
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="text-slate-600 transition hover:text-slate-950">
                {t('contact_link')}
              </Link>
            </li>
          </>
        }
        rightNav={
          <>
            <li>
              <LocaleSwitcher />
            </li>
          </>
        }
      >
        <div className="py-3 sm:py-5">{props.children}</div>
      </BaseTemplate>
    </>
  );
}
