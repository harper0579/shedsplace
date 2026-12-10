import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getConfiguratorDefaults,
  calcConfiguratorTotals,
  encodeDesignCode,
  decodeDesignCode,
  getShedDimensions,
  computePeakHeightFt,
} from './configurator-data';
import { BASE_PRICES } from './pricing';

test('calcConfiguratorTotals computes exact CAD + 15% HST + 30% pre-tax deposit', () => {
  const cfg = getConfiguratorDefaults('luxury-shed', '10x12');
  const res = calcConfiguratorTotals(cfg);
  assert.equal(res.base, BASE_PRICES['10x12']);
  assert.equal(res.optionsTotal, 0);
  assert.equal(res.deliveryPrice, 199);
  assert.equal(res.quote.subtotal, 5899 + 199);
  assert.equal(res.quote.hst, Math.round(6098 * 0.15 * 100) / 100);
  assert.equal(res.quote.deposit, Math.round(6098 * 0.3 * 100) / 100);

  const upgraded = {
    ...cfg,
    roofStyle: 'saltbox', // +399
    doorChoice: 'double-doors', // +349
    foundation: 'gravel', // +350
    addons: ['insulation', 'electrical'], // +899 + 749 = 1648
    qty: 2,
  };
  const res2 = calcConfiguratorTotals(upgraded);
  assert.equal(res2.optionsTotal, 399 + 349 + 350 + 899 + 749);
  assert.ok(res2.apiOptionIds.includes('double-doors'));
  assert.ok(res2.apiOptionIds.includes('gravel-pad'));
  assert.equal(res2.quote.subtotal, (5899 + 2746 + 199) * 2);
});

test('encodeDesignCode and decodeDesignCode round-trip custom build state cleanly', () => {
  const cfg = {
    ...getConfiguratorDefaults('full-station', '18x10-full-station'),
    roofStyle: 'hip',
    pitch: 6,
    roofMat: 'metal-standing',
    doorChoice: 'garage-door',
    windows: 3,
    winPlace: 'Both sides',
    sidingColor: 'cedar-stain',
    roofColor: 'charcoal',
    trimColor: 'black',
    foundation: 'piers',
    addons: ['loft', 'solar', 'porch'],
    deliveryId: 'saint-john',
    qty: 2,
  };
  const code = encodeDesignCode(cfg);
  const decoded = decodeDesignCode(code);
  assert.deepEqual(decoded, cfg);
});

test('getShedDimensions and computePeakHeightFt handle sheds and enclosures', () => {
  const shedDims = getShedDimensions('luxury-shed', '12x16');
  assert.equal(shedDims.width, 12);
  assert.equal(shedDims.depth, 16);
  const peakGable = computePeakHeightFt(shedDims, 'gable', 4);
  const peakSteep = computePeakHeightFt(shedDims, 'gable', 6);
  assert.ok(peakSteep > peakGable);

  const shieldDims = getShedDimensions('heat-pump-shield', '8x10');
  assert.equal(shieldDims.width, 4.5);
});
