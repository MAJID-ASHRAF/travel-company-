import sharp from 'sharp';

const destinationNames = ['opening', 'srinagar', 'gulmarg', 'pahalgam', 'sonamarg'];

for (const name of destinationNames) {
  const photoPath = `public/destinations/${name}.jpg`;
  const desktopPath = `public/destinations/${name}.webp`;
  const desktopAvifPath = `public/destinations/${name}.avif`;
  const mobilePath = `public/destinations/${name}-mobile.webp`;
  const mobileAvifPath = `public/destinations/${name}-mobile.avif`;
  const depthPath = `public/destinations/${name}-depth.jpg`;

  await sharp(photoPath)
    .resize(1920, 1080, { fit: 'cover', position: 'attention' })
    .webp({ quality: 82, effort: 5 })
    .toFile(desktopPath);

  await sharp(photoPath)
    .resize(1920, 1080, { fit: 'cover', position: 'attention' })
    .avif({ quality: 62, effort: 5 })
    .toFile(desktopAvifPath);

  await sharp(photoPath)
    .resize(960, 1600, { fit: 'cover', position: 'attention' })
    .webp({ quality: 72, effort: 5 })
    .toFile(mobilePath);

  await sharp(photoPath)
    .resize(960, 1600, { fit: 'cover', position: 'attention' })
    .avif({ quality: 55, effort: 5 })
    .toFile(mobileAvifPath);

  const { data: luminance, info } = await sharp(photoPath)
    .resize(1024, 576, { fit: 'cover', position: 'attention' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const depth = Buffer.alloc(info.width * info.height);

  for (let y = 0; y < info.height; y += 1) {
    const vertical = y / (info.height - 1);
    const distance = 20 + 212 * vertical ** 1.15 - 20 * Math.exp(-((vertical - 0.48) ** 2) / 0.012);

    for (let x = 0; x < info.width; x += 1) {
      const index = y * info.width + x;
      const imageRelief = (luminance[index] ?? 128) - 128;
      depth[index] = Math.max(0, Math.min(255, Math.round(distance + imageRelief * 0.08)));
    }
  }

  await sharp(depth, { raw: { width: info.width, height: info.height, channels: 1 } })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(depthPath);
}
