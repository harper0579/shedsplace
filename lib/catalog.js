import { BASE_PRICES } from './pricing';

export const PRODUCTS = [
  {
    id: 'luxury-shed',
    slug: 'luxury-shed',
    name: 'Luxury Shed',
    subtitle: '8×10 to 12×16 Architectural Build',
    category: 'Luxury Sheds',
    defaultSize: '10x12',
    availableSizes: ['8x10', '10x12', '10x16', '12x16'],
    base: BASE_PRICES['10x12'],
    img: '/img/image_20261130_002904.webp',
    desc: 'Matte black exterior with kiln-dried Western Red Cedar trim, 16-inch O.C. framing, and 4:12 steel roof pitch built for Bay of Fundy snow loads.',
    specs: '42 PSF snow load · 16" O.C. framing · Black & cedar finish',
  },
  {
    id: 'backyard-studio',
    slug: 'backyard-studio',
    name: 'Backyard Studio & Office',
    subtitle: '10×12 / 12×16 Insulated Workspace',
    category: 'Luxury Sheds',
    defaultSize: '12x16',
    availableSizes: ['8x10', '10x12', '10x16', '12x16'],
    base: BASE_PRICES['12x16'],
    img: '/img/image_20261130_002903.webp',
    desc: 'Quiet, insulated backyard office, studio, or garden room. Shop-built in Quispamsis with crisp cedar fascia and architectural window options.',
    specs: 'Ready for R-20 insulation · Electrical-ready · Placed in 1 day',
  },
  {
    id: 'full-station',
    slug: 'full-station',
    name: '18×10 Full Station',
    subtitle: 'Dual-Bay Flagship Compound',
    category: 'Luxury Sheds',
    defaultSize: '18x10-full-station',
    availableSizes: ['18x10-full-station'],
    base: BASE_PRICES['18x10-full-station'],
    img: '/img/image_20261130_002904_1.webp',
    desc: 'Our largest 18×10 shop-built layout combining covered gear bay and enclosed lockable workshop. Signature black siding and cedar trim.',
    specs: '180 sq ft footprint · 4:12 steel pitch · Flagship build',
  },
  {
    id: 'heat-pump-shield',
    slug: 'heat-pump-shield',
    name: 'Heat Pump Shield',
    subtitle: '18" Airflow-Engineered Cover',
    category: 'Enclosures & Boxes',
    defaultSize: '8x10',
    availableSizes: ['8x10'],
    base: 899,
    priceRange: '$899 – $1,199',
    img: '/img/image_20261130_002908.webp',
    desc: 'Protects your outdoor mini-split condenser from Fundy ice and drifting snow without choking airflow. Louvered cedar and matte black frame.',
    specs: '18" clearance · Removable front service panel · Cedar trim',
  },
  {
    id: 'generator-home',
    slug: 'generator-home',
    name: 'Generator Home',
    subtitle: 'Quiet, Vented & Code-Smart',
    category: 'Enclosures & Boxes',
    defaultSize: '8x10',
    availableSizes: ['8x10'],
    base: 1299,
    priceRange: '$1,299 – $2,499',
    img: '/img/img-u7533734636162290132-2.jpg',
    desc: 'Weatherproof acoustic enclosure with baffled intake/exhaust ventilation and hinged lift-roof access for standby or portable generators.',
    specs: 'Vented baffle walls · Hinged roof access · Weather-sealed',
  },
  {
    id: 'garbage-box',
    slug: 'garbage-box',
    name: 'Bear-Proof Garbage Box',
    subtitle: 'Heavy-Latch Cedar Bin Vault',
    category: 'Enclosures & Boxes',
    defaultSize: '8x10',
    availableSizes: ['8x10'],
    base: 799,
    priceRange: '$799 – $1,399',
    img: '/img/image_20261130_002909.webp',
    desc: 'Keeps municipal carts, recycling, and compost out of sight and out of reach of wildlife. Gas-strut lid and stainless latches.',
    specs: '2-bin or 3-bin capacity · Bear-resistant latch · Cedar lid',
  },
];

export const SIZES = [
  { id: '8x10', label: '8×10 Luxury Shed', footprint: '80 sq ft', base: BASE_PRICES['8x10'] },
  { id: '10x12', label: '10×12 Luxury Shed', footprint: '120 sq ft', base: BASE_PRICES['10x12'] },
  { id: '10x16', label: '10×16 Luxury Shed', footprint: '160 sq ft', base: BASE_PRICES['10x16'] },
  { id: '12x16', label: '12×16 Luxury Shed', footprint: '192 sq ft', base: BASE_PRICES['12x16'] },
  { id: '18x10-full-station', label: '18×10 Full Station', footprint: '180 sq ft', base: BASE_PRICES['18x10-full-station'] },
];

export const BUILD_OPTIONS = [
  { id: 'insulation', name: 'Insulation + interior pine finish', price: 899, note: 'R-20 walls & ceiling with tongue-and-groove interior' },
  { id: 'electrical', name: 'Electrical package', price: 749, note: '100A sub-panel stub, interior LED, 2 GFCI outlets' },
  { id: 'double-doors', name: 'Double carriage doors', price: 349, note: '60" wide cedar-trimmed double entry doors' },
  { id: 'gravel-pad', name: 'Site prep: 4-hour gravel pad', price: 350, note: 'Compacted crushed stone pad where site allows' },
  { id: 'winter-panels', name: 'Removable winter storm panels', price: 350, note: 'Quick-latch storm panels for winter protection' },
  { id: 'ramp', name: 'Heavy-duty cedar & steel ramp', price: 199, note: 'Flush threshold ramp for mowers & carts' },
];

export const DELIVERY_ZONES = [
  { id: 'quispamsis', label: 'Quispamsis & Rothesay (Local)', price: 199 },
  { id: 'saint-john', label: 'Greater Saint John & Grand Bay', price: 299 },
  { id: 'southern-nb', label: 'Southern NB (Sussex / St. Andrews)', price: 449 },
];

export function getBuilderLists({ sizeId = '10x12', selectedOptionIds = [] } = {}) {
  const sizeFactors = {
    '8x10': { studs: 36, sheathing: 10, cedar: 8, rafters: 10, finishGal: 2, studLen: '92-5/8 in', plateLen: '120 in', rafterLen: '64 in' },
    '10x12': { studs: 48, sheathing: 14, cedar: 12, rafters: 14, finishGal: 2, studLen: '92-5/8 in', plateLen: '144 in', rafterLen: '78 in' },
    '10x16': { studs: 58, sheathing: 18, cedar: 14, rafters: 18, finishGal: 3, studLen: '92-5/8 in', plateLen: '192 in', rafterLen: '78 in' },
    '12x16': { studs: 64, sheathing: 22, cedar: 16, rafters: 18, finishGal: 3, studLen: '92-5/8 in', plateLen: '192 in', rafterLen: '92 in' },
    '18x10-full-station': { studs: 74, sheathing: 24, cedar: 20, rafters: 22, finishGal: 4, studLen: '92-5/8 in', plateLen: '216 in', rafterLen: '84 in' },
  };
  const f = sizeFactors[sizeId] || sizeFactors['10x12'];

  const materials = [
    { item: '2×4 SPF kiln-dried wall studs (16" O.C.)', qty: `${f.studs} pcs` },
    { item: '5/8" T&G plywood floor & roof sheathing', qty: `${f.sheathing} sheets` },
    { item: 'Western Red Cedar trim & fascia boards', qty: `${f.cedar} pcs` },
    { item: '29-gauge matte black standing steel roof', qty: '4:12 pitch kit' },
    { item: 'Obsidian black exterior architectural stain', qty: `${f.finishGal} gal` },
  ];

  if (selectedOptionIds.includes('insulation')) {
    materials.push({ item: 'Rockwool R-20 batts + vapor barrier', qty: 'Full bay kit' });
  }
  if (selectedOptionIds.includes('electrical')) {
    materials.push({ item: '14/2 NMD90 wire, GFCI boxes & LED fixtures', qty: '1 shop rough-in kit' });
  }
  if (selectedOptionIds.includes('gravel-pad')) {
    materials.push({ item: '3/4" crushed drainage stone + geotextile', qty: '2.5 yards' });
  }

  const cuts = [
    { item: 'Main wall studs', cut: f.studLen },
    { item: 'Top & double bottom plates', cut: f.plateLen },
    { item: 'Roof rafters (4:12 pitch, Fundy 42 PSF)', cut: f.rafterLen },
    { item: 'Corner & fascia cedar trim', cut: '96 in' },
  ];

  if (selectedOptionIds.includes('double-doors')) {
    cuts.push({ item: 'Double carriage door header (2×8 doubled)', cut: '63 in' });
  }
  if (selectedOptionIds.includes('ramp')) {
    cuts.push({ item: 'Pressure-treated ramp stringers (3×)', cut: '48 in' });
  }

  return { materials, cuts };
}

export function formatCAD(amount, decimals = 0) {
  return '$' + Number(amount).toLocaleString('en-CA', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
