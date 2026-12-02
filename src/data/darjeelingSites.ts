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
      title: `Origins & Elevation (${elevation})`,
      era: coreFacts.era,
      blNote: `British Library India Office Record — Early Darjeeling Survey Folio I (${siteName}).`,
      fact: coreFacts.origin,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 2,
      title: 'Vintage Plate & Photographic Folio',
      era: 'c. 1880–1910',
      blNote: `BL Photo Archive Note: ${coreFacts.blPlate}`,
      fact: `Archival albumen prints of ${siteName} document cloud-wrapped ridges before modern Hill Cart Road widening.`,
      referenceUrl: 'https://www.bl.uk/',
    },
    {
      pageNumber: 3,
      title: 'Structural & Spatial Design',
      era: '19th–20th Century',
      blNote: `BL Cartographic Sheet: Engineering & Timber-Stone Layout of ${siteName}.`,
      fact: coreFacts.architecture,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 4,
      title: 'Eastern Himalayan Ecology',
      era: 'Biodiversity Record',
      blNote: `BL Botanical & Zoological Memo — Sikkim-Darjeeling Foothills.`,
      fact: coreFacts.ecology,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 5,
      title: 'Founders, Keepers & Guides',
      era: 'Biographical Ledger',
      blNote: `India Office Personnel & Expedition Register (${siteName}).`,
      fact: coreFacts.people,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 6,
      title: 'Living Traditions & Festivals',
      era: 'Cultural Chronicle',
      blNote: `BL Ethnographic Field Notes — Gorkha, Lepcha & Tibetan Heritage.`,
      fact: coreFacts.culture,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 7,
      title: 'Route & Ridge Connections',
      era: 'Transit & Trails',
      blNote: `BL Darjeeling Route Map — Hill Cart Road & Pedestrian Spurs.`,
      fact: coreFacts.route,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 8,
      title: 'Preservation & Modern Stewardship',
      era: 'Contemporary Archive',
      blNote: `Heritage Conservation Dossier — ${siteName}.`,
      fact: coreFacts.conservation,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 9,
      title: 'Traveler’s Field Observation',
      era: 'Seasonal Notes',
      blNote: `BL Travelogue Excerpt — Monsoon Mist & Autumn Clearings.`,
      fact: `At ${elevation}, clear October–December mornings reveal crisp Kangchenjunga light, while summer monsoon wraps ${siteName} in silver mist.`,
      referenceUrl: coreFacts.refUrl,
    },
    {
      pageNumber: 10,
      title: 'UNESCO & Global Recognition',
      era: 'Living Legacy',
      blNote: `Final Folio — ${siteName} in Himalayan Memory.`,
      fact: coreFacts.legacy,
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
