import { DarjeelingSite } from '../types/game';

function makeSvgCard(title: string, subtitle: string, bg1: string, bg2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#g)" rx="16"/>
    <path d="M0 190 L85 115 L155 160 L245 80 L330 150 L400 110 L400 240 L0 240 Z" fill="rgba(255,255,255,0.12)"/>
    <circle cx="320" cy="56" r="24" fill="rgba(250,204,21,0.35)"/>
    <text x="24" y="180" fill="#ffffff" font-family="system-ui,sans-serif" font-size="22" font-weight="700">${title}</text>
    <text x="24" y="206" fill="rgba(255,255,255,0.82)" font-family="system-ui,sans-serif" font-size="13">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DARJEELING_SITES: DarjeelingSite[] = [
  {
    id: 'tiger-hill',
    name: 'Tiger Hill',
    elevation: '2,590 m',
    coordinates: { lat: 26.9951, lng: 88.2856 },
    category: 'Viewpoint',
    history:
      'Famous for its pre-dawn panorama where first sunlight ignites the snows of Kangchenjunga (8,586 m) and, on clear mornings, distant Mount Everest.',
    riddle:
      'Before the valley wakes, I turn the world’s third-highest peak to molten gold. Where do explorers gather in the freezing dark?',
    riddleHint: 'Highest viewpoint near Ghum, 2,590 m.',
    answer: 'Tiger Hill',
    options: ['Tiger Hill', 'Batasia Loop', 'Observatory Hill', 'Rock Garden'],
    accentColor: '#f59e0b',
    fallbackVisual: makeSvgCard('Tiger Hill', '2,590 m • Kangchenjunga Sunrise', '#1e293b', '#b45309'),
  },
  {
    id: 'batasia-loop',
    name: 'Batasia Loop',
    elevation: '2,130 m',
    coordinates: { lat: 27.0156, lng: 88.2464 },
    category: 'Heritage',
    history:
      'Built in 1919 as a spiral railway engineering marvel for the Darjeeling Himalayan Railway, circling a lush Gorkha War Memorial garden.',
    riddle:
      'A miniature steam train spirals around my manicured garden to tame a steep Himalayan grade. Name this railway loop.',
    riddleHint: 'UNESCO Toy Train spiral near Ghum.',
    answer: 'Batasia Loop',
    options: ['Batasia Loop', 'Ghum Station', 'Chowrasta', 'Kurseong'],
    accentColor: '#10b981',
    fallbackVisual: makeSvgCard('Batasia Loop', '2,130 m • Toy Train Spiral', '#064e3b', '#0f766e'),
  },
  {
    id: 'ghoom-monastery',
    name: 'Ghoom Monastery (Yiga Choeling)',
    elevation: '2,226 m',
    coordinates: { lat: 27.0072, lng: 88.2467 },
    category: 'Monastery',
    history:
      'Founded in 1850 by Lama Sherab Gyatso, Yiga Choeling houses a 15-foot Maitreya Buddha statue and rare Tibetan Buddhist manuscripts.',
    riddle:
      'Inside my prayer-flag-lined walls sits a 15-foot Maitreya Buddha watching over Darjeeling since 1850. Which monastery am I?',
    riddleHint: 'Oldest Tibetan Buddhist monastery in Ghum.',
    answer: 'Ghoom Monastery (Yiga Choeling)',
    options: [
      'Ghoom Monastery (Yiga Choeling)',
      'Bhutia Busty Monastery',
      'Japanese Peace Pagoda',
      'Dali Monastery',
    ],
    accentColor: '#ef4444',
    fallbackVisual: makeSvgCard('Ghoom Monastery', '2,226 m • Yiga Choeling', '#7f1d1d', '#b91c1c'),
  },
  {
    id: 'happy-valley-tea',
    name: 'Happy Valley Tea Estate',
    elevation: '2,100 m',
    coordinates: { lat: 27.0494, lng: 88.2556 },
    category: 'Tea Estate',
    history:
      'Established in 1854, Happy Valley is one of Darjeeling’s oldest and highest tea gardens, renowned for its muscatel-flavored orthodox black tea.',
    riddle:
      'Since 1854, my misty terraced slopes have steeped the world’s "Champagne of Teas." Which estate am I?',
    riddleHint: 'Historic tea garden just below Chowrasta.',
    answer: 'Happy Valley Tea Estate',
    options: ['Happy Valley Tea Estate', 'Makaibari', 'Glenburn', 'Castleton'],
    accentColor: '#22c55e',
    fallbackVisual: makeSvgCard('Happy Valley', '2,100 m • Orthodox Tea since 1854', '#14532d', '#15803d'),
  },
  {
    id: 'padmaja-naidu-zoo',
    name: 'Padmaja Naidu Himalayan Zoological Park',
    elevation: '2,134 m',
    coordinates: { lat: 27.0583, lng: 88.2543 },
    category: 'Nature',
    history:
      'India’s highest-altitude zoo, globally recognized for conservation breeding of the Red Panda, Snow Leopard, and Himalayan Wolf.',
    riddle:
      'High in the mist, I shelter red pandas and snow leopards rather than lions. Which conservation park am I?',
    riddleHint: 'Adjoins the Himalayan Mountaineering Institute.',
    answer: 'Padmaja Naidu Himalayan Zoological Park',
    options: [
      'Padmaja Naidu Himalayan Zoological Park',
      'Lloyd Botanical Garden',
      'Singalila National Park',
      'Senchal Wildlife Sanctuary',
    ],
    accentColor: '#06b6d4',
    fallbackVisual: makeSvgCard('Himalayan Zoo', '2,134 m • Red Panda & Snow Leopard', '#164e63', '#0e7490'),
  },
  {
    id: 'hmi-darjeeling',
    name: 'Himalayan Mountaineering Institute',
    elevation: '2,134 m',
    coordinates: { lat: 27.0586, lng: 88.2547 },
    category: 'Heritage',
    history:
      'Founded in 1954 to commemorate Tenzing Norgay and Edmund Hillary’s 1953 Everest ascent, with Tenzing serving as its first Director of Field Training.',
    riddle:
      'Born after the 1953 Everest triumph, I preserve Tenzing Norgay’s climbing legacy. Name this institute.',
    riddleHint: 'Located on Birch Hill beside the zoo.',
    answer: 'Himalayan Mountaineering Institute',
    options: [
      'Himalayan Mountaineering Institute',
      'Observatory Hill',
      'Bengal Natural History Museum',
      'Chowrasta Mall',
    ],
    accentColor: '#3b82f6',
    fallbackVisual: makeSvgCard('HMI Darjeeling', '2,134 m • Tenzing Norgay Legacy', '#1e3a8a', '#2563eb'),
  },
  {
    id: 'peace-pagoda',
    name: 'Japanese Peace Pagoda',
    elevation: '2,040 m',
    coordinates: { lat: 27.0322, lng: 88.2683 },
    category: 'Monastery',
    history:
      'Built under the guidance of Nichidatsu Fujii and inaugurated in 1992, this gleaming white stupa on Jalapahar Hill promotes universal peace.',
    riddle:
      'My gleaming white dome on Jalapahar Hill carries four golden avatars of Buddha and echoes with evening taiko drums.',
    riddleHint: 'Built in 1992 by Nipponzan-Myohoji.',
    answer: 'Japanese Peace Pagoda',
    options: ['Japanese Peace Pagoda', 'Ghoom Monastery', 'Mahakal Temple', 'Dali Monastery'],
    accentColor: '#eab308',
    fallbackVisual: makeSvgCard('Peace Pagoda', '2,040 m • Jalapahar Hill', '#334155', '#ca8a04'),
  },
  {
    id: 'chowrasta-mall',
    name: 'Chowrasta (The Mall)',
    elevation: '2,050 m',
    coordinates: { lat: 27.0445, lng: 88.2651 },
    category: 'Heritage',
    history:
      'The historic pedestrian heart of Darjeeling where four roads meet, framed by Victorian benches, bookshops, and mountain views.',
    riddle:
      'Four mountain roads converge at my car-free promenade where locals sip tea and watch clouds drift past. What am I?',
    riddleHint: 'Darjeeling’s iconic central square.',
    answer: 'Chowrasta (The Mall)',
    options: ['Chowrasta (The Mall)', 'Batasia Loop', 'Rock Garden', 'Lebong Cart Road'],
    accentColor: '#a855f7',
    fallbackVisual: makeSvgCard('Chowrasta Mall', '2,050 m • Heart of Darjeeling', '#4c1d95', '#7e22ce'),
  },
  {
    id: 'observatory-hill',
    name: 'Observatory Hill & Mahakal Temple',
    elevation: '2,104 m',
    coordinates: { lat: 27.0481, lng: 88.2658 },
    category: 'Heritage',
    history:
      'Sacred to both Hindus and Buddhists, this hilltop above Chowrasta once held the original Bhutia Busty monastery and offers sweeping valley views.',
    riddle:
      'Prayer flags and temple bells mingle on my sacred ridge just above Chowrasta. Which hilltop shrine am I?',
    riddleHint: 'Home to Mahakal Temple.',
    answer: 'Observatory Hill & Mahakal Temple',
    options: [
      'Observatory Hill & Mahakal Temple',
      'Tiger Hill',
      'Jalapahar',
      'Sinclairs Ridge',
    ],
    accentColor: '#ec4899',
    fallbackVisual: makeSvgCard('Observatory Hill', '2,104 m • Mahakal Temple', '#831843', '#be185d'),
  },
  {
    id: 'rock-garden',
    name: 'Barbotey Rock Garden',
    elevation: '1,700 m',
    coordinates: { lat: 27.0229, lng: 88.2403 },
    category: 'Nature',
    history:
      'Carved into terraced hillside rocks below Darjeeling town, Chunnu Summer Falls cascades through stone bridges and flower-lined tiers.',
    riddle:
      'Chunnu Summer Falls tumbles down my terraced stone amphitheater below the town. Name this hillside garden.',
    riddleHint: 'Terraced waterfall park 10 km from town.',
    answer: 'Barbotey Rock Garden',
    options: [
      'Barbotey Rock Garden',
      'Lloyd Botanical Garden',
      'Batasia Loop',
      'Happy Valley',
    ],
    accentColor: '#14b8a6',
    fallbackVisual: makeSvgCard('Rock Garden', '1,700 m • Chunnu Summer Falls', '#134e4a', '#0d9488'),
  },
  {
    id: 'njp-siliguri',
    name: 'New Jalpaiguri (NJP) / Siliguri',
    elevation: '117 m',
    coordinates: { lat: 26.6838, lng: 88.4437 },
    category: 'Station',
    history:
      'The Himalayan foothills gateway and southern terminus of the UNESCO Darjeeling Himalayan Railway, where narrow-gauge Toy Train journeys begin.',
    riddle:
      'At the edge of the Terai plains, my narrow-gauge tracks begin the 88-km climb toward the clouds. Name this gateway junction.',
    riddleHint: 'Southern terminus of the DHR Toy Train.',
    answer: 'New Jalpaiguri (NJP) / Siliguri',
    options: [
      'New Jalpaiguri (NJP) / Siliguri',
      'Sukna Station',
      'Kurseong Station',
      'Batasia Loop',
    ],
    accentColor: '#f97316',
    fallbackVisual: makeSvgCard('NJP / Siliguri', '117 m • DHR Gateway Terminus', '#7c2d12', '#ea580c'),
  },
  {
    id: 'sukna-station',
    name: 'Sukna Station',
    elevation: '162 m',
    coordinates: { lat: 26.7875, lng: 88.3622 },
    category: 'Station',
    history:
      'Nestled beside Mahananda Wildlife Sanctuary, Sukna marks the dramatic transition from flat Terai jungle into steep Himalayan forest switchbacks.',
    riddle:
      'Just past the plains and Mahananda’s sal forests, my heritage station signals the first steep mountain climb. Which station am I?',
    riddleHint: 'First foothill station after Siliguri.',
    answer: 'Sukna Station',
    options: [
      'Sukna Station',
      'Kurseong Station',
      'Ghum Station',
      'New Jalpaiguri (NJP) / Siliguri',
    ],
    accentColor: '#84cc16',
    fallbackVisual: makeSvgCard('Sukna Station', '162 m • Foothill Forest Entry', '#365314', '#65a30d'),
  },
  {
    id: 'kurseong-station',
    name: 'Kurseong Station',
    elevation: '1,482 m',
    coordinates: { lat: 26.8797, lng: 88.2772 },
    category: 'Station',
    history:
      'Known as the "Land of White Orchids," Kurseong sits midway along Hill Cart Road where the Toy Train glides right past bustling hillside shops.',
    riddle:
      'Midway up the mountain in the Land of White Orchids, my tracks share the street with tea stalls and misty ridge views. Name this station.',
    riddleHint: 'Midway DHR station at 1,482 m.',
    answer: 'Kurseong Station',
    options: [
      'Kurseong Station',
      'Sukna Station',
      'Batasia Loop',
      'Happy Valley Tea Estate',
    ],
    accentColor: '#38bdf8',
    fallbackVisual: makeSvgCard('Kurseong Station', '1,482 m • Land of White Orchids', '#0c4a6e', '#0284c7'),
  },
];
