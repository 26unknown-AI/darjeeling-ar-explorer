import { ArchivalPage, DarjeelingSite, GatewayStation } from '../types/game';

function makeSvgCard(
  title: string,
  subtitle: string,
  bg1: string,
  bg2: string
): string {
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
    <text x="24" y="180" fill="#ffffff" font-family="system-ui,sans-serif" font-size="20" font-weight="700">${title}</text>
    <text x="24" y="206" fill="rgba(255,255,255,0.82)" font-family="system-ui,sans-serif" font-size="12">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildArchivalPages(
  siteName: string,
  elevation: string,
  coreFacts: {
    era: string;
    origin: string;
    blPlate: string;
    architecture: string;
    ecology: string;
    people: string;
    culture: string;
    route: string;
    conservation: string;
    legacy: string;
    refUrl: string;
  }
): ArchivalPage[] {
  return [
    {
      pageNumber: 1,
      title: `Origins & Site Context (${elevation})`,
      era: coreFacts.era,
      blNote: `British Library India Office Record — Early Darjeeling Survey Folio I (${siteName}).`,
      fact: coreFacts.origin,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 2,
      title: 'Architectural & Spatial Highlights',
      era: 'Built Heritage',
      blNote: `BL Architectural Record — ${siteName}.`,
      fact: coreFacts.architecture,
      referenceUrl: 'https://www.bl.uk/',
    },
    {
      pageNumber: 3,
      title: 'Ecology & Conservation',
      era: 'Biodiversity Record',
      blNote: `BL Botanical & Zoological Memo — Eastern Himalayan Foothills near ${siteName}.`,
      fact: coreFacts.ecology,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Note',
      era: 'Photographic Folio',
      blNote: `BL Photo Archive Note: ${coreFacts.blPlate}`,
      fact: coreFacts.conservation,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 5,
      title: 'People, Culture & Living Legacy',
      era: 'Cultural Chronicle',
      blNote: `BL Ethnographic and Biographical Record — ${siteName}.`,
      fact: `${coreFacts.people} ${coreFacts.culture} ${coreFacts.legacy}`,
      referenceUrl: coreFacts.refUrl,
    },
  ];
}

export const DARJEELING_SITES: DarjeelingSite[] = [
  {
    id: 'ghoom-station-monastery',
    name: 'Ghoom Railway Station & Yiga Choeling Monastery',
    elevation: '2,258 m',
    coordinates: { lat: 27.0072, lng: 88.2467 },
    radiusMeters: 350,
    category: 'Monastery',
    history:
      'Ghoom hosts India’s highest narrow-gauge railway station (2,258 m) alongside Yiga Choeling Monastery (1850), famed for its 15-foot Maitreya Buddha.',
    riddle:
      'At 2,258 meters, steam whistles greet prayer wheels beside a 15-foot Maitreya Buddha founded in 1850. Name this summit station & monastery.',
    riddleHint: 'Highest DHR station & oldest Tibetan monastery in Ghum.',
    answer: 'Ghoom Railway Station & Yiga Choeling Monastery',
    options: [
      'Ghoom Railway Station & Yiga Choeling Monastery',
      'Batasia Loop & War Memorial',
      'Japanese Peace Pagoda',
      'Chowrasta & The Mall',
    ],
    accentColor: '#ef4444',
    fallbackVisual: makeSvgCard(
      'Ghoom & Yiga Choeling',
      '2,258 m • Highest DHR Station & 1850 Monastery',
      '#7f1d1d',
      '#b91c1c'
    ),
    archivalPages: buildArchivalPages(
      'Ghoom Station & Yiga Choeling',
      '2,258 m',
      {
        era: '1850 / 1881',
        origin:
          'Lama Sherab Gyatso founded Yiga Choeling in 1850; three decades later, the Darjeeling Himalayan Railway reached Ghoom summit in 1881.',
        blPlate:
          'Albumen view of Ghoom saddle showing prayer-flag poles beside newly laid 2-foot gauge iron rails.',
        architecture:
          'Traditional Tibetan monastic timber-and-stone halls sit a short walk from the pitched-roof stone station house.',
        ecology:
          'Surrounded by misty Himalayan oak, rhododendron, and cryptomeria groves clinging to Senchal ridge.',
        people:
          'Lama Sherab Gyatso and Gelugpa scholars preserved rare Kangyur and Tengyur woodblock manuscripts here.',
        culture:
          'Butter lamps, dungchen horns, and the annual Cham mask dance anchor Ghoom’s spiritual calendar.',
        route:
          'Marks the crest before the Toy Train descends toward Batasia Loop and Darjeeling town.',
        conservation:
          'Houses a curated DHR Railway Museum inside the station building preserving historic tickets and locomotive relics.',
        legacy:
          'A rare crossroads where 19th-century Himalayan Buddhism meets UNESCO-listed mountain rail engineering.',
        refUrl: 'https://whc.unesco.org/en/list/944/',
      }
    ),
  },
  {
    id: 'padmaja-naidu-zoo',
    name: 'Padmaja Naidu Himalayan Zoological Park',
    elevation: '2,134 m',
    coordinates: { lat: 27.0583, lng: 88.2543 },
    radiusMeters: 350,
    category: 'Nature',
    history:
      'India’s highest-altitude zoological park, globally acclaimed for conservation breeding of the Red Panda, Snow Leopard, and Himalayan Wolf.',
    riddle:
      'High in the Birch Hill mist, I shelter red pandas and snow leopards instead of plains lions. Which conservation park am I?',
    riddleHint: 'Adjoins the Himalayan Mountaineering Institute.',
    answer: 'Padmaja Naidu Himalayan Zoological Park',
    options: [
      'Padmaja Naidu Himalayan Zoological Park',
      'Lloyd Botanical Garden',
      'Happy Valley Tea Estate',
      'Tiger Hill Sunrise Point',
    ],
    accentColor: '#06b6d4',
    fallbackVisual: makeSvgCard(
      'Padmaja Naidu Zoo',
      '2,134 m • Red Panda & Snow Leopard Sanctuary',
      '#164e63',
      '#0e7490'
    ),
    archivalPages: buildArchivalPages(
      'Padmaja Naidu Himalayan Zoological Park',
      '2,134 m',
      {
        era: 'Est. 1958',
        origin:
          'Established on Birch Hill in 1958 to study and protect high-altitude Eastern Himalayan fauna.',
        blPlate:
          'Birch Hill forest canopy documented in early colonial forestry surveys prior to park founding.',
        architecture:
          'Naturalistic hillside enclosures follow steep forested contours rather than flat cages.',
        ecology:
          'Flagship breeding center for the endangered Red Panda (Ailurus fulgens) and Snow Leopard (Panthera uncia).',
        people:
          'Named in 1975 after Padmaja Naidu, Governor of West Bengal and champion of Himalayan wildlife.',
        culture:
          'Educates thousands of students and travelers on mountain biodiversity and bamboo-forest protection.',
        route:
          'Located on Jawahar Parbat (Birch Hill), sharing its ridge entrance with HMI.',
        conservation:
          'First Indian zoo to win the Earth Heroes award for successful Red Panda reintroduction.',
        legacy:
          'Recognized worldwide as a model alpine conservation and breeding sanctuary.',
        refUrl: 'https://pnhzp.gov.in/',
      }
    ),
  },
  {
    id: 'lloyd-botanical-garden',
    name: 'Lloyd Botanical Garden',
    elevation: '1,850 m',
    coordinates: { lat: 27.0418, lng: 88.2611 },
    radiusMeters: 300,
    category: 'Nature',
    history:
      'Laid out in 1878 on 40 acres gifted by William Lloyd, showcasing Sikkim-Himalayan orchids, tree ferns, magnolias, and ancient living-fossil conifers.',
    riddle:
      'Gifted in 1878 below the market ridge, my terraced glasshouses guard rare Himalayan orchids and living-fossil conifers. Name this garden.',
    riddleHint: 'Botanical sanctuary named after William Lloyd.',
    answer: 'Lloyd Botanical Garden',
    options: [
      'Lloyd Botanical Garden',
      'Happy Valley Tea Estate',
      'Chowrasta & The Mall',
      'Padmaja Naidu Himalayan Zoological Park',
    ],
    accentColor: '#22c55e',
    fallbackVisual: makeSvgCard(
      'Lloyd Botanical Garden',
      '1,850 m • Est. 1878 Himalayan Flora',
      '#14532d',
      '#16a34a'
    ),
    archivalPages: buildArchivalPages('Lloyd Botanical Garden', '1,850 m', {
      era: 'Est. 1878',
      origin:
        'Created in 1878 as a hill annex to Calcutta’s Royal Botanic Garden on land donated by banker William Lloyd.',
      blPlate:
        'BL Botanical Herbarium plates of Darjeeling rhododendrons and epiphytic orchids collected in the 1880s.',
      architecture:
        'Divided into upper indigenous Himalayan zones, lower exotic terraces, and Victorian-style orchid conservatories.',
      ecology:
        'Preserves over 1,800 species including Himalayan birch, weeping willow, tree ferns, and Metasequoia.',
      people:
        'Sir George King and early curators catalogued medicinal plants across Sikkim and the Darjeeling hills.',
      culture:
        'A quiet hillside refuge for botanists, painters, and morning walkers.',
      route:
        'Descends just below Victoria Falls and Chowk Bazaar on the western slope.',
      conservation:
        'Maintains a seed bank and herbarium safeguarding endangered Eastern Himalayan alpine flora.',
      legacy:
        'One of India’s oldest living botanical archives of temperate mountain flora.',
      refUrl: 'https://darjeeling.gov.in/',
    }),
  },
  {
    id: 'chowrasta-mall',
    name: 'Chowrasta & The Mall',
    elevation: '2,050 m',
    coordinates: { lat: 27.0445, lng: 88.2651 },
    radiusMeters: 300,
    category: 'Heritage',
    history:
      'The historic pedestrian heart of Darjeeling where four mountain roads converge, lined with Victorian benches, heritage bookshops, and ridge views.',
    riddle:
      'Four mountain roads meet at my car-free promenade where locals gather beneath drifting clouds. What am I?',
    riddleHint: 'Darjeeling’s iconic central square ("Four Roads").',
    answer: 'Chowrasta & The Mall',
    options: [
      'Chowrasta & The Mall',
      'Batasia Loop & War Memorial',
      'Ghoom Railway Station & Yiga Choeling Monastery',
      'Tiger Hill Sunrise Point',
    ],
    accentColor: '#a855f7',
    fallbackVisual: makeSvgCard(
      'Chowrasta & The Mall',
      '2,050 m • Historic Promenade',
      '#4c1d95',
      '#7e22ce'
    ),
    archivalPages: buildArchivalPages('Chowrasta & The Mall', '2,050 m', {
      era: 'c. 1860s',
      origin:
        'Literally "Four Roads," Chowrasta evolved in the mid-19th century as Darjeeling’s pedestrian ridge-top commons.',
      blPlate:
        'BL 1890s postcard view of Mall Road riders, bandstand, and timber-gabled shops.',
      architecture:
        'Open stone plaza encircled by Mall Road loop, colonial-era Oxford Book & Stationery, and cast-iron benches.',
      ecology:
        'Shade-giving dhupi (Cryptomeria japonica) and magnolia trees frame the western amphitheater.',
      people:
        'Nepali poet Bhanubhakta Acharya’s golden statue stands watch over the promenade.',
      culture:
        'Hosts cultural festivals, brass bands, book fairs, and evening community gatherings.',
      route:
        'Connects Observatory Hill, Mall Road, Nehru Road, and the path toward Birch Hill.',
      conservation:
        'Protected as a vehicle-free heritage zone preserving Darjeeling’s walkable core.',
      legacy:
        'The timeless social living room of the Queen of the Hills.',
      refUrl: 'https://darjeeling.gov.in/',
    }),
  },
  {
    id: 'dhr-toy-train',
    name: 'Darjeeling Himalayan Railway (DHR Toy Train)',
    elevation: '2,076 m',
    coordinates: { lat: 27.0419, lng: 88.2627 },
    radiusMeters: 350,
    category: 'Railway',
    history:
      'Constructed between 1879 and 1881 on a 2-foot narrow gauge, the DHR Toy Train climbs 2,000+ meters using ingenious loops and Z-reverses.',
    riddle:
      'Built in 1881 on a 2-foot gauge, my blue B-Class steam engines conquer steep Himalayan grades with loops and Z-reverses. Name me.',
    riddleHint: 'UNESCO World Heritage mountain railway.',
    answer: 'Darjeeling Himalayan Railway (DHR Toy Train)',
    options: [
      'Darjeeling Himalayan Railway (DHR Toy Train)',
      'Happy Valley Tea Estate',
      'Japanese Peace Pagoda',
      'Lloyd Botanical Garden',
    ],
    accentColor: '#f97316',
    fallbackVisual: makeSvgCard(
      'DHR Toy Train',
      '2,076 m • UNESCO 2-Foot Gauge',
      '#7c2d12',
      '#ea580c'
    ),
    archivalPages: buildArchivalPages(
      'Darjeeling Himalayan Railway (DHR)',
      '2,076 m',
      {
        era: '1879–1881',
        origin:
          'Conceived by Franklin Prestage and opened in 1881 to link Siliguri’s plains to Darjeeling’s tea hills.',
        blPlate:
          'BL India Office Railway Folio: Sharp, Stewart & Co. B-Class 0-4-0ST steam locomotive #778.',
        architecture:
          'Uses 610 mm (2-ft) narrow gauge, 5 loops, and 6 Z-reverses without rack-and-pinion gearing.',
        ecology:
          'Climbs from tropical Terai sal forests through subtropical valleys into temperate cloud forest.',
        people:
          'Engineered by Franklin Prestage and maintained by generations of Himalayan loco drivers and firemen.',
        culture:
          'Beloved worldwide as the "Toy Train," running alongside shops and tea stalls on Hill Cart Road.',
        route:
          '88 km journey from New Jalpaiguri through Sukna, Tindharia, Kurseong, and Ghoom to Darjeeling.',
        conservation:
          'Inscribed as a UNESCO World Heritage Site in 1999 for outstanding mountain rail engineering.',
        legacy:
          'One of the last working steam hill railways in the world.',
        refUrl: 'https://whc.unesco.org/en/list/944/',
      }
    ),
  },
  {
    id: 'batasia-loop',
    name: 'Batasia Loop & War Memorial',
    elevation: '2,130 m',
    coordinates: { lat: 27.0156, lng: 88.2464 },
    radiusMeters: 350,
    category: 'Heritage',
    history:
      'Constructed in 1919 as a 360-degree spiral railway loop for the DHR Toy Train, encircling a landscaped Gorkha War Memorial garden.',
    riddle:
      'A miniature steam train spirals 360 degrees around my flower-filled Gorkha War Memorial garden. Name this engineering loop.',
    riddleHint: 'Famous Toy Train spiral between Ghoom and Darjeeling.',
    answer: 'Batasia Loop & War Memorial',
    options: [
      'Batasia Loop & War Memorial',
      'Tiger Hill Sunrise Point',
      'Chowrasta & The Mall',
      'Himalayan Mountaineering Institute (HMI)',
    ],
    accentColor: '#10b981',
    fallbackVisual: makeSvgCard(
      'Batasia Loop',
      '2,130 m • 1919 Spiral & War Memorial',
      '#064e3b',
      '#0f766e'
    ),
    archivalPages: buildArchivalPages(
      'Batasia Loop & War Memorial',
      '2,130 m',
      {
        era: 'Built 1919',
        origin:
          'Engineered in 1919 to ease the steep gradient descending from Ghoom into Darjeeling.',
        blPlate:
          'BL Railway Survey Sketch: 360-degree spiral alignment overlooking Darjeeling ridge.',
        architecture:
          'Circular 50,000 sq ft terraced garden crowned by the 1995 Gorkha War Memorial cenotaph.',
        ecology:
          'Manicured beds of seasonal Himalayan dahlias, irises, and manicured cypresses.',
        people:
          'Honors Gorkha soldiers from Darjeeling who served in post-independence conflicts.',
        culture:
          'Travelers pause at the viewpoint rim for panoramic 360° Kangchenjunga photography.',
        route:
          'Located 5 km below Darjeeling along Hill Cart Road, right after Ghoom.',
        conservation:
          'Maintained jointly by the DHR heritage trust and local war memorial committee.',
        legacy:
          'The single most photographed railway curve in the Eastern Himalayas.',
        refUrl: 'https://whc.unesco.org/en/list/944/',
      }
    ),
  },
  {
    id: 'tiger-hill',
    name: 'Tiger Hill Sunrise Point',
    elevation: '2,590 m',
    coordinates: { lat: 26.9951, lng: 88.2856 },
    radiusMeters: 400,
    category: 'Viewpoint',
    history:
      'The highest summit around Darjeeling (2,590 m), renowned for pre-dawn sunrises turning Kangchenjunga (8,586 m) molten gold.',
    riddle:
      'Before the valley wakes, I turn the world’s third-highest peak to molten gold at 2,590 m. Where do sunrise seekers gather?',
    riddleHint: 'Highest viewpoint above Ghoom.',
    answer: 'Tiger Hill Sunrise Point',
    options: [
      'Tiger Hill Sunrise Point',
      'Japanese Peace Pagoda',
      'Happy Valley Tea Estate',
      'Batasia Loop & War Memorial',
    ],
    accentColor: '#f59e0b',
    fallbackVisual: makeSvgCard(
      'Tiger Hill',
      '2,590 m • Kangchenjunga Dawn',
      '#1e293b',
      '#b45309'
    ),
    archivalPages: buildArchivalPages('Tiger Hill Sunrise Point', '2,590 m', {
      era: '19th Century Survey',
      origin:
        'Named during early trigonometric surveys of the Senchal ridge above Ghoom.',
      blPlate:
        'BL Panoramic Etching: Kangchenjunga massif and distant Everest crest from Senchal.',
      architecture:
        'Two-story stone and glass observation pavilion atop the 2,590 m crest.',
      ecology:
        'Borders Senchal Wildlife Sanctuary, home to barking deer, Himalayan serow, and pheasants.',
      people:
        'Early mountaineers and surveyors used Tiger Hill to sight peaks across Sikkim and Nepal.',
      culture:
        'Pre-dawn tea vendors warm visitors with steaming Darjeeling brew before first light.',
      route:
        '11 km uphill from Darjeeling town via Ghoom and Senchal forest road.',
      conservation:
        'Protected within Senchal catchment reserve, supplying freshwater to Darjeeling.',
      legacy:
        'Unrivaled vantage point where Everest (107 miles away) is visible on crystal-clear dawns.',
      refUrl: 'https://darjeeling.gov.in/',
    }),
  },
  {
    id: 'happy-valley-tea',
    name: 'Happy Valley Tea Estate',
    elevation: '2,100 m',
    coordinates: { lat: 27.0494, lng: 88.2556 },
    radiusMeters: 350,
    category: 'Tea Estate',
    history:
      'Established in 1854, Happy Valley is one of Darjeeling’s oldest and highest tea gardens, crafting muscatel-flavored orthodox teas.',
    riddle:
      'Since 1854, my misty terraced slopes have steeped the "Champagne of Teas." Which estate am I?',
    riddleHint: 'Historic tea garden just below Chowrasta.',
    answer: 'Happy Valley Tea Estate',
    options: [
      'Happy Valley Tea Estate',
      'Lloyd Botanical Garden',
      'Chowrasta & The Mall',
      'Darjeeling Himalayan Railway (DHR Toy Train)',
    ],
    accentColor: '#84cc16',
    fallbackVisual: makeSvgCard(
      'Happy Valley Tea Estate',
      '2,100 m • Orthodox Tea since 1854',
      '#14532d',
      '#4d7c0f'
    ),
    archivalPages: buildArchivalPages('Happy Valley Tea Estate', '2,100 m', {
      era: 'Est. 1854',
      origin:
        'Founded in 1854 by David Wilson as Wilson Tea Estate and later renamed Happy Valley by Tarapada Banerjee.',
      blPlate:
        'BL Commercial Archive: 1880s wooden tea-chest stencils & orthodox rolling room.',
      architecture:
        'Heritage timber-and-corrugated-iron factory housing withering troughs, rollers, and fermenting floors.',
      ecology:
        'Over 400 acres of heirloom Camellia sinensis var. sinensis bushes thriving on steep 2,100 m slopes.',
      people:
        'Generations of skilled tea pluckers craft delicate First, Second, Monsoon, and Autumn Flushes.',
      culture:
        'First-flush spring blossoms and second-flush muscatel grape notes define Darjeeling’s GI-protected tea.',
      route:
        'A 20-minute downhill walk from Chowrasta along Lebong Cart Road.',
      conservation:
        'Pioneered organic and biodynamic cultivation across high-altitude tea terraces.',
      legacy:
        'A living museum of 170+ years of orthodox Himalayan tea craftsmanship.',
      refUrl: 'https://www.teaboard.gov.in/',
    }),
  },
  {
    id: 'hmi-darjeeling',
    name: 'Himalayan Mountaineering Institute (HMI)',
    elevation: '2,134 m',
    coordinates: { lat: 27.0586, lng: 88.2547 },
    radiusMeters: 350,
    category: 'Heritage',
    history:
      'Founded in 1954 to honor Tenzing Norgay and Edmund Hillary’s 1953 Everest ascent, with Tenzing serving as its first Director of Field Training.',
    riddle:
      'Born after the 1953 Everest triumph, I preserve Tenzing Norgay’s ice axe and climbing legacy on Birch Hill. Name me.',
    riddleHint: 'Premier mountaineering school beside the Himalayan Zoo.',
    answer: 'Himalayan Mountaineering Institute (HMI)',
    options: [
      'Himalayan Mountaineering Institute (HMI)',
      'Padmaja Naidu Himalayan Zoological Park',
      'Tiger Hill Sunrise Point',
      'Japanese Peace Pagoda',
    ],
    accentColor: '#3b82f6',
    fallbackVisual: makeSvgCard(
      'HMI Darjeeling',
      '2,134 m • Est. 1954 Tenzing Norgay',
      '#1e3a8a',
      '#2563eb'
    ),
    archivalPages: buildArchivalPages(
      'Himalayan Mountaineering Institute (HMI)',
      '2,134 m',
      {
        era: 'Est. 1954',
        origin:
          'Founded on 4 November 1954 by Jawaharlal Nehru and B.C. Roy to inspire Indian and Himalayan mountaineering.',
        blPlate:
          'BL Expedition Archive: Early 1920s–1953 Everest reconnaissance gear & high-altitude maps.',
        architecture:
          'Stone campus featuring a Mountaineering Museum, relief model of the Himalayas, and Tenzing Rock training crag.',
        ecology:
          'Set within Birch Hill’s temperate oak and magnolia woodland.',
        people:
          'Tenzing Norgay Sherpa served as Director of Field Training; his memorial overlooks Kangchenjunga.',
        culture:
          'Trains basic, advanced, and rescue mountaineering cohorts from across the world.',
        route:
          'Located on Jawahar Parbat (Birch Hill), 2 km from Chowrasta.',
        conservation:
          'Promotes Leave-No-Trace alpine ethics and high-altitude glacier awareness.',
        legacy:
          'The cradle of modern Indian mountaineering.',
        refUrl: 'https://hmidarjeeling.com/',
      }
    ),
  },
  {
    id: 'peace-pagoda',
    name: 'Japanese Peace Pagoda',
    elevation: '2,040 m',
    coordinates: { lat: 27.0322, lng: 88.2683 },
    radiusMeters: 350,
    category: 'Monastery',
    history:
      'Built under the guidance of Nichidatsu Fujii and inaugurated in 1992, this gleaming white stupa on Jalapahar Hill radiates peace across the valley.',
    riddle:
      'My gleaming white dome on Jalapahar Hill carries four golden avatars of Buddha and echoes with evening taiko drums. Who am I?',
    riddleHint: 'Inaugurated in 1992 by Nipponzan-Myohoji.',
    answer: 'Japanese Peace Pagoda',
    options: [
      'Japanese Peace Pagoda',
      'Ghoom Railway Station & Yiga Choeling Monastery',
      'Batasia Loop & War Memorial',
      'Chowrasta & The Mall',
    ],
    accentColor: '#eab308',
    fallbackVisual: makeSvgCard(
      'Japanese Peace Pagoda',
      '2,040 m • Jalapahar Hill Stupa',
      '#334155',
      '#ca8a04'
    ),
    archivalPages: buildArchivalPages('Japanese Peace Pagoda', '2,040 m', {
      era: 'Inaugurated 1992',
      origin:
        'Foundation stone laid in 1972 by Buddhist monk Nichidatsu Fujii; completed and inaugurated in 1992.',
      blPlate:
        'Jalapahar Ridge Reference — panoramic elevation facing Darjeeling town and Kangchenjunga.',
      architecture:
        '93-foot-tall white concrete stupa with four golden reliefs depicting Buddha’s life milestones.',
      ecology:
        'Surrounded by pine and deodar groves on the quiet eastern flank of Jalapahar.',
      people:
        'Built by Japanese monks of Nipponzan-Myohoji alongside local Darjeeling artisans.',
      culture:
        'Daily morning and evening prayer sessions feature rhythmic uchiwa-daiko hand-drum chants.',
      route:
        'A scenic 15-minute uphill walk from Darjeeling town along Jalapahar Road.',
      conservation:
        'Maintained as a serene, zero-noise meditation sanctuary open to all faiths.',
      legacy:
        'One of 80+ Peace Pagodas worldwide dedicated to global harmony.',
      refUrl: 'https://darjeeling.gov.in/',
    }),
  },
];

const SCROLL_JOURNAL_SITE_IDS = [
  'ghoom-station-monastery',
  'padmaja-naidu-zoo',
  'lloyd-botanical-garden',
  'chowrasta-mall',
  'dhr-toy-train',
  'batasia-loop',
  'tiger-hill',
  'happy-valley-tea',
];

export const SCROLL_JOURNAL_PAGE_COUNT = 5;

export const SCROLL_JOURNAL_SITES = SCROLL_JOURNAL_SITE_IDS.map((siteId) => {
  const site = DARJEELING_SITES.find((candidate) => candidate.id === siteId);
  if (!site) {
    throw new Error(`Missing Scroll Journal site: ${siteId}`);
  }
  return site;
});

export interface JournalMilestone {
  year: string;
  event: string;
}

export interface ScrollJournalDocumentPage {
  pageNumber: number;
  title: string;
  era: string;
  upperParagraphs: string[];
  lowerParagraphs: string[];
  milestones?: JournalMilestone[];
  references?: { label: string; url: string }[];
}

export const SCROLL_JOURNAL_DOCUMENTS: Record<
  string,
  ScrollJournalDocumentPage[]
> = {
  'ghoom-station-monastery': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: '1850–1881 onward',
      upperParagraphs: [
        'Ghoom occupies a high saddle on the eastern Himalayan ridge, where Darjeeling’s religious and transport histories meet. Yiga Choeling Monastery is conventionally dated to 1850 and associated with Lama Sherab Gyatso. Its establishment belongs to a period when Himalayan Buddhist communities maintained teaching, ritual, and manuscript traditions across a region increasingly connected to colonial hill stations and new roads.',
        'The monastery became known for its large Maitreya Buddha image and for a Gelugpa lineage of practice. Its story is not simply a colonial-era attraction: it reflects Tibetan Buddhist networks, local patronage, and the work of resident monastics. The name Ghoom, also written Ghum, came to identify both the settlement and the nearby railway summit.',
      ],
      lowerParagraphs: [
        'The Darjeeling Himalayan Railway reached Ghoom during the line’s construction and opened through to Darjeeling in 1881. The station brought scheduled steam travel to the ridge while the monastery continued its own calendar of worship. This juxtaposition—rail timetable beside prayer schedule—gives the site its distinctive historical character and helps explain why Ghoom became a landmark in accounts of Darjeeling.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Monastic and railway fabric',
      upperParagraphs: [
        'Yiga Choeling’s compound is read as a working religious place rather than a single monument. The prayer hall, image shrine, courtyard, and surrounding devotional spaces organize movement from the public threshold toward quieter interior practice. Painted surfaces, ritual furnishings, and the Maitreya image form an integrated setting; their significance depends on use and care as much as on architectural appearance.',
        'At the nearby station, the railway negotiates the steep gradient by contouring the mountain rather than tunnelling through it. The two-foot (610 mm) gauge and the line’s tight curves are part of a larger engineering system of loops and reverses. Ghoom, at roughly 2,258 metres, is the line’s celebrated summit station, where track, platform, road, and settlement occupy a narrow ridge.',
      ],
      lowerParagraphs: [
        'The walk between monastery and station is short in map distance but crosses a busy mountain settlement. Buildings, road traffic, rail operations, and religious activity share limited ground. A careful site reading therefore notices sightlines, slopes, drainage, and pedestrian crossings—not only the station façade or the monastery’s most photographed image.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Eastern Himalayan ridge environment',
      upperParagraphs: [
        'Ghoom’s elevation produces cool, wet conditions for much of the year. Mist, wind, and heavy monsoon rain shape the settlement’s vegetation and the weathering of its buildings. The surrounding ridge supports temperate woodland and planted trees; local walks may reveal mosses and epiphytes in damp places, while open slopes and road edges support a more disturbed mix of garden and roadside plants.',
        'This is a lived-in mountain landscape, not an isolated wilderness reserve. Railway embankments, retaining walls, houses, shrines, and footpaths divide habitat into small patches. Birds and small mammals use these wooded pockets and connected slopes, but species records should be checked against a current field survey rather than inferred from a single sighting or a general Darjeeling checklist.',
      ],
      lowerParagraphs: [
        'The environmental history of Ghoom is closely tied to water and slope stability. Monsoon runoff can erode cut slopes and carry sediment toward drains; unmanaged litter and vehicle emissions affect the station precinct. Protecting mature trees, keeping drains open, and directing visitors along established paths are practical ways to preserve both the ridge setting and the heritage structures.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Photographic interpretation',
      upperParagraphs: [
        'A period view of Ghoom might frame the saddle as a meeting of rail and monastery: narrow-gauge track in the foreground, a station structure on the slope, and prayer flags or a monastery roofline in the distance. Late nineteenth-century albumen prints and later silver-gelatin photographs can document such changes, but a specific image should be cited only after its catalogue record, date, and attribution have been checked.',
        'For a responsible archival caption, record the photographer or collection when known, the direction of view, the visible railway works, and any uncertainty in dating. Compare the historic frame with a present-day photograph from the same viewpoint. That pairing makes changes in trackside construction, road width, vegetation, and settlement legible without presenting an illustrative reconstruction as a verified British Library object.',
      ],
      lowerParagraphs: [
        'The chronology below distinguishes dated milestones from the broader continuity of monastic life. It is a concise guide for comparing documentary photographs with the present landscape; it does not imply that every milestone is represented by a surviving photograph in one archive.',
      ],
      milestones: [
        { year: '1850', event: 'Yiga Choeling Monastery is traditionally dated to its foundation under Lama Sherab Gyatso.' },
        { year: '1879–1881', event: 'Construction of the Darjeeling Himalayan Railway advances to Ghoom and Darjeeling.' },
        { year: '1881', event: 'The railway opens through to Darjeeling, establishing Ghoom as its high summit station.' },
        { year: '1999', event: 'The Darjeeling Himalayan Railway is inscribed as part of the UNESCO Mountain Railways of India.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Living heritage',
      upperParagraphs: [
        'Yiga Choeling remains a place of worship and community life. Visitors should treat prayer halls and ritual objects as active religious spaces: ask before photographing ceremonies, follow local guidance, and keep noise low. The Maitreya image is an important devotional focus, not merely a scenic backdrop. The railway station is similarly active infrastructure, so access and photography must respect railway safety.',
        'Conservation here calls for coordinated care. Monastery custodians maintain religious fabric and practice; railway authorities look after operational assets; local residents manage the shared streets and slopes. Interpretation should acknowledge both systems and avoid treating the monastery as a railway exhibit or the station as a detached engineering relic.',
      ],
      lowerParagraphs: [
        'The links below lead to the UNESCO railway record and the Darjeeling district’s official visitor information. For detailed monastic history, researchers should consult the monastery and Buddhist studies collections directly and distinguish community histories from later tourist summaries.',
      ],
      references: [
        { label: 'UNESCO World Heritage Centre — Mountain Railways of India', url: 'https://whc.unesco.org/en/list/944/' },
        { label: 'Darjeeling District — Official Tourist Places Directory', url: 'https://darjeeling.gov.in/tourist-places/' },
      ],
    },
  ],
  'padmaja-naidu-zoo': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: '1958 onward',
      upperParagraphs: [
        'The Padmaja Naidu Himalayan Zoological Park was established in 1958 on the wooded slopes of Birch Hill. Its creation reflected a growing recognition that Himalayan wildlife required institutions able to study mountain species and manage them in conditions unlike the lowland zoological gardens familiar to most visitors. The park’s altitude and cool climate are central to its identity.',
        'The institution was renamed for Padmaja Naidu, public servant and former Governor of West Bengal, in 1975. Over time, the park became particularly associated with conservation breeding and public education for threatened high-altitude fauna. Its history should be read as a continuing scientific and civic programme, shaped by changing standards for animal welfare, habitat design, and conservation practice.',
      ],
      lowerParagraphs: [
        'The park’s public role is inseparable from Darjeeling’s wider landscape. It sits within a town where tourism, settlement, and forest patches meet, and it shares the Birch Hill area with other institutions. A good historical account therefore records both the park’s institutional milestones and the ecological responsibilities that come with operating a zoological collection in a mountain environment.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Hillside habitat planning',
      upperParagraphs: [
        'The zoo is arranged along steep, forested ground rather than on a level urban grid. Paths rise and turn with the contour, connecting animal habitats, service areas, viewing points, and visitor facilities. This topography influences how people move through the park and how keepers transport food, maintain enclosures, and monitor animals in changing weather.',
        'Enclosure design for mountain wildlife must balance visibility with shelter, climbing or retreat space, drainage, and secure separation. Red pandas benefit from arboreal complexity and retreat opportunities; snow leopards need robust vertical structure and space to move away from crowds. These are principles for evaluating the design, not a substitute for the park’s current husbandry plans.',
      ],
      lowerParagraphs: [
        'At a visitor scale, the hillside makes a slow, one-way walk more appropriate than rushing between displays. Signage and railings should protect planting and keep visitors at a respectful distance. Improvements to paths and accessible interpretation must also avoid excessive cutting into slopes, where poorly controlled runoff can destabilize soil.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Conservation breeding',
      upperParagraphs: [
        'The park is widely recognized for conservation work involving red pandas and snow leopards, two emblematic Himalayan mammals with very different ecological needs. Red pandas are forest specialists associated with temperate broadleaf and conifer forests with bamboo in their habitat. Snow leopards range across rugged high-mountain terrain, where prey availability, connected habitat, and low human disturbance all matter.',
        'Captive breeding is one tool within a larger conservation strategy, not a replacement for protecting wild populations. It requires managed breeding records, veterinary care, genetic planning, suitable nutrition, and careful decisions about transfers or release. Public interpretation should explain these limits and connect the animals seen in care to threats in their native landscapes.',
      ],
      lowerParagraphs: [
        'Birch Hill’s temperate woodland is itself part of the story. Native trees, understorey plants, and shaded corridors provide a cooler microclimate and help soften the boundary between the zoo and town. Habitat restoration, invasive-plant management, clean water, and quiet visitor behaviour support the quality of this setting even where the animals are managed under human care.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Institutional photographic record',
      upperParagraphs: [
        'A useful archival photograph sequence would follow the park from its early institutional landscape to its current conservation role: hillside clearing and paths, early visitor infrastructure, changes to habitat boundaries, and later interpretive displays. Historical zoo photographs require especially careful captions, since older images may show husbandry practices that would not meet present welfare standards.',
        'An albumen print from the late nineteenth century would predate the park’s 1958 founding and could only document the wider Birch Hill landscape. A postwar silver-gelatin or colour photograph may document the institution itself. Do not assign a British Library collection number or claim that a particular enclosure appears in an archival image until that item has been located and catalogued.',
      ],
      lowerParagraphs: [
        'The milestones below summarize the institution’s public history and the continuing shift from display toward conservation education. Exact institutional dates and programme details should be confirmed against the park’s current official materials before publication.',
      ],
      milestones: [
        { year: '1958', event: 'The Himalayan Zoological Park is established at Birch Hill in Darjeeling.' },
        { year: '1975', event: 'The park takes the name Padmaja Naidu Himalayan Zoological Park.' },
        { year: 'Late 20th century onward', event: 'Specialized high-altitude conservation breeding becomes a defining part of its public profile.' },
        { year: 'Today', event: 'Visitor education and animal care remain central to the park’s conservation role.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Wildlife stewardship',
      upperParagraphs: [
        'For Darjeeling residents and visitors, the zoo is often a first encounter with red pandas and other Himalayan wildlife. That visibility creates an opportunity to explain habitat loss, fragmentation, poaching, climate pressure, and the value of long-term field research without implying that one institution can solve those problems alone.',
        'Responsible conservation interpretation avoids promising releases or breeding outcomes unless the park documents them. Visitors should never feed animals, tap barriers, or use flash where prohibited. The institution’s professional staff and current animal-care rules take precedence over older travel writing and unofficial social-media claims.',
      ],
      lowerParagraphs: [
        'The official district visitor directory and the park’s institutional site are the appropriate starting points for current access, programme, and conservation information. A page-level record should note the date that web references were checked because animal collections and active conservation programmes can change.',
      ],
      references: [
        { label: 'Padmaja Naidu Himalayan Zoological Park — Official Website', url: 'https://pnhzp.gov.in/' },
        { label: 'Darjeeling District — Official Tourist Places Directory', url: 'https://darjeeling.gov.in/tourist-places/' },
      ],
    },
  ],
  'lloyd-botanical-garden': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: 'Established 1878',
      upperParagraphs: [
        'Lloyd’s Botanical Garden was established in 1878 on land provided by William Lloyd. The Darjeeling district’s official account describes the original acquisition as about forty acres and the garden as a distant annexe of the Calcutta Botanical Garden. Its founding belongs to the nineteenth-century expansion of botanical collecting, plant exchange, and scientific cataloguing across the British Indian hill stations.',
        'The garden’s purpose developed beyond a scenic public walk. A living collection made it possible to observe, compare, and maintain plants from different elevations and climates. Darjeeling’s cool, wet conditions allowed Himalayan species to be cultivated near an urban centre, while the garden’s institutional links connected local landscapes to wider botanical networks.',
      ],
      lowerParagraphs: [
        'Its modern identity rests on that layered history: a public garden, a repository of cultivated diversity, and a place where scientific collections and recreation share limited ground. Plant labels, accession histories, and horticultural records are therefore as important to its heritage as the visible paths and glass structures.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Terraced garden design',
      upperParagraphs: [
        'The garden occupies a sloping site below the town. Paths, terraces, beds, lawns, and sheltered growing spaces adapt the collection to changes in elevation, exposure, and moisture. The visitor’s route is not a neutral line through scenery: it reveals how gardeners have organized plants by habitat, horticultural need, and display while negotiating a steep hillside.',
        'Glasshouses and protected cultivation areas extend the range of plants that can be maintained in the local climate. They buffer temperature and humidity for collections that need conditions different from the open terraces. Their operation depends on glazing, ventilation, drainage, shade, and regular maintenance, so these modest structures are part of the garden’s working architecture.',
      ],
      lowerParagraphs: [
        'A botanical garden’s layout must support both public circulation and careful horticulture. Visitors benefit from clear, legible routes and labels; staff need paths for tools, soil, water, and plant care. Erosion control and drainage are especially important on Darjeeling’s rainy slopes, where foot traffic and runoff can damage beds and retaining edges.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Living plant collections',
      upperParagraphs: [
        'Lloyd’s is known for cultivated Himalayan flora, including orchids, rhododendrons, tree ferns, and conifers. The eastern Himalaya supports exceptional plant diversity because steep elevation gradients, monsoon moisture, and varied exposures create many ecological niches over short distances. A garden collection can make some of that variation visible, but it is not a complete sample of wild ecosystems.',
        'Orchids illustrate the need for precise interpretation. Terrestrial and epiphytic species occupy different substrates and moisture regimes; their successful cultivation depends on understanding those relationships rather than treating every orchid as a greenhouse ornament. Similarly, conifers and other long-lived trees preserve a visible record of horticultural choices and may outlast several generations of garden staff.',
      ],
      lowerParagraphs: [
        'The garden’s conservation value depends on documented provenance, careful propagation, and the responsible exchange of plant material. Rare species should not be collected from the wild for display. Maintaining labels, accession records, seed sources, and living specimens allows the garden to contribute to education and ex-situ conservation while respecting habitat protection outside its boundary.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Botanical documentation',
      upperParagraphs: [
        'Botanical photography often serves two purposes: it records a plant’s scientific features and captures the designed garden in its setting. A nineteenth-century albumen print may show a formal path, glasshouse, or specimen tree; a later silver-gelatin image can record changes in planting and public use. Close views of flowers are useful only when linked to reliable identification and date information.',
        'A catalogue-quality note should state the image process when known, creator, date range, viewpoint, and visible collection features. For comparative work, repeat the historic camera position and describe what has changed: canopy, path alignment, glasshouse form, or planting density. These are research methods for a local photo archive, not claims that a particular British Library plate depicts Lloyd’s Garden.',
      ],
      lowerParagraphs: [
        'The chronology pairs the garden’s documented foundation with later interpretation milestones. The original district record is the primary reference for the 1878 date and William Lloyd’s contribution; later planting histories should be attributed to garden records when available.',
      ],
      milestones: [
        { year: '1878', event: 'The garden is established on land provided by William Lloyd.' },
        { year: 'Late 19th century', event: 'The garden operates as a Darjeeling annexe to the Calcutta Botanical Garden.' },
        { year: '20th century', event: 'Horticultural and public uses continue as the town and visitor infrastructure expand.' },
        { year: 'Today', event: 'Living collections and garden records remain essential to its scientific and heritage value.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Public garden and living archive',
      upperParagraphs: [
        'The garden offers a quieter counterpoint to Darjeeling’s busy ridge streets. Residents, students, gardeners, and visitors encounter plants through seasonal change rather than through a static display. That everyday use is part of its cultural value, while its long history makes the garden a place to discuss how colonial botany, public recreation, and contemporary conservation have intersected.',
        'Conservation priorities include maintaining healthy collections, improving plant identification, managing invasive species, conserving water, and protecting mature trees and historic structures. A living collection is vulnerable to storms, pests, disease, and changing climate. Practical stewardship therefore depends on horticultural knowledge and documented collection histories as much as on restoration of visible fabric.',
      ],
      lowerParagraphs: [
        'The Darjeeling District page provides the verified foundation date, land history, visitor photographs, and access information. Its photo gallery is a useful modern comparison set; archival claims should be separately sourced from a named institutional catalogue.',
      ],
      references: [
        { label: 'Darjeeling District — Lloyd Botanical Garden', url: 'https://darjeeling.gov.in/tourist-place/lloyd-botanical-garden/' },
        { label: 'Darjeeling District — Lloyd Botanical Garden Photo Gallery', url: 'https://darjeeling.gov.in/gallery/lloyds-botanical-garden/' },
      ],
    },
  ],
  'chowrasta-mall': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: 'Hill-station public space',
      upperParagraphs: [
        'Chowrasta, whose name means a meeting of four roads, occupies the ridge at the heart of Darjeeling. The open square and adjoining Mall developed as the town grew into a colonial hill station in the nineteenth century. Its setting offered a cool, walkable public realm, and its position at the convergence of routes made it a natural place to meet, promenade, and look across the mountain landscape.',
        'Unlike a palace or station, Chowrasta’s history is chiefly social. Residents, visitors, traders, performers, and civic groups have used the square in different ways over time. Old photographs can show changes in dress, transport, shopfronts, tree cover, and public furniture, but they must be read with attention to the date and occasion of each image.',
      ],
      lowerParagraphs: [
        'The Mall loop links the square with nearby ridge roads and public landmarks. As Darjeeling expanded, traffic and tourism placed increasing pressure on this shared space. Its continuing role depends on keeping the central promenade hospitable to pedestrians and preserving the open character that distinguishes it from the surrounding commercial streets.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Ridge-top civic landscape',
      upperParagraphs: [
        'Chowrasta is an urban room shaped by terrain: a broad, relatively level gathering space on a narrow ridge, enclosed by buildings and connected streets. Its edges matter as much as its centre. Benches, trees, steps, shopfronts, and paths determine how people pause, circulate, and orient themselves toward the surrounding hills.',
        'The Mall is not a single engineered structure but a route system following the contours of the ridge. Its curved alignment avoids unnecessary steep climbs and ties together neighbourhoods, viewpoints, and civic destinations. Drainage and paving are crucial in the monsoon, when water running across a steep pedestrian surface can make the route unsafe and accelerate erosion.',
      ],
      lowerParagraphs: [
        'The square’s small-scale details—seating, retaining walls, planting, lighting, and accessible approaches—shape the experience of the whole centre. New infrastructure should preserve clear sightlines and pedestrian movement. Conservation here means maintaining a coherent public landscape, not freezing every shopfront or street use at one historic moment.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Urban ridge ecology',
      upperParagraphs: [
        'The ridge-top setting gives Chowrasta a distinctive microclimate. Wind, cloud, sunlight, and monsoon showers change quickly, while mature trees provide shade, shelter, and habitat within a dense town centre. Native and long-established ornamental plantings connect the public square to the wider temperate forests of the Darjeeling hills.',
        'Urban wildlife uses the trees and roofs as stepping stones across the built landscape. Birds and insects may be encountered in the square, but sightings vary with season and disturbance. Their presence depends on healthy trees, mixed planting, and connected green spaces, rather than on decorative planting alone.',
      ],
      lowerParagraphs: [
        'Ecological care in a public square is practical: protect root zones from paving pressure, retain mature trees where safe, select planting suited to local rainfall, and keep litter out of drains. Quiet pedestrian space also reduces some forms of disturbance. These measures preserve the landscape qualities that make the ridge an attractive shared civic place.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Public-space photographic record',
      upperParagraphs: [
        'A historic photograph of Chowrasta is most informative when it includes the square’s edges: the Mall approach, benches, trees, and surrounding building fronts. Albumen prints from the late nineteenth century and silver-gelatin images from the twentieth may reveal how the promenade changed as Darjeeling’s visitor economy and civic life developed.',
        'Record the camera position, direction of view, visible weather, and any temporary event before comparing images. A repeated view can show changing canopy, paving, commercial signage, and pedestrian use. Avoid assigning an archive, photographer, or exact year from appearance alone; catalogue data and corroborating records are needed for a defensible archival caption.',
      ],
      lowerParagraphs: [
        'The milestones below describe broad phases of the square’s public life. Because Chowrasta is an evolving civic place rather than a single dated building, specific changes should be tied to municipal records, dated photographs, or local histories.',
      ],
      milestones: [
        { year: '19th century', event: 'Darjeeling develops as a hill station and Chowrasta becomes its central ridge-top meeting place.' },
        { year: 'Late 19th–early 20th century', event: 'Promenade culture, shops, public seating, and visitor routes appear in period descriptions and photographs.' },
        { year: '20th century', event: 'The square continues as a civic gathering point as the surrounding town grows.' },
        { year: 'Today', event: 'Pedestrian use and heritage character remain central to the Mall and Chowrasta experience.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Living civic heritage',
      upperParagraphs: [
        'Chowrasta’s importance lies in repeated everyday use: conversations, public meetings, informal performance, family walks, and the simple act of watching cloud move across the ridge. The square is not only a visitor viewpoint; it is a shared civic space where Darjeeling’s many communities make the town visible to itself.',
        'Stewardship should keep the space accessible, clean, and safe while respecting local patterns of use. Sensitive lighting, well-maintained seating, careful tree work, and clear pedestrian access can support both residents and visitors. Commercial activity and events should be managed so they do not crowd out the open public character that gives Chowrasta its value.',
      ],
      lowerParagraphs: [
        'The Darjeeling District record provides the official description and photographs of Chowrasta Mall. The district gallery is especially useful for comparing present-day views with older photographs; archival attributions should be checked against their original catalogues.',
      ],
      references: [
        { label: 'Darjeeling District — Chowrasta Mall', url: 'https://darjeeling.gov.in/tourist-place/chowrasta-mall/' },
        { label: 'Darjeeling District — Chowrasta Mall Photo Gallery', url: 'https://darjeeling.gov.in/gallery/chaurasta-mall/' },
      ],
    },
  ],
  'dhr-toy-train': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: '1879–1881 onward',
      upperParagraphs: [
        'The Darjeeling Himalayan Railway grew from the need to connect the Bengal plains with the hill station of Darjeeling. Franklin Prestage, an agent of the Eastern Bengal Railway, proposed a light railway in the 1870s. Construction proceeded from Siliguri through the foothills and hills, reaching Darjeeling in 1881. The line’s opening made it a practical passenger route as well as a remarkable demonstration of mountain railway engineering.',
        'The railway carried people, mail, supplies, and tea, linking communities that had previously relied on slower road journeys. Its history includes colonial infrastructure and commercial priorities, but also the labour, skills, and adaptation of railway workers and hill communities. The familiar name “Toy Train” should not obscure the line’s function as a working transport system.',
      ],
      lowerParagraphs: [
        'The route’s heritage value is inseparable from continued operation. Stations, locomotives, track alignments, and maintenance practices form a connected technical landscape. UNESCO recognizes the Darjeeling line as part of the Mountain Railways of India for its ingenious response to the terrain; preservation therefore includes both historic fabric and the knowledge required to keep the railway moving.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: '610 mm gauge mountain railway',
      upperParagraphs: [
        'The DHR uses a narrow two-foot (610 mm) gauge and follows the contours of the Himalayan foothills. Rather than relying on a conventional rack system, the line manages steep gradients through carefully selected alignments, tight curves, loops, and reverses. The track winds through towns and alongside roads, making railway engineering unusually visible in the everyday landscape.',
        'Loops allow a train to gain or lose height while turning around a hillside; reverses change direction on short lengths of track to negotiate steep terrain. The route’s built elements include bridges, retaining works, cuttings, stations, and water or servicing facilities. Their scale is modest, but together they form a complex and fragile engineering system.',
      ],
      lowerParagraphs: [
        'A train journey is also a lesson in spatial design. Track shares narrow corridors with roads, shops, homes, and foot traffic. Safe operation requires disciplined separation at crossings and careful maintenance of drainage and slopes. Conservation decisions must consider the railway as a complete route, since a single altered section can weaken the integrity of the whole landscape.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Terai-to-temperate elevation gradient',
      upperParagraphs: [
        'The railway climbs through sharply changing ecological zones, from the warm Terai plains toward the cool temperate hills. Along the way, vegetation shifts with elevation, rainfall, soil, and land use. Forest patches, tea landscapes, settlement gardens, and roadside growth form a varied mosaic rather than an uninterrupted wilderness corridor.',
        'This ecological gradient is part of the route’s visual and interpretive value. Passengers can observe changes in canopy, cultivated land, and cloud conditions over a relatively short journey. The corridor also intersects sensitive slopes and watercourses, where poorly managed runoff or vegetation clearance can contribute to erosion and landslides.',
      ],
      lowerParagraphs: [
        'Railway stewardship includes reducing waste, maintaining drains and culverts, stabilizing cut slopes with site-appropriate methods, and limiting disturbance to nearby habitats. Train operations and conservation can coexist when maintenance planning recognizes local ecology. The heritage story should describe the mountain environment as an active force that continues to shape the line.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Railway survey and operating views',
      upperParagraphs: [
        'Railway archives commonly preserve survey views, construction scenes, station portraits, locomotive photographs, and travel images. Albumen prints may document the early line, while silver-gelatin photographs and later formats show operating changes. For the DHR, a useful frame records the train in relation to the terrain—curve, retaining work, road, settlement, or station—rather than isolating a locomotive from its setting.',
        'A rigorous photo note records the collection and catalogue identifier, photographer where known, date or date range, location, direction, and visible technical features. Compare these with a modern field plate from the same viewpoint. Never label an image as a British Library item merely because it looks period-appropriate; cite the catalogue record that confirms its provenance.',
      ],
      lowerParagraphs: [
        'The chronology connects the railway’s construction to its continuing heritage status. The exact dates and route details below follow the UNESCO World Heritage Centre’s summary and should be supplemented with railway operating records for station-specific histories.',
      ],
      milestones: [
        { year: '1878', event: 'Franklin Prestage advances the proposal for a light railway linking the plains and Darjeeling.' },
        { year: '1879', event: 'Construction of the Darjeeling Himalayan Railway begins.' },
        { year: '1881', event: 'The railway opens to Darjeeling and becomes the first major Indian hill passenger railway.' },
        { year: '1999', event: 'The DHR is inscribed on the UNESCO World Heritage List.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Operating World Heritage',
      upperParagraphs: [
        'The DHR is a working symbol of Darjeeling, but it is also a living workplace. Drivers, station staff, workshop teams, track maintainers, and local residents all contribute to the railway’s daily life. The “Toy Train” nickname is affectionate, yet the railway deserves interpretation as serious infrastructure and as a record of technical knowledge developed for steep terrain.',
        'Conservation requires routine maintenance, trained staff, careful control of incompatible development, and attention to landslide and drainage risk. Tourism revenue can support awareness, but visitor behaviour must respect crossings, platforms, and railway instructions. The line’s integrity depends on preserving its route, operating practices, stations, and relationship to the surrounding mountain towns.',
      ],
      lowerParagraphs: [
        'UNESCO’s World Heritage record is the principal international reference for the railway’s history and significance. The Darjeeling District visitor directory adds local context; current train operations and access should always be confirmed with the railway before travel.',
      ],
      references: [
        { label: 'UNESCO World Heritage Centre — Mountain Railways of India', url: 'https://whc.unesco.org/en/list/944/' },
        { label: 'Darjeeling District — Official Tourist Places Directory', url: 'https://darjeeling.gov.in/tourist-places/' },
      ],
    },
  ],
  'batasia-loop': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: 'Railway loop and 1995 memorial',
      upperParagraphs: [
        'Batasia Loop lies between Ghoom and Darjeeling on the Darjeeling Himalayan Railway. The loop is a response to a practical problem: the railway needed to lose height on a steep descent without abandoning its narrow-gauge alignment. The site later became a celebrated viewpoint and a place of remembrance, joining engineering history with public commemoration.',
        'At the centre of the landscaped loop stands the Gorkha War Memorial. The Darjeeling District account records that it was constructed by the District Sainik Board to commemorate Gorkha soldiers who died in service after Indian independence, and that it was sanctified on 22 March 1995. That date distinguishes the memorial’s history from the older railway infrastructure around it.',
      ],
      lowerParagraphs: [
        'Batasia’s history is therefore layered rather than singular: railway construction, garden development, memorialization, and tourism occupy the same small area. Interpretation should make those layers clear and avoid confusing the memorial’s 1995 date with the earlier railway engineering that gave the site its circular form.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Curved track and hillside descent',
      upperParagraphs: [
        'The railway line turns through a broad loop, allowing the train to negotiate a descent that would be difficult on a direct alignment. The track’s curve is visible from the landscaped interior and from the perimeter viewpoint, where visitors can understand the train’s movement in relation to the ridge. It is an elegant solution achieved through route geometry rather than a single monumental structure.',
        'The site is arranged as a circular railway landscape with planted slopes, paths, viewing edges, and a central memorial. Its open sightlines make the engineering legible, but the space is also carefully managed as a garden and visitor destination. Track, retaining edges, footpaths, and drainage must function together on a steep, rain-exposed hillside.',
      ],
      lowerParagraphs: [
        'From the loop, the railway descends roughly 300 metres (about 1,000 feet) toward Darjeeling according to the district’s visitor account. The exact elevation change depends on the segment being measured. The important design principle is the way the curve lengthens the route and moderates the descent while retaining a dramatic relationship to the surrounding landscape.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Managed hillside garden',
      upperParagraphs: [
        'Batasia’s gardens sit in a high, wet mountain climate. Seasonal flowers and maintained lawns soften the railway infrastructure, while shrubs and trees help frame views toward the surrounding hills. The planting is primarily a designed public landscape and should not be confused with a natural alpine meadow or a complete representation of local forest ecology.',
        'The wider ridge supports birds and other wildlife that move through patches of vegetation, gardens, and wooded slopes. Maintaining mature planting and connections to nearby habitat can benefit this movement. Visitor pressure, trampling, litter, and informal shortcuts can damage roots and expose soil, especially during the monsoon.',
      ],
      lowerParagraphs: [
        'Site care should focus on durable native or locally suitable planting, erosion-resistant paths, functioning drains, and separation between visitors and active track. Seasonal horticulture can remain part of the visitor experience while better interpretation explains the difference between cultivated display and the ecological communities of the Eastern Himalaya.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Railway landscape and memorial record',
      upperParagraphs: [
        'Historic railway photography can show the loop before the present garden matured, documenting track alignment, retaining work, and the open slope around it. A later image can record the memorial and established planting. Albumen or silver-gelatin process identification should be based on the physical photograph or catalogue description, not guessed from a low-resolution digital copy.',
        'For a comparative field plate, photograph from the same perimeter viewpoint and include the railway curve, central garden, and distant ridge. Note train direction, weather, and seasonal planting. A photo ledger can describe visible changes without claiming a particular historic frame belongs to the British Library unless its catalogue record confirms that provenance.',
      ],
      lowerParagraphs: [
        'The chronology separates the engineering landscape from the memorial’s later creation. The district’s official visitor page is the source for the memorial’s dedication date and the local description of the loop.',
      ],
      milestones: [
        { year: '1879–1881', event: 'The DHR is built and opened, creating the railway context for the Ghoom–Darjeeling descent.' },
        { year: 'Early 20th century', event: 'The loop becomes a recognizable feature of the railway’s mountain alignment.' },
        { year: '22 March 1995', event: 'The Gorkha War Memorial is sanctified at the centre of the loop.' },
        { year: '1999', event: 'The DHR receives UNESCO World Heritage inscription as part of Mountain Railways of India.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Engineering heritage and remembrance',
      upperParagraphs: [
        'Batasia is both a celebrated railway viewpoint and a memorial space. The central monument commemorates Gorkha soldiers who gave their lives in service of India; visitors should approach it with the respect due to a place of remembrance. The railway loop, garden, and memorial together make a compact but layered public landscape.',
        'Conservation depends on protecting railway operations, maintaining the memorial and its surroundings, and managing visitor movement on the hillside. Clear crossings, safe viewing areas, clean drains, and careful planting help prevent damage. Interpretation should identify the memorial’s purpose accurately and avoid turning its commemorative function into a decorative backdrop.',
      ],
      lowerParagraphs: [
        'The district’s official page documents the loop, the memorial, and the sanctification date. UNESCO provides the wider World Heritage context for the railway engineering that passes through Batasia.',
      ],
      references: [
        { label: 'Darjeeling District — Batasia Loop & Gorkha War Memorial', url: 'https://darjeeling.gov.in/tourist-place/batasia-loop-gorkha-war-memorial/' },
        { label: 'UNESCO World Heritage Centre — Mountain Railways of India', url: 'https://whc.unesco.org/en/list/944/' },
      ],
    },
  ],
  'tiger-hill': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: 'Senchal ridge viewpoint',
      upperParagraphs: [
        'Tiger Hill is a high point on the Senchal ridge above Darjeeling and Ghoom. Its public identity grew from the geography of the Eastern Himalaya: on clear mornings the ridge offers a wide view toward Kanchenjunga and, farther away, Everest. The site became a destination for dawn visitors who travel before sunrise to watch light reach the highest peaks.',
        'The viewpoint also belongs to a longer history of Himalayan surveying and mountain observation. Surveyors, residents, travellers, and photographers have used high ridges to understand the shape of the landscape. Rather than attribute the site’s fame to a single founder, its history is best described through this accumulated use and its relationship to the nearby Senchal protected landscape.',
      ],
      lowerParagraphs: [
        'The Darjeeling District account notes the distance to Everest as approximately 107 miles and explains why Kanchenjunga can appear higher in the view despite Everest’s greater elevation. These observations depend on atmospheric clarity and perspective; the panorama is an experience of geography, not a reliable substitute for measured scale.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Observation point and access route',
      upperParagraphs: [
        'Tiger Hill’s principal structure is the viewing platform or observation facility, positioned to open the panorama while sheltering visitors from cold, wind, and weather. Sightlines are the central design feature: the best viewing edges orient toward the Himalayan range, while circulation needs to accommodate groups arriving in darkness and moving through the site at dawn.',
        'Road access from Darjeeling passes through Ghoom and the Senchal area. The route’s final approach is shaped by mountain gradients, forest edges, and limited parking space. Safe layout requires clear pedestrian routes away from vehicles, barriers at exposed edges, and lighting that supports arrival without overwhelming the night sky or disturbing nearby habitat.',
      ],
      lowerParagraphs: [
        'Facilities at a summit viewpoint should be planned for peak arrival periods, not only quiet afternoons. Toilets, waste collection, drainage, and emergency access need to cope with concentrated visitor flows. Keeping the horizon visually open while providing safe, durable infrastructure is the main architectural challenge.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'Senchal Wildlife Sanctuary landscape',
      upperParagraphs: [
        'Tiger Hill lies close to Senchal Wildlife Sanctuary, a protected highland landscape whose forests and water catchments are important to the Darjeeling region. The surrounding ecosystem includes temperate forest communities and habitat for mountain wildlife. Exact species presence varies by location and season, so a field guide should distinguish confirmed records from general regional range maps.',
        'The sanctuary setting changes how the viewpoint should be managed. Dawn traffic, engine noise, artificial light, food waste, and off-road parking can disturb wildlife and damage forest edges. Visitors often focus on the distant peaks, but the near landscape—forest canopy, ridgeline vegetation, and water systems—is equally important to the site’s ecological value.',
      ],
      lowerParagraphs: [
        'Conservation measures include keeping vehicles on designated routes, preventing litter and feeding, limiting unnecessary illumination, and protecting vegetation along the road. Clear guidance helps visitors understand that a scenic viewpoint sits within a living catchment and forest landscape, not outside it.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Panoramic image and survey record',
      upperParagraphs: [
        'A historical panorama from Tiger Hill may record the relationship between the Senchal ridge, Darjeeling town, and distant Himalayan peaks. Early survey drawings and photographs often use a wide frame to communicate topography, while later silver-gelatin or colour images emphasize sunrise and changing snow conditions. Date, weather, focal length, and viewing direction all affect what a photograph appears to show.',
        'A responsible archival caption should identify the named viewpoint, direction, date range, and visible peaks only when they can be confirmed. Compare modern field photographs at the same time of year and note haze, cloud, and seasonal light. Such context prevents a single dramatic sunrise image from being treated as a permanent or typical view.',
      ],
      lowerParagraphs: [
        'The milestone list reflects the evolution from regional observation to organized scenic tourism and present-day conservation awareness. Exact dates for the first visitor facilities should be added only when supported by a dated government or archival record.',
      ],
      milestones: [
        { year: '19th century', event: 'High ridges around Darjeeling are used for topographic observation and mountain views.' },
        { year: '20th century', event: 'Tiger Hill becomes an established pre-dawn excursion from Darjeeling and Ghoom.' },
        { year: 'Present day', event: 'The viewpoint operates alongside the nearby Senchal protected landscape and its catchment responsibilities.' },
        { year: 'Ongoing', event: 'Weather, visibility, and visitor pressure continue to shape the site’s daily experience.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Shared mountain viewpoint',
      upperParagraphs: [
        'The sunrise gathering is a social ritual as well as a scenic event. Visitors share the cold wait, changing cloud, and brief illumination of the peaks; local drivers and vendors help make the early journey possible. This public use gives Tiger Hill a cultural identity that depends on both landscape and access.',
        'The viewpoint’s popularity creates pressure on roads, forest margins, and waste systems. A conservation-minded visit avoids litter, loud playback, wildlife disturbance, and crowding at exposed edges. Managers can improve the experience with clear arrival information, safe circulation, low-impact lighting, and interpretation of the Senchal landscape.',
      ],
      lowerParagraphs: [
        'The Darjeeling District page is the source for the official visitor description, geographic observations, and access guidance. It also links to district imagery. View conditions change daily, so no reference can guarantee a particular sunrise or visibility.',
      ],
      references: [
        { label: 'Darjeeling District — Tiger Hill', url: 'https://darjeeling.gov.in/tourist-place/tiger-hill/' },
        { label: 'Darjeeling District — Tiger Hill Photo Gallery', url: 'https://darjeeling.gov.in/gallery/tiger-hill/' },
      ],
    },
  ],
  'happy-valley-tea': [
    {
      pageNumber: 1,
      title: 'Origins & Historical Foundation',
      era: 'Established 1854',
      upperParagraphs: [
        'Happy Valley Tea Estate was established in 1854 and is described by the Darjeeling District as the town’s second-oldest tea estate. It began during the expansion of commercial tea cultivation in the Darjeeling hills, when estate owners and workers transformed steep slopes into managed plantations. The garden’s proximity to town links its history to both the tea economy and Darjeeling’s growth as a hill station.',
        'The estate’s history is also a history of labour. Tea production depends on generations of skilled pluckers, factory workers, supervisors, and seasonal rhythms. The public landscape of green rows and factory buildings can conceal this human system unless interpretation makes the work, knowledge, and changing conditions of tea production visible.',
      ],
      lowerParagraphs: [
        'Happy Valley is a living agricultural site rather than a preserved industrial exhibit. Estate boundaries, cultivation methods, factory processes, and visitor access can change. Its documented history is best understood by combining official district information with current statements from the estate and Tea Board, and by distinguishing historical records from promotional descriptions.',
      ],
    },
    {
      pageNumber: 2,
      title: 'Architecture, Engineering & Spatial Layout',
      era: 'Terraced cultivation and factory process',
      upperParagraphs: [
        'At roughly 2,100 metres, the estate’s terrain is organized into planted slopes, access tracks, water channels, worker routes, and factory spaces. Rows follow the contours where possible, balancing sunlight, drainage, and the practical movement of people carrying freshly plucked leaves. The landscape is engineered through repeated horticultural decisions rather than through one monumental structure.',
        'Tea processing connects the garden to its factory. Fresh leaf must move promptly from plucking to withering, rolling, oxidation, drying, sorting, and packing, with methods and timing varying by product. The factory’s layout is therefore a working sequence of rooms and equipment. Historical buildings can preserve evidence of earlier production, but current operations should be checked on site.',
      ],
      lowerParagraphs: [
        'The approach from town descends toward the estate, and steep paths require attention to drainage and safe footing. Visitor routes should not interfere with plucking teams, transport, or factory work. Good interpretation explains the relationship between field, leaf, processing floor, and finished tea rather than presenting the garden as scenery alone.',
      ],
    },
    {
      pageNumber: 3,
      title: 'Himalayan Ecology, Flora & Fauna',
      era: 'High-altitude tea agroecosystem',
      upperParagraphs: [
        'Darjeeling tea is produced from Camellia sinensis cultivated in a cool, wet mountain climate. Elevation, aspect, rainfall, soil, shade, and seasonal temperature influence growth and flavour, but they do not act alone: cultivar, pruning, plucking standard, factory practice, and storage also shape the cup. “High-altitude tea” is therefore a relationship between ecology and skilled production.',
        'The district reports that Happy Valley’s 177 hectares sit at about 2,100 metres and that some bushes are many decades old. Mature plantings create a distinct agricultural landscape, though old age alone does not establish ecological health. Soil cover, water quality, shade trees, biodiversity around field margins, and responsible pest management are also important measures of stewardship.',
      ],
      lowerParagraphs: [
        'Tea gardens are managed agroecosystems embedded in a biodiverse region. Maintaining vegetated drains, protecting stream edges, retaining useful shade and boundary trees, and reducing soil erosion can support resilience. Interpretation should avoid claiming that a monoculture tea field is equivalent to native forest, while recognizing that well-managed estates can contribute to connected habitat and local livelihoods.',
      ],
    },
    {
      pageNumber: 4,
      title: 'British Library-Style Archival Photo Record & Chronology',
      era: 'Estate and tea-making records',
      upperParagraphs: [
        'Tea-estate photographs can document plucking, factory equipment, tea chests, workers’ housing, transport, and changing field boundaries. An albumen print from the late nineteenth century may preserve an estate view; silver-gelatin photographs can show later factory processes and labour. These images need captions that identify people and work accurately and avoid reducing workers to anonymous scenery.',
        'A useful archival entry records the estate name used at the time, the date or date range, photographer, collection, process, and the activity shown. Compare historic frames with present-day views of the same slope or factory threshold. This approach can reveal changes in bush age, paths, buildings, and production technology without inventing a British Library catalogue attribution.',
      ],
      lowerParagraphs: [
        'The chronology below anchors the estate’s documented founding and its present status as a living producer. Later changes to ownership, processing, and market certification should be added from estate records and Tea Board documentation rather than inferred from photographs alone.',
      ],
      milestones: [
        { year: '1854', event: 'Happy Valley Tea Estate is established in the Darjeeling hills.' },
        { year: '19th–20th centuries', event: 'Tea cultivation and factory processing develop as core parts of the local hill economy.' },
        { year: '20th century onward', event: 'The estate continues as an operating garden and visitor destination near Darjeeling town.' },
        { year: 'Today', event: 'Tea production, worker livelihoods, heritage buildings, and visitor access remain intertwined.' },
      ],
    },
    {
      pageNumber: 5,
      title: 'Cultural Significance, Conservation & References',
      era: 'Tea heritage and living work',
      upperParagraphs: [
        'Darjeeling tea is known internationally for its distinctive character and its connection to place. The regional tea identity is protected through geographical indication arrangements administered in India, while individual estates retain their own cultivation and processing histories. Happy Valley’s heritage includes not only its age and buildings but also the accumulated skill of the people who make the tea.',
        'Responsible estate stewardship must address worker welfare, safe access, soil and water conservation, ageing tea bushes, and changing climate conditions. Visitors should stay on permitted paths, avoid entering fields without consent, and recognize that production continues during the tourist season. Preserving the estate means supporting its working community as well as its landscape.',
      ],
      lowerParagraphs: [
        'The Darjeeling District page supplies the verified founding year, area, elevation, and current visitor description. Tea Board India provides the national regulatory and tea-industry context. Access hours, tours, and production details can change, so confirm them directly before visiting.',
      ],
      references: [
        { label: 'Darjeeling District — Happy Valley Tea Estate', url: 'https://darjeeling.gov.in/tourist-place/happy-valley-tea-estate/' },
        { label: 'Tea Board India — Official Website', url: 'https://www.teaboard.gov.in/' },
      ],
    },
  ],
};

export const DHR_STATIONS: GatewayStation[] = [
  {
    id: 'sukna-station',
    name: 'Sukna Station (DHR Gateway)',
    elevation: '162 m',
    coordinates: { lat: 26.7875, lng: 88.3622 },
    radiusMeters: 450,
    summary:
      'Welcome to Sukna (162 m) — where the flat Terai sal forests end and the Darjeeling Himalayan Railway begins its dramatic climb into the foothills.',
    mechanics:
      'Unlike rack-and-pinion mountain railways, the 2-foot (610 mm) DHR relies purely on steel-wheel adhesion, tight 15 m radius curves, and sanded rails to grip steep 1-in-22 grades.',
    trivia:
      'Sukna’s heritage wooden station board marks Kilometer 18 from New Jalpaiguri and guards the gateway into Mahananda Wildlife Sanctuary.',
    milestones: [
      'Next Climb: Rongtong & Tindharia (860 m) — Home of the historic DHR Loco Workshop',
      'Midway Crest: Kurseong (1,482 m) — Land of White Orchids',
      'Summit Pass: Ghoom (2,258 m) — Highest narrow-gauge station in India',
    ],
    accentColor: '#84cc16',
    fallbackVisual: makeSvgCard(
      'Sukna Station',
      '162 m • Terai-to-Himalaya Gateway',
      '#365314',
      '#65a30d'
    ),
  },
  {
    id: 'tindharia-station',
    name: 'Tindharia Station & Workshop',
    elevation: '860 m',
    coordinates: { lat: 26.8548, lng: 88.3342 },
    radiusMeters: 450,
    summary:
      'Tindharia (860 m) sits above the famous Loop #3 and houses the century-old DHR Steam Locomotive Workshop.',
    mechanics:
      'Trains navigate steep horseshoe curves and Z-reverses here while boilers are refilled from mountain springs.',
    trivia:
      'Built in 1915, the Tindharia Workshop still hand-forges brass fittings and overhauls 19th-century B-Class steam engines.',
    milestones: [
      'Look Back: Sukna (162 m) & Terai Plains',
      'Next Stop: Gayabari & Kurseong (1,482 m)',
    ],
    accentColor: '#f59e0b',
    fallbackVisual: makeSvgCard(
      'Tindharia Workshop',
      '860 m • DHR Steam Heritage',
      '#78350f',
      '#d97706'
    ),
  },
  {
    id: 'kurseong-station',
    name: 'Kurseong Station',
    elevation: '1,482 m',
    coordinates: { lat: 26.8797, lng: 88.2772 },
    radiusMeters: 450,
    summary:
      'Known as the "Land of White Orchids," Kurseong (1,482 m) is the bustling midpoint where Toy Train tracks share Hill Cart Road with hillside tea stalls.',
    mechanics:
      'Locomotives pause at Kurseong water column before tackling the final 776 m ascent to Ghoom summit.',
    trivia:
      'Kurseong’s Eagle’s Crag viewpoint looks straight down onto the meandering Teesta and Balasan river valleys.',
    milestones: [
      'Next Ascent: Sonada (1,990 m) -> Ghoom (2,258 m)',
    ],
    accentColor: '#38bdf8',
    fallbackVisual: makeSvgCard(
      'Kurseong Station',
      '1,482 m • Land of White Orchids',
      '#0c4a6e',
      '#0284c7'
    ),
  },
];
