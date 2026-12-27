type NorthKashmirLocaleCopy = {
  en: string;
  fr: string;
};

export type NorthKashmirDestination = {
  slug: 'gurez' | 'lolab' | 'bangus' | 'keran';
  name: NorthKashmirLocaleCopy;
  oneLine: NorthKashmirLocaleCopy;
  bestMonths: NorthKashmirLocaleCopy;
  accessNotes: NorthKashmirLocaleCopy;
  photo: {
    alt: NorthKashmirLocaleCopy;
    desktop: string;
    mobile: string;
    sourceUrl: string;
    photographer: string;
    originalSize: string;
  };
};

const licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';

export const northKashmirContent = {
  eyebrow: { en: 'North Kashmir', fr: 'Nord du Cachemire' },
  headline: { en: 'Beyond the postcard', fr: 'Au-delà de la carte postale' },
  intro: {
    en: 'Quiet valleys, wooden villages and mountain roads that most itineraries leave out.',
    fr: 'Des vallées calmes, des villages de bois et des routes de montagne absents de la plupart des itinéraires.',
  },
  bestMonthsLabel: { en: 'Best months', fr: 'Meilleurs mois' },
  accessLabel: { en: 'Access notes', fr: 'Accès' },
  destinationPlaceholder: { en: 'Choose a destination', fr: 'Choisir une destination' },
  planTripLabel: { en: 'Plan this trip', fr: 'Préparer ce voyage' },
  selectDestinationLabel: { en: 'Choose a valley', fr: 'Choisir une vallée' },
  previousLabel: { en: 'Previous valley', fr: 'Vallée précédente' },
  nextLabel: { en: 'Next valley', fr: 'Vallée suivante' },
  photoCreditLabel: { en: 'Photo', fr: 'Photo' },
  licenseLabel: { en: 'CC BY-SA 4.0', fr: 'CC BY-SA 4.0' },
  sourceLabel: { en: 'Wikimedia Commons', fr: 'Wikimedia Commons' },
  openingPhoto: {
    alt: { en: 'Open fields, wooded ridges and clouds over Lolab Valley', fr: 'Champs ouverts, crêtes boisées et nuages au-dessus de la vallée de Lolab' },
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lolab_Valley-Kupwara.JPG',
    photographer: 'Eshankaul007',
    originalSize: '6,000 × 4,000 px',
  },
  destinations: [
    {
      slug: 'gurez',
      name: { en: 'Gurez', fr: 'Gurez' },
      oneLine: { en: 'TODO: Add a verified one-line description for Gurez.', fr: 'TODO : Ajouter une description vérifiée de Gurez.' },
      bestMonths: { en: 'TODO: Confirm recommended months with the travel team.', fr: 'TODO : Confirmer les mois recommandés avec l’équipe voyage.' },
      accessNotes: { en: 'TODO: Verify current road access and any permit requirements.', fr: 'TODO : Vérifier l’accès routier et les éventuelles autorisations.' },
      photo: {
        alt: { en: 'Wooden village house in Gurez Valley', fr: 'Maison de village en bois dans la vallée de Gurez' },
        desktop: '/north-kashmir/gurez.webp',
        mobile: '/north-kashmir/gurez-mobile.webp',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gurez_Valley_01.jpg',
        photographer: 'Journo Mohsin',
        originalSize: '5,184 × 3,456 px',
      },
    },
    {
      slug: 'lolab',
      name: { en: 'Lolab', fr: 'Lolab' },
      oneLine: { en: 'TODO: Add a verified one-line description for Lolab.', fr: 'TODO : Ajouter une description vérifiée de Lolab.' },
      bestMonths: { en: 'TODO: Confirm recommended months with the travel team.', fr: 'TODO : Confirmer les mois recommandés avec l’équipe voyage.' },
      accessNotes: { en: 'TODO: Verify current road access and any permit requirements.', fr: 'TODO : Vérifier l’accès routier et les éventuelles autorisations.' },
      photo: {
        alt: { en: 'Clouds over the green fields and hills of Lolab Valley', fr: 'Nuages au-dessus des champs et collines verdoyants de la vallée de Lolab' },
        desktop: '/north-kashmir/lolab.webp',
        mobile: '/north-kashmir/lolab-mobile.webp',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lolab_Valley-Kupwara.JPG',
        photographer: 'Eshankaul007',
        originalSize: '6,000 × 4,000 px',
      },
    },
    {
      slug: 'bangus',
      name: { en: 'Bangus', fr: 'Bangus' },
      oneLine: { en: 'TODO: Add a verified one-line description for Bangus.', fr: 'TODO : Ajouter une description vérifiée de Bangus.' },
      bestMonths: { en: 'TODO: Confirm recommended months with the travel team.', fr: 'TODO : Confirmer les mois recommandés avec l’équipe voyage.' },
      accessNotes: { en: 'TODO: Verify current road access and any permit requirements.', fr: 'TODO : Vérifier l’accès routier et les éventuelles autorisations.' },
      photo: {
        alt: { en: 'A meadow among the mountains of Bangus Valley', fr: 'Prairie au milieu des montagnes de la vallée de Bangus' },
        desktop: '/north-kashmir/bangus.webp',
        mobile: '/north-kashmir/bangus-mobile.webp',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Beauty_of_bangus.jpg',
        photographer: 'Afghan Thug',
        originalSize: '4,000 × 3,000 px',
      },
    },
    {
      slug: 'keran',
      name: { en: 'Keran', fr: 'Keran' },
      oneLine: { en: 'TODO: Add a verified one-line description for Keran.', fr: 'TODO : Ajouter une description vérifiée de Keran.' },
      bestMonths: { en: 'TODO: Confirm recommended months with the travel team.', fr: 'TODO : Confirmer les mois recommandés avec l’équipe voyage.' },
      accessNotes: { en: 'TODO: Verify current road access and any permit requirements.', fr: 'TODO : Vérifier l’accès routier et les éventuelles autorisations.' },
      photo: {
        alt: { en: 'Wooden houses on a hillside in Keran village', fr: 'Maisons en bois à flanc de colline dans le village de Keran' },
        desktop: '/north-kashmir/keran.webp',
        mobile: '/north-kashmir/keran-mobile.webp',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Keran_-_Neelum_Valley_-_Azad_Jamu_Kashmir.jpg',
        photographer: 'Aamir Ashraf Ch',
        originalSize: '6,000 × 4,000 px',
      },
    },
  ] satisfies NorthKashmirDestination[],
  licenseUrl,
} as const;
