# Seasonal source photos to add

The season switcher appears only after all five WebP photos for that season exist. Place the seasonal source photos at these paths; the journey will not use another season's photo as a substitute.

## Spring

- `public/destinations/opening/spring.webp`
- `public/destinations/srinagar/spring.webp`
- `public/destinations/gulmarg/spring.webp`
- `public/destinations/pahalgam/spring.webp`
- `public/destinations/sonamarg/spring.webp`

## Summer

- `public/destinations/opening/summer.webp`
- `public/destinations/srinagar/summer.webp`
- `public/destinations/gulmarg/summer.webp`
- `public/destinations/pahalgam/summer.webp`
- `public/destinations/sonamarg/summer.webp`

## Autumn

- `public/destinations/opening/autumn.webp`
- `public/destinations/srinagar/autumn.webp`
- `public/destinations/gulmarg/autumn.webp`
- `public/destinations/pahalgam/autumn.webp`
- `public/destinations/sonamarg/autumn.webp`

## Winter

- `public/destinations/opening/winter.webp`
- `public/destinations/srinagar/winter.webp`
- `public/destinations/gulmarg/winter.webp`
- `public/destinations/pahalgam/winter.webp`
- `public/destinations/sonamarg/winter.webp`

Add each `.webp` source above, then run `npm run prepare:seasonal-assets` to make its matching `.avif`, `-mobile.webp`, and `-mobile.avif` variants. A season button stays hidden until all five stops have all four files. The typed photo config in `src/data/kashmirPhotos.ts` contains alt text and a mobile focal point for each stop and season.
