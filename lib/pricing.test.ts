import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcQuote,
  BASE_PRICES,
  PAYMENT_METHODS,
  getTargetSetupDate,
} from './pricing';
import { getBuilderLists, formatOrderDispatch, LOOKBOOK_EDITIONS } from './catalog';
import fs from 'node:fs';
import path from 'node:path';
import {
  allBlogs,
  getArticle,
  videoBlogCount,
  REAL_COVERS,
  REAL_POSTERS,
  REAL_VIDEOS,
  COVER_BY_NUMBER,
  VIDEO_BY_NUMBER,
} from './blogs';

test('calcQuote matches locked pricing math for 5 canonical cases', () => {
  // 1. 8x10 base
  const q1 = calcQuote({ base: BASE_PRICES['8x10'], options: 0, delivery: 0, qty: 1 });
  assert.equal(q1.subtotal, 4499);
  assert.equal(q1.hst, 674.85);
  assert.equal(q1.total, 5173.85);
  assert.equal(q1.deposit, 1349.7); // 30% upfront deposit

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

test('getTargetSetupDate returns 14 days later and formatOrderDispatch separates hardware & builder lists', () => {
  const setupDate = getTargetSetupDate(new Date('2026-12-08T12:00:00Z'));
  assert.equal(setupDate, '2026-12-22');
  assert.ok(PAYMENT_METHODS.some((m) => m.id === 'card'));
  assert.ok(PAYMENT_METHODS.some((m) => m.id === 'etransfer'));
  assert.ok(PAYMENT_METHODS.some((m) => m.id === 'cash'));

  const quote = calcQuote({ base: BASE_PRICES['10x12'], options: 899, delivery: 199, qty: 1 });
  const { materials, cuts } = getBuilderLists({ sizeId: '10x12', selectedOptionIds: ['insulation'] });
  const dispatch = formatOrderDispatch({
    orderNo: 'PO-2099',
    customerName: 'Alex Arsenault',
    customerEmail: 'alex@example.com',
    location: 'Hampton',
    productName: '10×12 Luxury Shed',
    optionNames: ['Insulation + interior pine finish'],
    deliveryLabel: 'Quispamsis, Rothesay & Hampton (Local)',
    qty: 1,
    paymentMethodLabel: 'Credit / Debit Card',
    quote,
    materials,
    cuts,
    notes: 'Driveway clear',
    setupTargetDate: setupDate,
  });

  assert.ok(dispatch.hardwareStoreText.includes('HARDWARE STORE MATERIAL ORDER — PO-2099'));
  assert.ok(dispatch.builderCutSheetText.includes('BUILDER SHOP CUT LIST — PO-2099'));
  assert.ok(dispatch.ownerEmailBody.includes('2026-12-22'));
});

test('blogs manifest provides 108 guides with topic-matched covers and videos on disk', () => {
  assert.equal(allBlogs.length, 108);
  assert.equal(Object.keys(COVER_BY_NUMBER).length, 108);
  assert.equal(LOOKBOOK_EDITIONS.length, 11);
  assert.equal(REAL_POSTERS.length, 11);
  assert.ok(videoBlogCount >= 50, `Expected >= 50 video blogs, got ${videoBlogCount}`);
  assert.ok(REAL_VIDEOS.length >= 43, `Expected all 43 videos mapped, got ${REAL_VIDEOS.length}`);

  const bannedAssets = [
    'img-u7533024062747981143-1.jpg',
    'img-u7533024062747981143-2.jpg',
    'img-u7533771074423557842-1.webp',
    'img-u7533771074423557842-5.webp',
  ];

  for (const blog of allBlogs) {
    assert.ok(REAL_COVERS.includes(blog.coverUrl), `Invalid cover for blog ${blog.number}`);
    assert.ok(
      !bannedAssets.some((bad) => blog.coverUrl.includes(bad)),
      `Banned flyer asset assigned to blog ${blog.number}: ${blog.coverUrl}`,
    );
    const coverDiskPath = path.join(process.cwd(), 'public', decodeURIComponent(blog.coverUrl.slice(1)));
    assert.ok(fs.existsSync(coverDiskPath), `Missing cover file on disk for blog ${blog.number}: ${coverDiskPath}`);
    assert.ok(blog.posterUrl, `Missing posterUrl for blog ${blog.number}`);
    if (blog.hasVideo) {
      assert.ok(REAL_VIDEOS.includes(blog.videoUrl), `Invalid video for blog ${blog.number}`);
      const videoDiskPath = path.join(process.cwd(), 'public', decodeURIComponent(blog.videoUrl.slice(1)));
      assert.ok(fs.existsSync(videoDiskPath), `Missing video file on disk for blog ${blog.number}: ${videoDiskPath}`);
    }
  }

  // Canonical topic-verified checks
  assert.equal(COVER_BY_NUMBER[2], '/img/035-image_20261202_130418.webp');
  assert.equal(VIDEO_BY_NUMBER[2], '/blog%20video/core-permit-10m2-rule.mp4');
  assert.equal(COVER_BY_NUMBER[13], '/img/048-image_20261202_130804.webp');
  assert.equal(VIDEO_BY_NUMBER[13], '/blog%20video/blog-016-heat-pump-cover.mp4');
  assert.equal(COVER_BY_NUMBER[16], '/img/054-image_20261202_130946.webp');
  assert.equal(VIDEO_BY_NUMBER[16], '/blog%20video/blog-017-garbage-box.mp4');
  assert.equal(COVER_BY_NUMBER[23], '/img/055-image_20261202_131054.webp');
  assert.equal(VIDEO_BY_NUMBER[23], '/blog%20video/core-garden-studio.mp4');
  assert.equal(COVER_BY_NUMBER[38], '/094-image_20261202_134528.webp');
  assert.equal(COVER_BY_NUMBER[48], '/img/074-image_20261202_134301.webp');
  assert.equal(VIDEO_BY_NUMBER[48], '/blog%20video/blog-047-ice-fishing-shack.mp4');
  assert.equal(COVER_BY_NUMBER[68], '/092-image_20261202_134525_1.webp');
  assert.equal(COVER_BY_NUMBER[74], '/108-image_20261202_134642_1.webp');
  assert.equal(COVER_BY_NUMBER[83], '/126-image_20261202_134838.webp');
  assert.equal(COVER_BY_NUMBER[93], '/115-image_20261202_134835.webp');
  assert.equal(COVER_BY_NUMBER[98], '/132-image_20261202_134909_1.webp');
  assert.equal(COVER_BY_NUMBER[102], '/img/135-image_20261202_134910_1.webp');
  assert.equal(VIDEO_BY_NUMBER[102], '/blog%20video/blog-101-lakeside-boathouse.mp4');
  assert.equal(COVER_BY_NUMBER[105], '/131-image_20261202_134909.webp');
  assert.equal(COVER_BY_NUMBER[108], '/img/143-image_20261202_134919.webp');
  assert.equal(VIDEO_BY_NUMBER[108], '/blog%20video/blog-108-the-legacy.mp4');

  const sample = getArticle('blog-016-bear-proof-garbage-lock-it-down');
  assert.equal(sample.number, 16);
  assert.equal(sample.hasVideo, true);
  assert.equal(sample.video, '/blog%20video/blog-017-garbage-box.mp4');
  assert.equal(sample.coverUrl, '/img/054-image_20261202_130946.webp');
  assert.equal(sample.recommendedModel, 'garbage-box');
  assert.equal(sample.related.length, 3);
  assert.ok(!sample.blurb.includes('Black shed + cedar trim, built in our shop in Quispamsis'));

  const g2 = getArticle('blog-002-10-m2-permit-rule-know-before-you-build');
  assert.notEqual(g2.blurb, sample.blurb);
  assert.ok(g2.spec?.footprint);

  const g13 = getArticle('blog-013-heat-pump-shields-18-inch-airflow-clearance-matters');
  assert.equal(g13.recommendedModel, 'heat-pump-shield');

  const shieldBom = getBuilderLists({ sizeId: '8x10', productId: 'heat-pump-shield' });
  assert.ok(shieldBom.materials.some((m) => m.item.includes('airflow louver slats')));
  assert.ok(shieldBom.cuts.some((c) => c.item.includes('18" clearance envelope')));

  const garbageBom = getBuilderLists({ sizeId: '8x10', productId: 'garbage-box' });
  assert.ok(garbageBom.materials.some((m) => m.item.includes('Bear-resistant')));
});
