export type Destination = {
  slug: string;
  name: string;
  region: string;
  description: string;
  image: string;
};

export type Tour = {
  slug: string;
  name: string;
  destination: string;
  region: string;
  duration: string;
  style: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  summary: string;
};

export const destinations: Destination[] = [
  {
    slug: 'italy',
    name: 'Italy',
    region: 'Europe',
    description: 'Hill towns, coastal villages and unforgettable tables.',
    image: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?auto=format&fit=crop&w=1200&q=85',
  },
  {
    slug: 'japan',
    name: 'Japan',
    region: 'Asia',
    description: 'Sacred temples, ancient craft and modern city life.',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85',
  },
  {
    slug: 'morocco',
    name: 'Morocco',
    region: 'North Africa',
    description: 'Design-rich cities, desert horizons and mountain villages.',
    image: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=1200&q=85',
  },
  {
    slug: 'peru',
    name: 'Peru',
    region: 'South America',
    description: 'Andean landscapes, living culture and remarkable cuisine.',
    image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1200&q=85',
  },
];

export const tours: Tour[] = [
  {
    slug: 'italian-riviera-and-tuscany',
    name: 'Italian Riviera & Tuscany',
    destination: 'Italy',
    region: 'Europe',
    duration: '9 days',
    style: 'Culture',
    price: 3480,
    rating: 4.9,
    reviews: 86,
    image: 'https://images.unsplash.com/photo-1530841377439-8c93e1a8b9ed?auto=format&fit=crop&w=1200&q=85',
    summary: 'Taste your way from Liguria to Tuscany through market kitchens, vineyard lunches and privately guided art visits.',
  },
  {
    slug: 'japan-in-full-bloom',
    name: 'Japan in Full Bloom',
    destination: 'Japan',
    region: 'Asia',
    duration: '11 days',
    style: 'Discovery',
    price: 5120,
    rating: 4.9,
    reviews: 124,
    image: 'https://images.unsplash.com/photo-1493780474015-ba834fd0ce2f?auto=format&fit=crop&w=1200&q=85',
    summary: 'A considered journey from Tokyo to Kyoto, with garden walks, local inns and an intimate encounter with Japanese craft.',
  },
  {
    slug: 'morocco-by-design',
    name: 'Morocco by Design',
    destination: 'Morocco',
    region: 'North Africa',
    duration: '8 days',
    style: 'Luxury',
    price: 3890,
    rating: 4.8,
    reviews: 72,
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1200&q=85',
    summary: 'Marrakech design houses, Atlas village life and a quiet desert camp make this a richly layered escape.',
  },
  {
    slug: 'peru-and-the-sacred-valley',
    name: 'Peru & the Sacred Valley',
    destination: 'Peru',
    region: 'South America',
    duration: '10 days',
    style: 'Adventure',
    price: 4290,
    rating: 4.9,
    reviews: 98,
    image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1200&q=85',
    summary: 'Explore Lima, Cusco and the Sacred Valley with archaeological experts and local cooks.',
  },
  {
    slug: 'norwegian-fjords',
    name: 'Norwegian Fjords',
    destination: 'Norway',
    region: 'Europe',
    duration: '7 days',
    style: 'Nature',
    price: 3650,
    rating: 4.7,
    reviews: 54,
    image: 'https://images.unsplash.com/photo-1520769945061-0a448c463865?auto=format&fit=crop&w=1200&q=85',
    summary: 'Small ports, dramatic rail journeys and quiet fjord cruises in the heart of Norway.',
  },
  {
    slug: 'sri-lanka-wild-and-wonderful',
    name: 'Sri Lanka: Wild & Wonderful',
    destination: 'Sri Lanka',
    region: 'Asia',
    duration: '12 days',
    style: 'Nature',
    price: 4490,
    rating: 4.8,
    reviews: 61,
    image: 'https://images.unsplash.com/photo-1588598199061-2e4b3a7d8c3e?auto=format&fit=crop&w=1200&q=85',
    summary: 'Tea country, wildlife reserves and colonial coastlines on a beautifully paced island journey.',
  },
];
