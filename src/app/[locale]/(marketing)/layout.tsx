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
                Destinations
              </Link>
            </li>
            <li>
              <Link href="/tours/" className="text-slate-600 transition hover:text-slate-950">
                Tours
              </Link>
            </li>
            <li>
              <Link href="/about/" className="text-slate-600 transition hover:text-slate-950">
                {t('about_link')}
              </Link>
            </li>
            <li>
              <Link href="/faq/" className="text-slate-600 transition hover:text-slate-950">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="text-slate-600 transition hover:text-slate-950">
                Contact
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
        <div className="py-5 text-xl [&_p]:my-6">{props.children}</div>
      </BaseTemplate>
    </>
  );
}
