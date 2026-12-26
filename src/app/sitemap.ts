import type { MetadataRoute } from 'next';
import { routing } from '@/libs/I18nRouting';
import { getBaseUrl, getI18nPath } from '@/utils/Helpers';
import { destinations, tours } from '@/data/travel';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();

  const routes = ['', '/destinations', '/tours', '/about', '/contact', '/faq'];

  const destinationRoutes = destinations.map((destination) => `/destinations/${destination.slug}`);
  const tourRoutes = tours.map((tour) => `/tours/${tour.slug}`);
  const allRoutes = [...routes, ...destinationRoutes, ...tourRoutes];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        routing.locales
          .filter((locale) => locale !== routing.defaultLocale)
          .map((locale) => [locale, `${baseUrl}${getI18nPath(route, locale)}`]),
      ),
    },
  }));
}
