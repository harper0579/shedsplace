import test from 'node:test';
import assert from 'node:assert/strict';
import { calcQuote, BASE_PRICES } from './pricing';
import { getBuilderLists } from './catalog';
import { allBlogs, getArticle, videoBlogCount, REAL_COVERS, REAL_VIDEOS } from './blogs';

test('calcQuote matches NOTEBOOK-TRUTH locked pricing math for 5 canonical cases', () => {
  // 1. 8x10 base
  const q1 = calcQuote({ base: BASE_PRICES['8x10'], options: 0, delivery: 0, qty: 1 });
  assert.equal(q1.subtotal, 4499);
  assert.equal(q1.hst, 674.85);
  assert.equal(q1.total, 5173.85);
  assert.equal(q1.deposit, 1349.7); // 30% pre-tax

  // 2. 10x12 + options ($899 + $749)
  const q2 = calcQuote({ base: BASE_PRICES['10x12'], options: 1648, delivery: 0, qty: 1 });
  assert.equal(q2.subtotal, 7547);
  assert.equal(q2.hst, 1132.05);
  assert.equal(q2.total, 8679.05);
  assert.equal(q2.deposit, 2264.1);

  // 3. 10x16 + delivery ($199)
  const q3 = calcQuote({ base: BASE_PRICES['10x16'], options: 0, delivery: 199, qty: 1 });
  assert.equal(q3.subtotal, 7698);
  assert.equal(q3.deposit, 2309.4);

  // 4. 12x16 qty 2
  const q4 = calcQuote({ base: BASE_PRICES['12x16'], options: 0, delivery: 199, qty: 2 });
  assert.equal(q4.subtotal, 18396);
  assert.equal(q4.hst, 2759.4);
  assert.equal(q4.total, 21155.4);
  assert.equal(q4.deposit, 5518.8);

  // 5. Full Station
  const q5 = calcQuote({ base: BASE_PRICES['18x10-full-station'], options: 0, delivery: 0, qty: 1 });
  assert.equal(q5.subtotal, 9999);
  assert.equal(q5.hst, 1499.85);
  assert.equal(q5.total, 11498.85);
  assert.equal(q5.deposit, 2999.7);
});

test('getBuilderLists scales material and cut lists for selected size and options', () => {
  const baseLists = getBuilderLists({ sizeId: '8x10', selectedOptionIds: [] });
  const upgradedLists = getBuilderLists({
    sizeId: '18x10-full-station',
    selectedOptionIds: ['insulation', 'electrical', 'double-doors'],
  });
  assert.ok(upgradedLists.materials.length > baseLists.materials.length);
  assert.ok(upgradedLists.cuts.length > baseLists.cuts.length);
});

test('blogs manifest provides 108 guides with real covers and 50+ related videos', () => {
  assert.equal(allBlogs.length, 108);
  assert.ok(videoBlogCount >= 50, `Expected >= 50 video blogs, got ${videoBlogCount}`);
  for (const blog of allBlogs) {
    assert.ok(REAL_COVERS.includes(blog.coverUrl), `Invalid cover for blog ${blog.number}`);
    if (blog.hasVideo) {
      assert.ok(REAL_VIDEOS.includes(blog.videoUrl), `Invalid video for blog ${blog.number}`);
    }
  }
  const sample = getArticle('blog-016-bear-proof-garbage-lock-it-down');
  assert.equal(sample.number, 16);
  assert.equal(sample.hasVideo, true);
  assert.ok(sample.video);
});
