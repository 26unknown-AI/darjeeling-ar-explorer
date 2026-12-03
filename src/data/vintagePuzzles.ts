import { VintagePuzzle } from '../types/game';

const VINTAGE_PUZZLE_IMAGES = import.meta.glob(
  '../assets/puzzles/*.{png,jpg,jpeg,webp}',
  { eager: true, import: 'default' }
) as Record<string, string>;

function makeVintagePlate(
  title: string,
  year: string,
  motif: 'train' | 'peak' | 'tea' | 'mall' | 'monastery' | 'bridge' | 'forest' | 'market' | 'sunrise',
  sepia1: string,
  sepia2: string
): string {
  const motifShapes: Record<typeof motif, string> = {
    train:
      '<path d="M40 165 L360 165 M75 165 L95 125 L195 125 L210 145 L285 145 L295 165" stroke="#fde68a" stroke-width="3" fill="rgba(253,230,138,0.16)"/><circle cx="110" cy="172" r="10" fill="#fde68a"/><circle cx="155" cy="172" r="10" fill="#fde68a"/><circle cx="245" cy="172" r="10" fill="#fde68a"/>',
    peak:
      '<path d="M20 185 L110 85 L175 135 L255 55 L340 140 L380 115 L380 185 Z" fill="rgba(255,251,235,0.22)" stroke="#fef3c7" stroke-width="2"/>',
    tea:
      '<path d="M20 160 Q110 125 200 155 T380 140 L380 190 L20 190 Z" fill="rgba(254,243,199,0.18)"/><path d="M20 135 Q120 105 220 130 T380 115" stroke="#fde68a" stroke-width="2" fill="none"/>',
    mall:
      '<rect x="70" y="95" width="260" height="75" rx="6" fill="rgba(254,243,199,0.14)" stroke="#fde68a" stroke-width="2"/><path d="M55 95 L200 50 L345 95 Z" fill="rgba(254,243,199,0.22)"/>',
    monastery:
      '<rect x="115" y="90" width="170" height="85" fill="rgba(254,243,199,0.16)" stroke="#fde68a" stroke-width="2"/><path d="M100 90 L200 48 L300 90 Z" fill="rgba(251,191,36,0.28)"/><circle cx="200" cy="40" r="8" fill="#fde68a"/>',
    bridge:
      '<path d="M30 145 Q200 80 370 145" stroke="#fde68a" stroke-width="4" fill="none"/><path d="M30 145 L370 145 M100 118 L100 145 M200 112 L200 145 M300 118 L300 145" stroke="#fef3c7" stroke-width="2"/>',
    forest:
      '<path d="M80 175 L105 90 L130 175 Z M165 175 L200 65 L235 175 Z M265 175 L295 95 L325 175 Z" fill="rgba(254,243,199,0.2)" stroke="#fde68a" stroke-width="1.5"/>',
    market:
      '<rect x="65" y="105" width="75" height="65" fill="rgba(254,243,199,0.15)" stroke="#fde68a"/><rect x="160" y="95" width="80" height="75" fill="rgba(254,243,199,0.2)" stroke="#fde68a"/><rect x="260" y="105" width="75" height="65" fill="rgba(254,243,199,0.15)" stroke="#fde68a"/>',
    sunrise:
      '<circle cx="200" cy="115" r="34" fill="rgba(251,191,36,0.45)"/><path d="M20 175 L120 115 L200 150 L290 100 L380 175 Z" fill="rgba(254,243,199,0.2)"/>',
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
    <defs>
      <linearGradient id="v" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${sepia1}"/>
        <stop offset="100%" stop-color="${sepia2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#v)" rx="14"/>
    <rect x="10" y="10" width="380" height="220" rx="10" fill="none" stroke="rgba(253,230,138,0.45)" stroke-width="1.5" stroke-dasharray="5 4"/>
    ${motifShapes[motif]}
    <text x="22" y="34" fill="#fde68a" font-family="Georgia,serif" font-size="11" letter-spacing="1.5">ARCHIVAL PLATE • ${year}</text>
    <text x="22" y="212" fill="#fef3c7" font-family="Georgia,serif" font-size="17" font-weight="700">${title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getVintagePuzzleImage(
  puzzleNumber: number,
  title: string,
  year: string,
  motif: Parameters<typeof makeVintagePlate>[2],
  sepia1: string,
  sepia2: string
): string {
  const expectedFilename = `vintage-${String(puzzleNumber).padStart(2, '0')}`;
  const acceptedFilenames = new Set([
    expectedFilename,
    `vintage${puzzleNumber}`,
  ]);
  const image = Object.entries(VINTAGE_PUZZLE_IMAGES).find(([path]) => {
    const filename = path
      .slice(path.lastIndexOf('/') + 1)
      .replace(/\.[^.]+$/, '')
      .toLowerCase();
    return acceptedFilenames.has(filename);
  })?.[1];

  return image ?? makeVintagePlate(title, year, motif, sepia1, sepia2);
}

export const VINTAGE_PUZZLES: VintagePuzzle[] = [
  {
    id: 'vp-1-agony-point',
    title: 'Agony Point Loop',
    year: '1892',
    caption:
      'Constructed along a dramatic knife-edge spur near Tindharia, Agony Point forced 2-foot gauge steam locomotives to curve within inches of a 1,000-foot gorge.',
    pieceLabels: [
      'Ridge Mist',
      'Spur Crest',
      'Gorge Sky',
      'Outer Rail',
      'Sharp Bend',
      'Cliff Drop',
      'Stone Culvert',
      'Signal Post',
      'Valley Floor',
    ],
    imageUrl: getVintagePuzzleImage(1, 'Agony Point Loop', '1892', 'train', '#292524', '#78350f'),
  },
  {
    id: 'vp-2-old-observatory',
    title: 'Observatory Ridge Prayer Flags',
    year: '1888',
    caption:
      'Before modern stone shrines, Windamere and Observatory Ridge fluttered with hand-printed woodblock Tibetan prayer flags overlooking the Rangit valley.',
    pieceLabels: [
      'Upper Clouds',
      'Flagpole Spire',
      'East Ridge',
      'Prayer Banner',
      'Shrine Bell',
      'Cedar Canopy',
      'Stone Steps',
      'Incense Stand',
      'Terrace Base',
    ],
    imageUrl: getVintagePuzzleImage(2, 'Observatory Ridge', '1888', 'monastery', '#1c1917', '#713f12'),
  },
  {
    id: 'vp-3-chowk-bazaar',
    title: 'Old Chowk Bazaar Stalls',
    year: '1904',
    caption:
      'Early 20th-century merchants from Sikkim, Tibet, and Bengal gathered beneath wooden verandas in Chowk Bazaar to trade wool, cardamom, and brassware.',
    pieceLabels: [
      'Tin Roofs',
      'Market Clock',
      'Hill Mist',
      'Timber Veranda',
      'Spice Baskets',
      'Cloth Awning',
      'Cobble Lane',
      'Brass Pots',
      'Tea Porters',
    ],
    imageUrl: getVintagePuzzleImage(3, 'Old Chowk Bazaar', '1904', 'market', '#27272a', '#854d0e'),
  },
  {
    id: 'vp-4-rangit-ropeway',
    title: 'Singla-Rangit Suspension Bridge',
    year: '1911',
    caption:
      'Spanning the turquoise Great Rangit River below Lebong, early cane and steel-wire suspension bridges linked Darjeeling’s tea estates to Sikkim.',
    pieceLabels: [
      'Canyon Rim',
      'Cable Tower',
      'Far Ridge',
      'Wire Span',
      'Bridge Deck',
      'River Mist',
      'Boulders',
      'Rangit Rapids',
      'Shore Pines',
    ],
    imageUrl: getVintagePuzzleImage(4, 'Rangit Suspension Bridge', '1911', 'bridge', '#1e293b', '#78350f'),
  },
  {
    id: 'vp-5-first-flush-pluckers',
    title: 'First Flush Tea Terraces',
    year: '1898',
    caption:
      'In late March, misty terraced slopes yielded tender two-leaves-and-a-bud harvests carried in woven bamboo doko baskets to wooden withering lofts.',
    pieceLabels: [
      'Morning Haze',
      'High Terrace',
      'Distant Peak',
      'Shade Trees',
      'Camellia Bushes',
      'Doko Basket',
      'Stone Path',
      'Tea Buds',
      'Lower Slope',
    ],
    imageUrl: getVintagePuzzleImage(5, 'First Flush Terraces', '1898', 'tea', '#14532d', '#713f12'),
  },
  {
    id: 'vp-6-senchal-lakes',
    title: 'Senchal Twin Reservoirs',
    year: '1910',
    caption:
      'Built high above Ghoom in 1910–1932, the twin stone-lined Senchal Lakes capture pure Himalayan cloud-forest springs for Darjeeling town.',
    pieceLabels: [
      'Cloud Ceiling',
      'Senchal Crest',
      'Oak Canopy',
      'Stone Dam',
      'Mirror Water',
      'Pine Reflection',
      'Catchment Wall',
      'Fern Bank',
      'Pump House',
    ],
    imageUrl: getVintagePuzzleImage(6, 'Senchal Reservoirs', '1910', 'forest', '#1e293b', '#3f6212'),
  },
  {
    id: 'vp-7-victoria-planters-club',
    title: 'Planters’ Club Veranda',
    year: '1901',
    caption:
      'Founded in 1868 on Nehru Road, the Darjeeling Planters’ Club hosted tea estate pioneers and early Himalayan mountaineering expeditions.',
    pieceLabels: [
      'Gabled Roof',
      'Chimney Stack',
      'Pine Crown',
      'Wooden Gables',
      'Club Veranda',
      'Lawn Terrace',
      'Carriage Gate',
      'Stone Plinth',
      'Garden Hedge',
    ],
    imageUrl: getVintagePuzzleImage(7, "Planters' Club", '1901', 'mall', '#292524', '#6b21a8'),
  },
  {
    id: 'vp-8-kangchenjunga-plate',
    title: 'Kangchenjunga Glass-Plate Study',
    year: '1899',
    caption:
      'Italian photographer Vittorio Sella captured large-format glass-plate panoramas of the 8,586 m Kangchenjunga massif during his 1899 expedition.',
    pieceLabels: [
      'High Cirrus',
      'Summit Cornice',
      'East Arête',
      'Talung Glacier',
      'Kangchenjunga',
      'Kabru Dome',
      'Foothill Ridge',
      'Valley Shadow',
      'Foreground Pine',
    ],
    imageUrl: getVintagePuzzleImage(8, 'Kangchenjunga 1899', '1899', 'peak', '#0f172a', '#78350f'),
  },
  {
    id: 'vp-9-ghoom-dawn-mist',
    title: 'Dawn Over Jalapahar Ridge',
    year: '1908',
    caption:
      'Before sunrise, sea-of-clouds inversions fill the Teesta and Balasan valleys beneath Jalapahar, leaving only the highest ridges above the mist.',
    pieceLabels: [
      'Amber Sky',
      'First Rays',
      'Ridge Line',
      'Cloud Sea',
      'Jalapahar Crest',
      'Deodar Tops',
      'Cart Road',
      'Valley Fog',
      'Stone Marker',
    ],
    imageUrl: getVintagePuzzleImage(9, 'Jalapahar Dawn', '1908', 'sunrise', '#1e1b4b', '#92400e'),
  },
];
