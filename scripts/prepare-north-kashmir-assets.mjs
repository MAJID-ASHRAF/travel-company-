import sharp from 'sharp';

const destinations = ['gurez', 'lolab', 'bangus', 'keran'];

async function writeResponsiveImage(source, target, options) {
  const base = sharp(source).resize(options);

  await base.clone().webp({ quality: 80, effort: 5 }).toFile(`${target}.webp`);
  await base.clone().avif({ quality: 55, effort: 5 }).toFile(`${target}.avif`);
}

await writeResponsiveImage('public/north-kashmir/lolab-source.jpg', 'public/north-kashmir/opening', {
  width: 3840,
  height: 2160,
  fit: 'cover',
  position: 'attention',
  withoutEnlargement: true,
});
await writeResponsiveImage('public/north-kashmir/lolab-source.jpg', 'public/north-kashmir/opening-mobile', {
  width: 1200,
  height: 1600,
  fit: 'cover',
  position: 'attention',
  withoutEnlargement: true,
});

for (const destination of destinations) {
  const source = `public/north-kashmir/${destination}-source.jpg`;
  await writeResponsiveImage(source, `public/north-kashmir/${destination}`, {
    width: 1800,
    withoutEnlargement: true,
  });
  await writeResponsiveImage(source, `public/north-kashmir/${destination}-mobile`, {
    width: 960,
    height: 1200,
    fit: 'cover',
    position: 'attention',
    withoutEnlargement: true,
  });
}
