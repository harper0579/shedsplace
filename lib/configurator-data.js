import { BASE_PRICES, calcQuote } from './pricing';
import { PRODUCTS, SIZES, BUILD_OPTIONS, DELIVERY_ZONES } from './catalog';

export const ROOF_STYLES = [
  { id: 'gable', name: 'Classic Gable', price: 0, note: 'Signature symmetric peak (included)' },
  { id: 'saltbox', name: 'Saltbox Roof', price: 399, note: 'Asymmetric architectural ridge' },
  { id: 'leanto', name: 'Monoslope Lean-to', price: 299, note: 'Single modern studio pitch' },
  { id: 'gambrel', name: 'Barn Gambrel', price: 599, note: 'Steep double-slope loft headroom' },
  { id: 'hip', name: 'Coastal Hip', price: 699, note: 'Four-sided Fundy wind profile' },
];

export const ROOF_PITCHES = [
  { id: 3, label: '3:12', note: 'Low architectural pitch' },
  { id: 4, label: '4:12', note: 'Standard PLACED pitch' },
  { id: 6, label: '6:12', note: 'Steep snow-shed pitch' },
];

export const ROOF_MATERIALS = [
  { id: 'metal-std', name: 'Matte Black 3-Rib Metal', price: 0, isShingle: false, note: 'Standard included roof' },
  { id: 'metal-standing', name: '29-Gauge Standing Seam Steel', price: 499, isShingle: false, note: 'Concealed-fastener upgrade' },
  { id: 'shingle-cambridge', name: 'IKO Cambridge Shingles', price: 399, isShingle: true, note: 'Architectural laminated' },
  { id: 'shingle-dynasty', name: 'IKO Dynasty Shingles', price: 499, isShingle: true, note: 'High-wind coastal rating' },
];

export const FOUNDATIONS = [
  { id: 'skids', name: '4×4 Pressure-Treated Skids', price: 0, note: 'Standard shop-built base (included)' },
  { id: 'piers', name: 'Concrete Sonotube Piers', price: 250, note: 'Elevated perimeter + center piers' },
  { id: 'gravel', name: '4-Hour Compacted Gravel Pad', price: 350, note: 'Crushed drainage stone pad under skids' },
];

export const DOOR_CHOICES = [
  { id: 'default', name: 'Product Default Entry', price: 0, note: '36" solid cedar-braced or model spec' },
  { id: 'double-doors', name: 'Double Carriage Doors (60")', price: 349, note: 'Cedar crossbuck leaves + strap hinges' },
  { id: 'garage-door', name: 'Panelled Roll-Up Door', price: 899, note: 'Wide sectional garage access' },
];

export const SIDING_SWATCHES = [
  { id: 'black', name: 'Obsidian Matte Black', hex: 0x18191b, css: '#18191b', upcharge: 0 },
  { id: 'charcoal', name: 'Fundy Charcoal', hex: 0x35393e, css: '#35393e', upcharge: 299 },
  { id: 'forest', name: 'Maritime Spruce Green', hex: 0x26382d, css: '#26382d', upcharge: 299 },
  { id: 'cedar-stain', name: 'Natural Red Cedar Finish', hex: 0x8f5d34, css: '#8f5d34', upcharge: 399 },
  { id: 'alabaster', name: 'Coastal Alabaster', hex: 0xe6e4de, css: '#e6e4de', upcharge: 299 },
];

export const ROOF_SWATCHES = [
  { id: 'black', name: 'Matte Black (Signature)', hex: 0x151618, css: '#151618' },
  { id: 'charcoal', name: 'Slate Charcoal', hex: 0x383d42, css: '#383d42' },
  { id: 'pine', name: 'Forest Green', hex: 0x1f3d2b, css: '#1f3d2b' },
  { id: 'bronze', name: 'Aged Dark Bronze', hex: 0x3d3026, css: '#3d3026' },
  { id: 'galvalume', name: 'Silver Galvalume', hex: 0x8b9196, css: '#8b9196' },
  { id: 'slate-blue', name: 'Atlantic Navy', hex: 0x223042, css: '#223042' },
];

export const TRIM_SWATCHES = [
  { id: 'cedar', name: 'Western Red Cedar (Signature)', hex: 0xb07a45, css: '#b07a45' },
  { id: 'black', name: 'Obsidian Black Trim', hex: 0x161719, css: '#161719' },
  { id: 'white', name: 'Crisp Architectural White', hex: 0xebe9e4, css: '#ebe9e4' },
];

export const EXTRA_3D_ADDONS = [
  ...BUILD_OPTIONS.filter((o) => o.id !== 'double-doors' && o.id !== 'gravel-pad'),
  { id: 'loft', name: 'Interior storage loft + ladder', price: 499, note: 'Back-half pine deck, safety rail & cedar ladder' },
  { id: 'workbench', name: 'Built-in cedar & pine workbench', price: 299, note: 'Full left-wall bench with lower & upper shelf' },
  { id: 'solar', name: 'Off-grid solar kit (panels + battery)', price: 1499, note: 'Roof panels, wall inverter & floor battery cabinet' },
  { id: 'battery-locker', name: 'Side battery locker wing (18×10)', price: 699, note: 'Enclosed left wing on Full Station', fullStationOnly: true },
  { id: 'gas-locker', name: 'Side vented gas locker wing (18×10)', price: 699, note: 'Vented right wing on Full Station', fullStationOnly: true },
  { id: 'porch', name: 'Covered front cedar porch (18×10)', price: 1199, note: '12 ft front deck with timber posts & roof', fullStationOnly: true },
];

export const SIZE_DIMENSIONS = {
  '8x10': { width: 8, depth: 10, wallHeight: 7 },
  '10x12': { width: 10, depth: 12, wallHeight: 7.5 },
  '10x16': { width: 10, depth: 16, wallHeight: 7.5 },
  '12x16': { width: 12, depth: 16, wallHeight: 8 },
  '18x10-full-station': { width: 18, depth: 10, wallHeight: 8 },
  'heat-pump-shield': { width: 4.5, depth: 3.2, wallHeight: 3.4 },
  'generator-home': { width: 5.0, depth: 3.6, wallHeight: 4.5 },
  'garbage-box': { width: 6.2, depth: 3.4, wallHeight: 4.2 },
};

export function getShedDimensions(productId, sizeId) {
  if (productId === 'heat-pump-shield' || productId === 'generator-home' || productId === 'garbage-box') {
    return SIZE_DIMENSIONS[productId];
  }
  if (productId === 'full-station') {
    return SIZE_DIMENSIONS['18x10-full-station'];
  }
  return SIZE_DIMENSIONS[sizeId] || SIZE_DIMENSIONS['10x12'];
}

export function computePeakHeightFt(dims, roofStyle = 'gable', pitch = 4) {
  const baseFloor = 4 / 12 + 0.35;
  const wallTop = baseFloor + dims.wallHeight;
  const tanP = pitch / 12;
  if (roofStyle === 'saltbox') {
    const sbRidgeZ = -dims.depth * 0.18;
    const sbBackRun = dims.depth / 2 + sbRidgeZ;
    return Number((wallTop + sbBackRun * tanP + 0.25).toFixed(1));
  }
  if (roofStyle === 'leanto') {
    return Number((wallTop + dims.depth * tanP + 0.25).toFixed(1));
  }
  if (roofStyle === 'gambrel') {
    const gbLowerRun = Math.min(1.1, dims.width * 0.22);
    const gbLowerRise = gbLowerRun * 1.65;
    const gbBreakX = dims.width / 2 - gbLowerRun;
    const gbRise = gbLowerRise + gbBreakX * tanP;
    return Number((wallTop + gbRise + 0.25).toFixed(1));
  }
  if (roofStyle === 'hip') {
    const hipRise = (Math.min(dims.width, dims.depth) / 2) * tanP;
    return Number((wallTop + hipRise + 0.25).toFixed(1));
  }
  return Number((wallTop + (dims.width / 2) * tanP + 0.25).toFixed(1));
}

export function getConfiguratorDefaults(modelId = 'luxury-shed', sizeIdParam = '') {
  const product = PRODUCTS.find((p) => p.id === modelId) || PRODUCTS[0];
  const isSmallBox = product.category === 'Enclosures & Boxes';
  const resolvedSize =
    sizeIdParam && product.availableSizes.includes(sizeIdParam)
      ? sizeIdParam
      : product.defaultSize;

  return {
    productId: product.id,
    sizeId: resolvedSize,
    roofStyle: isSmallBox ? 'leanto' : 'gable',
    pitch: 4,
    roofMat: 'metal-std',
    doorChoice: 'default',
    windows: isSmallBox ? 0 : 2,
    winPlace: 'Side',
    sidingColor: 'black',
    roofColor: 'black',
    trimColor: 'cedar',
    foundation: 'skids',
    addons: [],
    deliveryId: DELIVERY_ZONES[0].id,
    qty: 1,
  };
}

export function calcConfiguratorTotals(cfg) {
  const product = PRODUCTS.find((p) => p.id === cfg.productId) || PRODUCTS[0];
  const isLuxury = product.category === 'Luxury Sheds';
  const sizeObj = SIZES.find((s) => s.id === cfg.sizeId) || SIZES[1];
  const base = isLuxury ? sizeObj.base : product.base;
  const apiSizeKey = isLuxury ? sizeObj.id : product.defaultSize;

  const roofObj = ROOF_STYLES.find((r) => r.id === cfg.roofStyle) || ROOF_STYLES[0];
  const roofMatObj = ROOF_MATERIALS.find((m) => m.id === cfg.roofMat) || ROOF_MATERIALS[0];
  const doorObj = DOOR_CHOICES.find((d) => d.id === cfg.doorChoice) || DOOR_CHOICES[0];
  const foundObj = FOUNDATIONS.find((f) => f.id === cfg.foundation) || FOUNDATIONS[0];
  const sidingObj = SIDING_SWATCHES.find((c) => c.id === cfg.sidingColor) || SIDING_SWATCHES[0];

  const addonsCost = (cfg.addons || []).reduce((sum, id) => {
    const item = EXTRA_3D_ADDONS.find((a) => a.id === id);
    return sum + (item ? item.price : 0);
  }, 0);

  const optionsTotal =
    roofObj.price +
    roofMatObj.price +
    doorObj.price +
    foundObj.price +
    sidingObj.upcharge +
    addonsCost;

  const deliveryObj = DELIVERY_ZONES.find((z) => z.id === cfg.deliveryId) || DELIVERY_ZONES[0];
  const qty = Math.max(1, Math.min(9, Math.floor(Number(cfg.qty) || 1)));
  const quote = calcQuote({
    base,
    options: optionsTotal,
    delivery: deliveryObj.price,
    qty,
  });

  const apiOptionIds = [...(cfg.addons || [])].filter((id) =>
    BUILD_OPTIONS.some((b) => b.id === id)
  );
  if (cfg.doorChoice === 'double-doors' && !apiOptionIds.includes('double-doors')) {
    apiOptionIds.push('double-doors');
  }
  if (cfg.foundation === 'gravel' && !apiOptionIds.includes('gravel-pad')) {
    apiOptionIds.push('gravel-pad');
  }

  return {
    product,
    sizeObj,
    apiSizeKey,
    productLabel: isLuxury ? sizeObj.label : product.name,
    base,
    optionsTotal,
    deliveryPrice: deliveryObj.price,
    deliveryLabel: deliveryObj.label,
    qty,
    quote,
    apiOptionIds,
    breakdown: [
      { label: isLuxury ? `${sizeObj.label} Base` : `${product.name} Base`, amount: base },
      roofObj.price > 0 ? { label: `Roof: ${roofObj.name}`, amount: roofObj.price } : null,
      roofMatObj.price > 0 ? { label: `Roofing: ${roofMatObj.name}`, amount: roofMatObj.price } : null,
      doorObj.price > 0 ? { label: `Entry: ${doorObj.name}`, amount: doorObj.price } : null,
      foundObj.price > 0 ? { label: `Foundation: ${foundObj.name}`, amount: foundObj.price } : null,
      sidingObj.upcharge > 0 ? { label: `Finish: ${sidingObj.name}`, amount: sidingObj.upcharge } : null,
      ...(cfg.addons || []).map((id) => {
        const item = EXTRA_3D_ADDONS.find((a) => a.id === id);
        return item ? { label: item.name, amount: item.price } : null;
      }),
    ].filter(Boolean),
  };
}

export function encodeDesignCode(cfg) {
  const params = new URLSearchParams();
  params.set('m', cfg.productId);
  params.set('s', cfg.sizeId);
  params.set('r', cfg.roofStyle);
  params.set('p', String(cfg.pitch));
  params.set('rm', cfg.roofMat);
  params.set('d', cfg.doorChoice);
  params.set('w', String(cfg.windows));
  params.set('wp', cfg.winPlace);
  params.set('sc', cfg.sidingColor);
  params.set('rc', cfg.roofColor);
  params.set('tc', cfg.trimColor);
  params.set('f', cfg.foundation);
  if (cfg.addons && cfg.addons.length) params.set('a', cfg.addons.join(','));
  params.set('dz', cfg.deliveryId);
  if (cfg.qty > 1) params.set('q', String(cfg.qty));
  return params.toString();
}

export function decodeDesignCode(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^\?/, '');
  if (!cleaned) return null;
  const params = new URLSearchParams(cleaned);
  const m = params.get('m') || params.get('model');
  const s = params.get('s') || params.get('size');
  const defaults = getConfiguratorDefaults(m || 'luxury-shed', s || '');
  const validRoof = ROOF_STYLES.some((r) => r.id === params.get('r'));
  const validMat = ROOF_MATERIALS.some((r) => r.id === params.get('rm'));
  const validDoor = DOOR_CHOICES.some((d) => d.id === params.get('d'));
  const validFound = FOUNDATIONS.some((f) => f.id === params.get('f'));
  const validDeliv = DELIVERY_ZONES.some((z) => z.id === params.get('dz'));
  const pitchNum = Number(params.get('p'));
  const winNum = Number(params.get('w'));
  const qtyNum = Number(params.get('q'));

  return {
    ...defaults,
    roofStyle: validRoof ? params.get('r') : defaults.roofStyle,
    pitch: [3, 4, 6].includes(pitchNum) ? pitchNum : defaults.pitch,
    roofMat: validMat ? params.get('rm') : defaults.roofMat,
    doorChoice: validDoor ? params.get('d') : defaults.doorChoice,
    windows: Number.isInteger(winNum) && winNum >= 0 && winNum <= 3 ? winNum : defaults.windows,
    winPlace: ['Side', 'Front', 'Back', 'Both sides'].includes(params.get('wp'))
      ? params.get('wp')
      : defaults.winPlace,
    sidingColor: SIDING_SWATCHES.some((c) => c.id === params.get('sc'))
      ? params.get('sc')
      : defaults.sidingColor,
    roofColor: ROOF_SWATCHES.some((c) => c.id === params.get('rc'))
      ? params.get('rc')
      : defaults.roofColor,
    trimColor: TRIM_SWATCHES.some((c) => c.id === params.get('tc'))
      ? params.get('tc')
      : defaults.trimColor,
    foundation: validFound ? params.get('f') : defaults.foundation,
    addons: params.get('a')
      ? params
          .get('a')
          .split(',')
          .filter((id) => EXTRA_3D_ADDONS.some((a) => a.id === id))
      : defaults.addons,
    deliveryId: validDeliv ? params.get('dz') : defaults.deliveryId,
    qty: Number.isInteger(qtyNum) && qtyNum >= 1 && qtyNum <= 9 ? qtyNum : defaults.qty,
  };
}
