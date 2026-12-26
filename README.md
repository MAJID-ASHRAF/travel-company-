# Avenue Travel

A bilingual travel planning website built with Next.js. Its homepage features a scroll-driven Kashmir journey: destination photography, a Three.js route scene, seasonal styling, and accessible HTML content. The project also includes destination and tour pages, account pages, and database-backed application infrastructure.

## Highlights

- Scroll through five Kashmir stops: the valley, Srinagar, Gulmarg, Pahalgam, and Sonamarg.
- Full-screen destination photos with mist transitions, a subtle depth effect, route markers, and a water reflection.
- Spring, summer, autumn, and winter controls with seasonal color grading and particles.
- Mobile image variants, reduced-motion crossfades, and a photo fallback when WebGL is unavailable.
- English and French localization with `next-intl`.
- Clerk authentication, PostgreSQL access through Drizzle ORM, and optional Arcjet and Sentry integrations.

Photo sources and credits are listed in [`public/destinations/ATTRIBUTION.md`](public/destinations/ATTRIBUTION.md).

## Requirements

- Node.js 24 or newer
- npm
- PostgreSQL for database-backed features
- Clerk application keys for authentication

Install dependencies:

```bash
npm install
```

Create a local environment file such as `.env.local` and set the required values:

```dotenv
CLERK_SECRET_KEY=your-clerk-secret-key
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
DATABASE_URL=postgresql://user:password@localhost:5432/avenue_travel
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Optional integrations include `ARCJET_KEY`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORGANIZATION`, and `SENTRY_PROJECT`. Keep real secrets out of source control.

## Development

Start the app and its local PGlite database server:

```bash
npm run dev
```

The site is available at [http://localhost:3000](http://localhost:3000). To start only the Next.js development server, run `npm run dev:next`.

## Build and run

Build the Next.js application:

```bash
npm run build:next
npm run start
```

Vercel and other build platforms can use the standard `npm run build` command without connecting to the database during compilation. Apply database migrations separately as part of your deployment workflow:

```bash
npm run db:migrate
npm run build
```

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local database server and Next.js in development mode |
| `npm run dev:next` | Start only the Next.js development server |
| `npm run build:next` | Create an optimized Next.js production build |
| `npm run build` | Apply database migrations, then build Next.js |
| `npm run lint` | Run Ultracite lint and type-aware checks |
| `npm run check:types` | Run TypeScript checks |
| `npm run check:i18n` | Check translation coverage |
| `npm run test` | Run unit and integration tests with Vitest |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run db:generate` | Generate Drizzle migrations from the schema |
| `npm run db:migrate` | Apply database migrations |
| `npm run prepare:seasonal-assets` | Create AVIF and mobile derivatives for seasonal WebP source photos |

## Destination assets

The Kashmir journey loads local files from `public/destinations/`:

- `{stop}.webp` for desktop screens
- `{stop}-mobile.webp` for mobile screens
- `{stop}-depth.jpg` for the desktop parallax effect
- `{stop}.jpg` source photos

After replacing a source photo, regenerate its optimized variants and depth map with:

```bash
node scripts/prepare-destination-assets.mjs
```

The depth maps are approximate layered gradients intended for subtle movement, not true 3D scans.

## Main project folders

```text
src/app/          Next.js routes and layouts
src/components/   Shared UI and the Kashmir journey
src/data/         Destination and tour content
src/locales/      English and French messages
src/models/       Drizzle database schema
public/           Static images and other public assets
scripts/          Asset preparation utilities
```
# travel-company-
# travel-company-
