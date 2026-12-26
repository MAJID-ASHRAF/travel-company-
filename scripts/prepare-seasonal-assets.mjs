import { existsSync } from 'node:fs';
import sharp from 'sharp';

const stops = ['opening', 'srinagar', 'gulmarg', 'pahalgam', 'sonamarg'];
const seasons = ['spring', 'summer', 'autumn', 'winter'];

for (const stop of stops) {
  for (const season of seasons) {
    const source = `public/destinations/${stop}/${season}.webp`;
    if (!existsSync(source)) {
      continue;
    }

    const base = `public/destinations/${stop}/${season}`;
    await sharp(source).avif({ quality: 62, effort: 5 }).toFile(`${base}.avif`);
    await sharp(source)
      .resize(960, 1600, { fit: 'cover', position: 'attention' })
      .webp({ quality: 72, effort: 5 })
      .toFile(`${base}-mobile.webp`);
    await sharp(source)
      .resize(960, 1600, { fit: 'cover', position: 'attention' })
      .avif({ quality: 55, effort: 5 })
      .toFile(`${base}-mobile.avif`);
  }
}
