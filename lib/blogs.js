import blogsData from '../data/blogs.json';

export const REAL_COVERS = [
  '/img/image_20261130_002903.webp',
  '/img/image_20261130_002904.webp',
  '/img/image_20261130_002904_1.webp',
  '/img/image_20261130_002905.webp',
  '/img/image_20261130_002905_1.webp',
  '/img/image_20261130_002906.webp',
  '/img/image_20261130_002908.webp',
  '/img/image_20261130_002909.webp',
  '/img/img-u7533734636162290132-2.jpg',
  '/img/img-u7533734636162290132-3.jpg',
  '/img/img-u7533771074423557842-2.webp',
  '/img/img-u7533771074423557842-3.jpg',
  '/img/img-u7533771074423557842-4.webp',
];

export const REAL_VIDEOS = [
  '/assets/aistudio/image_20261202_133936__1__4ffa379c.mp4',
  '/assets/aistudio/image_20261202_133938_aad21a67.mp4',
  '/assets/aistudio/image_20261202_133934_da2a0ff5.mp4',
  '/assets/aistudio/image_20261202_133932_dd463fd5.mp4',
];

// Include the 42 video_blogs from blogs.json plus core guides #1-#15 so 57 posts carry a related video
const VIDEO_NUMBER_SET = new Set([
  ...(blogsData.video_blogs || []),
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
]);

export const categories = [
  'Sheds',
  'Offices',
  'Studios',
  'Camps',
  'Covers / Boxes',
  'Farm / Outdoor Living',
  'Commercial',
];

export const allBlogs = (blogsData.blogs || []).map((blog) => {
  const num = blog.number || blog.id || 1;
  const coverUrl = REAL_COVERS[(num - 1) % REAL_COVERS.length];
  const hasVideo = VIDEO_NUMBER_SET.has(num);
  const videoUrl = hasVideo ? REAL_VIDEOS[(num - 1) % REAL_VIDEOS.length] : null;
  return {
    ...blog,
    coverUrl,
    videoUrl,
    hasVideo,
  };
});

export const videoBlogCount = allBlogs.filter((b) => b.hasVideo).length;

export const getBlogBySlug = (slug) => allBlogs.find((b) => b.slug === slug);

export function titleFromSlug(slug) {
  const parts = slug.split('-').slice(2);
  if (!parts.length) return 'PLACED OUTDOOR Guide';
  const raw = parts.join(' ');
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function getArticle(slug) {
  const found = getBlogBySlug(slug) || null;
  const num = found?.number || parseInt((slug.split('-')[1] || '1').replace(/[^0-9]/g, ''), 10) || 1;
  const title = found?.title || titleFromSlug(slug);
  const category = found?.category || 'Sheds';
  const blurb =
    found?.blurb ||
    `${title} — Black shed + cedar trim, built in our shop in Quispamsis and placed in one day across Saint John and Southern NB.`;
  const coverUrl = found?.coverUrl || REAL_COVERS[(num - 1) % REAL_COVERS.length];
  const hasVideo = found ? found.hasVideo : VIDEO_NUMBER_SET.has(num);
  const video = hasVideo ? (found?.videoUrl || REAL_VIDEOS[(num - 1) % REAL_VIDEOS.length]) : null;
  const priceHint = found?.price_hint || '$4,499 – $9,999 CAD + 15% NB HST';

  const sections = [
    {
      heading: 'What this actually means for your yard',
      body: `${title} matters because it decides how your structure looks, drains, and holds up through Southern New Brunswick freeze-thaw cycles. This guide covers the real construction details in plain language—no dealer lot talk, no rent-to-own markups—so you know exactly what to verify before placing an order.`,
    },
    {
      heading: 'How PLACED OUTDOOR builds it in Quispamsis',
      body: 'Every build follows one disciplined standard: matte black exterior, kiln-dried Western Red Cedar trim, 16-inch on-centre framing, and a 4:12 steel roof pitch engineered for 42 PSF Bay of Fundy snow loads. Because we fabricate indoors in our Quispamsis shop rather than rushing on a muddy lot, joinery stays tight and finishes cure cleanly.',
    },
    {
      heading: 'Site prep, gravel pad, and one-day placement',
      body: 'Check property setbacks, overhead clearances, and truck access before delivery day. Most yards in Quispamsis, Rothesay, Saint John, and Southern NB perform best on a compacted 3/4-inch crushed gravel pad ($350 optional prep where applicable). Once the pad is ready, we place and level the build in a single day.',
    },
    {
      heading: 'Transparent CAD pricing, NB HST, and deposit terms',
      body: 'Luxury Sheds run from $4,499 (8×10) to $9,999 (18×10 Full Station) CAD + 15% NB HST, with enclosures starting at $799 CAD + HST. A 30% pre-tax deposit locks your materials and build week, with the remaining balance due upon placement. Cash or Interac E-Transfer only—never financing gimmicks.',
    },
    {
      heading: 'Pre-order checklist before locking your slot',
      body: 'Measure your footprint twice and confirm municipal rules for structures under or over 10 m². Finalize doors, electrical rough-in, insulation, and winter storm panels upfront so we generate an exact builder material list and cut sheet. Submit through the Configurator to lock your build week.',
    },
  ];

  const faq = [
    {
      q: 'How long does placement take?',
      a: 'Built in our Quispamsis shop and placed in one day once your gravel pad and access route are ready.',
    },
    {
      q: 'How does the 30% deposit work?',
      a: 'A 30% pre-tax deposit (Subtotal × 0.30) locks your materials and build week. Balance is due on placement via Cash or Interac E-Transfer.',
    },
    {
      q: 'Which areas do you deliver to?',
      a: 'Quispamsis, Rothesay, Saint John, Grand Bay, and across Southern New Brunswick.',
    },
  ];

  return {
    slug,
    number: num,
    title,
    category,
    blurb,
    coverUrl,
    video,
    hasVideo,
    sections,
    faq,
    priceHint,
    endCardLine: found?.end_card_line || `PLACED OUTDOOR · Blog #${num}: ${title} · placedsheds.vercel.app`,
  };
}

export function getKnownSlugs() {
  return allBlogs.map((b) => b.slug);
}
