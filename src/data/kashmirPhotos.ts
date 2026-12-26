export const stopKeys = ['opening', 'srinagar', 'gulmarg', 'pahalgam', 'sonamarg'] as const;
export type StopKey = (typeof stopKeys)[number];

export const seasonKeys = ['spring', 'summer', 'autumn', 'winter'] as const;
export type SeasonKey = (typeof seasonKeys)[number];

export type JourneyPhoto = {
  webp: string;
  avif: string;
  mobileWebp: string;
  mobileAvif: string;
  alt: string;
  mobileFocal: string;
};

type SeasonalPhoto = JourneyPhoto;

const seasonalPhoto = (stop: StopKey, season: SeasonKey, alt: string, mobileFocal = '50% 50%'): SeasonalPhoto => ({
  webp: `/destinations/${stop}/${season}.webp`,
  avif: `/destinations/${stop}/${season}.avif`,
  mobileWebp: `/destinations/${stop}/${season}-mobile.webp`,
  mobileAvif: `/destinations/${stop}/${season}-mobile.avif`,
  alt,
  mobileFocal,
});

export const seasonalPhotos = {
  opening: {
    spring: seasonalPhoto('opening', 'spring', 'Spring light over the Kashmir Valley', '50% 38%'),
    summer: seasonalPhoto('opening', 'summer', 'Summer clouds above the Kashmir Valley', '50% 42%'),
    autumn: seasonalPhoto('opening', 'autumn', 'Autumn colors across the Kashmir Valley', '50% 44%'),
    winter: seasonalPhoto('opening', 'winter', 'Snow-covered peaks above the Kashmir Valley', '50% 36%'),
  },
  srinagar: {
    spring: seasonalPhoto('srinagar', 'spring', 'Spring gardens beside Dal Lake in Srinagar', '50% 45%'),
    summer: seasonalPhoto('srinagar', 'summer', 'A shikara on Dal Lake in summer', '50% 54%'),
    autumn: seasonalPhoto('srinagar', 'autumn', 'Autumn chinar trees beside Dal Lake', '50% 42%'),
    winter: seasonalPhoto('srinagar', 'winter', 'Winter light over Srinagar and Dal Lake', '50% 48%'),
  },
  gulmarg: {
    spring: seasonalPhoto('gulmarg', 'spring', 'Spring meadows in Gulmarg', '50% 48%'),
    summer: seasonalPhoto('gulmarg', 'summer', 'Summer meadows and gondola in Gulmarg', '50% 46%'),
    autumn: seasonalPhoto('gulmarg', 'autumn', 'Autumn forest around Gulmarg', '50% 45%'),
    winter: seasonalPhoto('gulmarg', 'winter', 'Snow-covered slopes and gondola in Gulmarg', '50% 38%'),
  },
  pahalgam: {
    spring: seasonalPhoto('pahalgam', 'spring', 'Spring along the Lidder River in Pahalgam', '50% 52%'),
    summer: seasonalPhoto('pahalgam', 'summer', 'Summer river and green valley in Pahalgam', '50% 52%'),
    autumn: seasonalPhoto('pahalgam', 'autumn', 'Autumn colors in the Pahalgam valley', '50% 44%'),
    winter: seasonalPhoto('pahalgam', 'winter', 'Snowy mountain valley near Pahalgam', '50% 40%'),
  },
  sonamarg: {
    spring: seasonalPhoto('sonamarg', 'spring', 'Spring thaw in the mountains near Sonamarg', '50% 42%'),
    summer: seasonalPhoto('sonamarg', 'summer', 'Summer glacier valley in Sonamarg', '50% 43%'),
    autumn: seasonalPhoto('sonamarg', 'autumn', 'Autumn mountain valley in Sonamarg', '50% 40%'),
    winter: seasonalPhoto('sonamarg', 'winter', 'Snow-covered peaks and glacier near Sonamarg', '50% 36%'),
  },
} satisfies Record<StopKey, Record<SeasonKey, SeasonalPhoto>>;

const basePhoto = (stop: StopKey, alt: string, mobileFocal = '50% 50%'): JourneyPhoto => ({
  webp: `/destinations/${stop}.webp`,
  avif: `/destinations/${stop}.avif`,
  mobileWebp: `/destinations/${stop}-mobile.webp`,
  mobileAvif: `/destinations/${stop}-mobile.avif`,
  alt,
  mobileFocal,
});

export const basePhotos: Record<StopKey, JourneyPhoto> = {
  opening: basePhoto('opening', 'Snow-covered Himalayan peaks above the Kashmir Valley', '50% 38%'),
  srinagar: basePhoto('srinagar', 'A shikara reflected on Dal Lake in Srinagar', '50% 54%'),
  gulmarg: basePhoto('gulmarg', 'A gondola crossing snowy slopes in Gulmarg', '50% 40%'),
  pahalgam: basePhoto('pahalgam', 'A river winding through a green valley in Pahalgam', '50% 52%'),
  sonamarg: basePhoto('sonamarg', 'A glacier valley beneath the mountains in Sonamarg', '50% 42%'),
};
