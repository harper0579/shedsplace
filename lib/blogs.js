import blogsData from '../data/blogs.json';

// Clean, non-flyer architectural photos for guides without a dedicated 3:2 titled banner cover
const PHOTO_CABIN_NIGHT = '/img/image_20261130_002903.webp';
const PHOTO_BLACK_GABLE = '/img/image_20261130_002904.webp';
const PHOTO_CAMP_HUB = '/img/image_20261130_002904_1.webp';
const PHOTO_CLEAN_BAY = '/img/image_20261130_002905.webp';
const PHOTO_WORKSHOP_BENCH = '/img/image_20261130_002905_1.webp';
const PHOTO_TIMBER_ASSEMBLY = '/img/image_20261130_002906.webp';
const PHOTO_BLACK_PENT_PINES = '/img/image_20261130_002908.webp';
const PHOTO_GAMBREL_SNOW = '/img/image_20261130_002909.webp';
const PHOTO_AUTUMN_SOLAR = '/img/img-u7533734636162290132-2.jpg';
const PHOTO_SHOP_FRAMING = '/img/img-u7533771074423557842-2.webp';
const PHOTO_PODCAST_PUP = '/img/img-u7533771074423557842-3.jpg';
const PHOTO_FOUR_SHED_LINEUP = '/img/img-u7533771074423557842-4.webp';

// Clean lookbook architectural photographs (reused for companion study posters & clean blog covers)
const LOOKBOOK_SOLAR = '/assets/aistudio/image_20261206_025142_d2fc3978.jpg';
const LOOKBOOK_CEDAR_TRIM = '/assets/aistudio/image_20261206_025147-recolor-the-third-image-minimalist-cedar-shed-with_d361280a.jpg';
const LOOKBOOK_WOODLAND_OFFICE = '/assets/aistudio/image_20261206_025152_c20bc654.jpg';
const LOOKBOOK_SUNSET_STATION = '/assets/aistudio/image_20261206_025006_650ac916.jpg';
const LOOKBOOK_MATTE_STUDIO = '/assets/aistudio/image_20261206_024958_526dba67.jpg';
const LOOKBOOK_RED_CEDAR = '/assets/aistudio/image_20261206_025147_04c0d57c.jpg';
const LOOKBOOK_EVENING_PINE = '/assets/aistudio/image_20261206_025003_9e04aa15.jpg';
const LOOKBOOK_EVERGREEN_SNOW = '/assets/aistudio/image_20261206_024959_7e7295fa.jpg';
const LOOKBOOK_WINTER_STOVE = '/assets/aistudio/image_20261206_025147_1_bc002f64.jpg';
const LOOKBOOK_RETREAT = '/assets/aistudio/image_20261206_025144_2ab935e0.jpg';
const LOOKBOOK_HIGH_PINES = '/assets/aistudio/image_20261206_025000_20815af4.jpg';

export const REAL_POSTERS = [
  { title: 'Off-Grid Solar Monoslope', img: LOOKBOOK_SOLAR },
  { title: 'Minimalist Cedar Trim Shed', img: LOOKBOOK_CEDAR_TRIM },
  { title: 'Woodland Glass Office', img: LOOKBOOK_WOODLAND_OFFICE },
  { title: 'Sunset Station & Gear Bay', img: LOOKBOOK_SUNSET_STATION },
  { title: 'Pure Studio Matte Black', img: LOOKBOOK_MATTE_STUDIO },
  { title: 'Vertical Red Cedar Studio', img: LOOKBOOK_RED_CEDAR },
  { title: 'Evening Pine Bunker', img: LOOKBOOK_EVENING_PINE },
  { title: 'Evergreen Snow-Load Shed', img: LOOKBOOK_EVERGREEN_SNOW },
  { title: 'Winter Stove & Firewood Hut', img: LOOKBOOK_WINTER_STOVE },
  { title: 'Retreat · Relax · Reconnect', img: LOOKBOOK_RETREAT },
  { title: 'Explore the High Pines', img: LOOKBOOK_HIGH_PINES },
];

// Visually verified mapping of all 108 guides:
// - 59 exact-title / exact-topic 1920x1280 covers from /img/035..152.webp
// - 49 clean, borderless architectural photos matching each build theme (zero mismatched banner text)
export const COVER_BY_NUMBER = {
  1: '/img/038-image_20261202_130420.webp', // 01 DEALER LOT ARBITRAGE: Cash Beats RTO
  2: '/img/035-image_20261202_130418.webp', // 02 10 m2 PERMIT RULE: Know Before You Build
  3: '/img/037-image_20261202_130418_2.webp', // 03 BAY OF FUNDY SNOW LOADS: 4:12 Steel Pitch
  4: '/img/036-image_20261202_130418_1.webp', // 04 GRAVEL CART BAY: Zero Wood Floor Rot
  5: '/img/039-image_20261202_130428.webp', // 05 LICENSED NB TRADES: $400 Flat Hub Scope
  6: '/img/042-image_20261202_130709_1.webp', // 06 SITE PREP: Gravel Pad $350, The 4-Hour Foundation
  7: '/img/040-image_20261202_130708.webp', // 07 WINTER: Removable Panels $350, Worth It?
  8: '/img/041-image_20261202_130709.webp', // 08 OFF-GRID: Solar 400W On A Shed Roof
  9: '/img/044-image_20261202_130713.webp', // 09 RENTAL ROW: How Campgrounds Earn
  10: '/img/043-image_20261202_130710.webp', // 10 CARE: Shed Maintenance Calendar
  11: '/img/045-image_20261202_130803.webp', // 11 DOG VILLAS: Insulated, Dry & Built For NB Winters
  12: '/img/049-image_20261202_130807.webp', // 12 GENERATOR HOMES: Quiet, Vented & Code-Smart
  13: '/img/048-image_20261202_130804.webp', // 13 HEAT PUMP SHIELDS: 18 Inch Airflow Clearance Matters
  14: '/img/046-image_20261202_130803_1.webp', // 14 CHICKEN COOPS: Predator-Proof In The Valley
  15: '/img/047-image_20261202_130803_2.webp', // 15 BACKYARD OFFICE: Insulation & Quiet
  16: '/img/054-image_20261202_130946.webp', // 16 BEAR-PROOF GARBAGE: Lock It Down
  17: '/img/053-image_20261202_130940.webp', // 17 PARCEL VAULT: Porch Pirates Stop Here
  18: '/img/050-image_20261202_130939.webp', // 18 COLD FRAME: Grow Through Winter
  19: '/img/051-image_20261202_130939_1.webp', // 19 WELL HOUSE: Keep It Clean & Dry
  20: '/img/052-image_20261202_130939_2.webp', // 20 FIREWOOD RACK: Dry Wood, Fast
  21: '/img/058-image_20261202_131100.webp', // 21 PADDLE SHED: Kayaks, Canoes & SUP
  22: '/img/057-image_20261202_131058.webp', // 22 SAUNA: Cedar Heat In 20 Minutes
  23: '/img/055-image_20261202_131054.webp', // 23 GARDEN STUDIO: Potting Bench & Light
  24: '/img/059-image_20261202_131106.webp', // 24 BIKE BARN: Lockable, Dry, Ready To Ride
  25: '/img/056-image_20261202_131056.webp', // 25 OUTDOOR KITCHEN: Pizza Oven & Prep
  26: '/img/063-image_20261202_133204_1.webp', // Art Studio: North Light & Quiet
  27: '/img/068-image_20261202_134255_3.webp', // Music Studio: Soundproof & Soulful
  28: PHOTO_BLACK_PENT_PINES, // Writing Shed: Words & Quiet
  29: PHOTO_WORKSHOP_BENCH, // Craft Shed: Tables & Tools
  30: '/img/064-image_20261202_133208.webp', // Greenhouse: Grow Year-Round
  31: '/img/076-image_20261202_134505_1.webp', // Woodshop: Sawdust & Cedar
  32: PHOTO_SHOP_FRAMING, // Metal Shop: Sparks & Steel
  33: '/img/077-image_20261202_134505_2.webp', // Pottery Studio: Clay & Kiln
  34: '/img/078-image_20261202_134505_3.webp', // Darkroom: Film & Light
  35: LOOKBOOK_CEDAR_TRIM, // Sewing Studio: Thread & Fabric
  36: LOOKBOOK_RED_CEDAR, // Home Gym: Iron & Air
  37: '/img/065-image_20261202_134255.webp', // Yoga Shed: Breathe, Stretch, Reset
  38: LOOKBOOK_RETREAT, // Meditation Hut: Still & Quiet
  39: '/img/067-image_20261202_134255_2.webp', // Library Shed: Quiet Pages (Reading Nook)
  40: '/img/069-image_20261202_134255_4.webp', // Stargazing Hut: Dark Skies
  41: LOOKBOOK_WOODLAND_OFFICE, // She Shed: Her Space, Her Way
  42: LOOKBOOK_EVENING_PINE, // Man Cave: Game & Grill
  43: PHOTO_CABIN_NIGHT, // Teen Hangout: Music & Friends
  44: '/img/072-image_20261202_134256.webp', // Kids Clubhouse: Imagination Station
  45: PHOTO_CABIN_NIGHT, // Guest Cabin: Sleep & Stay
  46: LOOKBOOK_HIGH_PINES, // Bunkie: Lake & Loon
  47: '/img/091-image_20261202_134525.webp', // Camp Kitchen: Cast Iron & Fire
  48: '/img/074-image_20261202_134301.webp', // Fishing Lodge: Rods, Tackle & Tales
  49: '/img/062-image_20261202_133204.webp', // Hunting Cabin: Off-Grid & Warm
  50: LOOKBOOK_SUNSET_STATION, // Lake House Shed: Dock & Deck
  51: '/img/073-image_20261202_134258.webp', // Pool House: Towels, Toys & Cold Drinks
  52: LOOKBOOK_WINTER_STOVE, // Hot Tub Hut: Steam & Stars
  53: PHOTO_AUTUMN_SOLAR, // Greenhouse Potting: Soil & Seeds
  54: '/img/080-image_20261202_134506_1.webp', // Bee House: Honey & Hives
  55: '/img/070-image_20261202_134255_5.webp', // Maple Syrup Shack: Sweet Season
  56: '/img/085-image_20261202_134506_6.webp', // Farm Stand: Fresh & Local
  57: PHOTO_GAMBREL_SNOW, // Barn Office: Hay & Hustle
  58: '/img/088-image_20261202_134508_1.webp', // Horse Tack Shed: Saddles & Bridles
  59: '/img/075-image_20261202_134505.webp', // Goat Shed: Hay & Hooves
  60: LOOKBOOK_EVERGREEN_SNOW, // Cold Storage: Frost & Harvest
  61: PHOTO_WORKSHOP_BENCH, // Workshop: Tools & Benches
  62: PHOTO_BLACK_GABLE, // Storage Shed: Tidy & Dry
  63: PHOTO_AUTUMN_SOLAR, // Garden Shed: Tools & Soil
  64: PHOTO_BLACK_PENT_PINES, // Tool Shed: Sorted & Ready
  65: PHOTO_FOUR_SHED_LINEUP, // Lawn Shed: Mowers & More
  66: '/img/086-image_20261202_134507.webp', // Snowmobile Shed: Sleds & Winter
  67: PHOTO_CAMP_HUB, // ATV Garage: Mud & Motors
  68: PHOTO_FOUR_SHED_LINEUP, // Boat Shed: Hull & Harbor
  69: PHOTO_BLACK_GABLE, // Canoe Shed: Paddles & Peace
  70: PHOTO_BLACK_PENT_PINES, // Kayak Shed: Paddle & Play
  71: '/img/084-image_20261202_134506_5.webp', // Surf Shack: Wax & Boards
  72: LOOKBOOK_RETREAT, // Beach Hut: Sand & Sun
  73: LOOKBOOK_EVENING_PINE, // Tiki Bar: Rum & Relax
  74: '/img/089-image_20261202_134509.webp', // Bakery / Wood-Fired Shed: Dough & Fire
  75: '/img/087-image_20261202_134508.webp', // Coffee Shack: Espresso on the Trail
  76: '/img/081-image_20261202_134506_2.webp', // Tea House: Quiet Steeps
  77: PHOTO_CABIN_NIGHT, // Wine Cellar: Bottles & Barrels
  78: '/img/066-image_20261202_134255_1.webp', // Brew Shed: Homebrew & Hops
  79: PHOTO_GAMBREL_SNOW, // Cider Shed: Apples & Press
  80: LOOKBOOK_WOODLAND_OFFICE, // Game Shed: Dice & Cards
  81: LOOKBOOK_MATTE_STUDIO, // Dance Studio: Rhythm & Light
  82: LOOKBOOK_RED_CEDAR, // Photo Studio: Flash & Film
  83: PHOTO_PODCAST_PUP, // Podcast Shed: Mic & Mix
  84: PHOTO_PODCAST_PUP, // DJ Booth: Beats & Bass
  85: LOOKBOOK_EVENING_PINE, // Karaoke Shed: Mic & Mayhem
  86: LOOKBOOK_RETREAT, // Wellness Hut: Breath & Balance
  87: LOOKBOOK_CEDAR_TRIM, // Herbal Shed: Roots & Remedies
  88: LOOKBOOK_WINTER_STOVE, // Candle Shop: Wax & Wick
  89: PHOTO_BLACK_GABLE, // Soap Shed: Suds & Scents
  90: LOOKBOOK_MATTE_STUDIO, // Jewelry Studio: Gold & Gems
  91: PHOTO_WORKSHOP_BENCH, // Clock Shop: Tick & Tock
  92: PHOTO_SHOP_FRAMING, // Toy Shop: Wood & Wonder
  93: PHOTO_TIMBER_ASSEMBLY, // Model Train Shed: Tracks & Tiny Towns
  94: PHOTO_CLEAN_BAY, // Drone Hangar: Props & Sky
  95: PHOTO_CAMP_HUB, // RC Garage: Cars & Controllers
  96: '/img/139-image_20261202_134910_5.webp', // 96 FISHING TACKLE: Lures & Lines
  97: '/img/141-image_20261202_134911_1.webp', // #97 ARCHERY RANGE: Bows & Bulls
  98: LOOKBOOK_HIGH_PINES, // Climbing Wall: Grip & Grit
  99: '/img/137-image_20261202_134910_3.webp', // #99 SKI LODGE: Pow & Apres
  100: '/img/140-image_20261202_134911.webp', // #100 SURF SCHOOL: Waves & Wipeouts
  101: PHOTO_FOUR_SHED_LINEUP, // Dive Shed: Tanks & Tides
  102: '/img/135-image_20261202_134910_1.webp', // #102 SAIL LOFT: Canvas & Wind
  103: LOOKBOOK_SUNSET_STATION, // Kite Shop: Wind & String
  104: '/img/138-image_20261202_134910_4.webp', // #104 STARGAZING DECK: Scopes & Sky
  105: LOOKBOOK_EVENING_PINE, // Comedy Shed: Laughs & Lights
  106: '/img/136-image_20261202_134910_2.webp', // #106 MAGIC SHOP: Tricks & Wonder
  107: '/img/142-image_20261202_134911_2.webp', // #107 THRIFT BOOKS: Pages & Finds
  108: '/img/143-image_20261202_134919.webp', // #108 PLACED: Less, But Better
};

// Explicit topic-matched mapping for all 42 files in `/public/blog video/`
// plus `/assets/aistudio/image_20261202_133938_aad21a67.mp4` across 56 guides.
const BV = '/blog%20video/';

export const VIDEO_BY_NUMBER = {
  1: `${BV}blog-030-luxury-shed.mp4`, // Dealer Lot Arbitrage -> Luxury Shed
  2: `${BV}core-permit-10m2-rule.mp4`, // 10 m2 Permit Rule
  3: `${BV}blog-030-luxury-shed.mp4`, // Bay of Fundy Snow Loads
  7: '/assets/aistudio/image_20261202_133938_aad21a67.mp4', // Winter Panels
  8: `${BV}review-image_20261202_134641.mp4`, // Off-Grid Solar 400W on a Shed Roof
  9: `${BV}blog-100-centennial-flagship.mp4`, // Rental Row / Multi-unit Flagship
  10: '/assets/aistudio/image_20261202_133938_aad21a67.mp4', // Care: Shed Maintenance
  11: `${BV}blog-019-dog-house.mp4`, // Dog Villas
  12: `${BV}blog-018-generator-box.mp4`, // Generator Homes
  13: `${BV}blog-016-heat-pump-cover.mp4`, // Heat Pump Shields
  14: `${BV}blog-033-chicken-coop.mp4`, // Chicken Coops
  15: `${BV}blog-031-backyard-office.mp4`, // Backyard Office
  16: `${BV}blog-017-garbage-box.mp4`, // Bear-Proof Garbage
  18: `${BV}review-image_20261202_133936.mp4`, // Cold Frame Greenhouse
  21: `${BV}core-paddle-shed.mp4`, // Paddle Shed
  22: `${BV}core-sauna-cedar-heat.mp4`, // Sauna: Cedar Heat
  23: `${BV}core-garden-studio.mp4`, // Garden Studio
  24: `${BV}core-bike-barn.mp4`, // Bike Barn
  25: `${BV}core-outdoor-kitchen.mp4`, // Outdoor Kitchen
  26: `${BV}blog-043-art-studio.mp4`, // Art Studio
  27: `${BV}blog-044-music-studio.mp4`, // Music Studio
  28: `${BV}blog-106-library-reading-cabin.mp4`, // Writing Shed
  30: `${BV}blog-034-greenhouse.mp4`, // Greenhouse
  31: `${BV}blog-032-workshop.mp4`, // Woodshop
  32: `${BV}blog-032-workshop.mp4`, // Metal Shop
  36: `${BV}blog-103-home-gym.mp4`, // Home Gym
  37: `${BV}blog-099-wellness-yoga-studio.mp4`, // Yoga Studio
  38: `${BV}blog-099-wellness-yoga-studio.mp4`, // Meditation Hut
  39: `${BV}blog-106-library-reading-cabin.mp4`, // Reading Nook
  40: `${BV}blog-037-bunkie-camp-cabin.mp4`, // Stargazing Hut
  41: `${BV}blog-041-she-shed.mp4`, // She Shed
  42: `${BV}blog-042-man-cave.mp4`, // Man Cave
  43: `${BV}blog-042-man-cave.mp4`, // Teen Hangout
  44: `${BV}blog-036-playhouse.mp4`, // Kids Playhouse
  45: `${BV}blog-045-tiny-home.mp4`, // Guest Cabin
  46: `${BV}blog-037-bunkie-camp-cabin.mp4`, // Bunkie
  48: `${BV}blog-047-ice-fishing-shack.mp4`, // Fishing Cabin
  49: `${BV}blog-046-hunting-camp.mp4`, // Hunting Camp
  50: `${BV}blog-101-lakeside-boathouse.mp4`, // Lake House Shed
  51: `${BV}blog-035-pool-house.mp4`, // Pool House
  52: `${BV}blog-038-cold-plunge-spa-deck.mp4`, // Hot Tub Hut
  53: `${BV}blog-107-garden-bar-potting-shed.mp4`, // Greenhouse Potting
  55: `${BV}blog-048-sugar-shack.mp4`, // Maple Sugar Shack
  56: `${BV}blog-049-farm-stand.mp4`, // Farm Stand
  57: `${BV}blog-031-backyard-office.mp4`, // Barn Office
  58: `${BV}blog-050-event-barn.mp4`, // Horse Tack Shed / Barn
  59: `${BV}blog-050-event-barn.mp4`, // Goat Barn / Event Barn
  61: `${BV}blog-032-workshop.mp4`, // Workshop
  62: `${BV}blog-030-luxury-shed.mp4`, // Storage Shed
  63: `${BV}core-garden-studio.mp4`, // Garden Shed
  66: `${BV}blog-102-mountain-lookout-ski-chalet.mp4`, // Snowmobile Shed
  68: `${BV}blog-101-lakeside-boathouse.mp4`, // Boat Shed
  69: `${BV}core-paddle-shed.mp4`, // Canoe Shed
  70: `${BV}core-paddle-shed.mp4`, // Kayak Shed
  73: `${BV}blog-039-outdoor-bar.mp4`, // Tiki Bar
  74: `${BV}core-outdoor-kitchen.mp4`, // Pizza Shed
  76: `${BV}blog-107-garden-bar-potting-shed.mp4`, // Tea House
  78: `${BV}blog-039-outdoor-bar.mp4`, // Brewery Shed
  79: `${BV}blog-048-sugar-shack.mp4`, // Cider Shed
  83: `${BV}blog-105-podcast-creator-studio.mp4`, // Podcast Shed
  84: `${BV}blog-044-music-studio.mp4`, // DJ Booth
  85: `${BV}blog-105-podcast-creator-studio.mp4`, // Karaoke Shed
  86: `${BV}blog-099-wellness-yoga-studio.mp4`, // Wellness Hut
  89: `${BV}blog-104-pet-spa.mp4`, // Soap Shed / Spa Wash
  96: `${BV}blog-047-ice-fishing-shack.mp4`, // Fishing Tackle
  98: `${BV}blog-103-home-gym.mp4`, // Climbing Wall
  99: `${BV}blog-102-mountain-lookout-ski-chalet.mp4`, // Ski Lodge
  100: `${BV}blog-100-centennial-flagship.mp4`, // Surf School / Flagship
  101: `${BV}blog-101-lakeside-boathouse.mp4`, // Dive Shed
  102: `${BV}blog-101-lakeside-boathouse.mp4`, // Sail Loft
  104: `${BV}blog-037-bunkie-camp-cabin.mp4`, // Stargazing Deck
  105: `${BV}blog-050-event-barn.mp4`, // Comedy Shed
  107: `${BV}blog-106-library-reading-cabin.mp4`, // Thrift Books
  108: `${BV}blog-108-the-legacy.mp4`, // Placed: Less, But Better
};

export const REAL_COVERS = Array.from(new Set(Object.values(COVER_BY_NUMBER)));
export const REAL_VIDEOS = Array.from(new Set(Object.values(VIDEO_BY_NUMBER)));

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
  const coverUrl = COVER_BY_NUMBER[num] || PHOTO_BLACK_GABLE;
  const poster = REAL_POSTERS[(num - 1) % REAL_POSTERS.length];
  const videoUrl = VIDEO_BY_NUMBER[num] || null;
  const hasVideo = Boolean(videoUrl);
  return {
    ...blog,
    coverUrl,
    posterUrl: poster.img,
    posterTitle: poster.title,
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
  const num =
    found?.number ||
    parseInt((slug.split('-')[1] || '1').replace(/[^0-9]/g, ''), 10) ||
    1;
  const title = found?.title || titleFromSlug(slug);
  const category = found?.category || 'Sheds';
  const blurb =
    found?.blurb ||
    `${title} — Black shed + cedar trim, built in our shop in Quispamsis and placed in one day across Saint John and Southern NB.`;
  const coverUrl = found?.coverUrl || COVER_BY_NUMBER[num] || PHOTO_BLACK_GABLE;
  const video = found?.videoUrl || VIDEO_BY_NUMBER[num] || null;
  const hasVideo = Boolean(video);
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
      body: 'Luxury Sheds run from $4,499 (8×10) to $9,999 (18×10 Full Station) CAD + 15% NB HST, with enclosures starting at $799 CAD + HST. A 30% upfront deposit locks your materials and build week, with all major payment methods accepted (Card, Interac E-Transfer, Cash) and setup scheduled two weeks later.',
    },
    {
      heading: 'Pre-order checklist before locking your slot',
      body: 'Measure your footprint twice and confirm municipal rules for structures under or over 10 m². Finalize doors, electrical rough-in, insulation, and winter storm panels upfront so our shop generates an exact material list and cut sheet. Pay your 30% deposit in the online Quote Portal to start your build immediately.',
    },
  ];

  const faq = [
    {
      q: 'How long does build and setup take?',
      a: 'Built indoors in our Quispamsis shop as soon as your 30% deposit is placed, then delivered and set up on-site two weeks (14 days) later.',
    },
    {
      q: 'How does the 30% deposit and payment work?',
      a: 'We accept all major payment methods—Credit/Debit Card, Interac E-Transfer, and Cash. A 30% upfront deposit locks materials and dispatches the cut sheet to our builder, with the balance due on setup.',
    },
    {
      q: 'Which areas do you deliver to?',
      a: 'Quispamsis, Rothesay, Hampton, Saint John, Grand Bay, and across Southern New Brunswick.',
    },
  ];

  const poster = REAL_POSTERS[(num - 1) % REAL_POSTERS.length];

  return {
    slug,
    number: num,
    title,
    category,
    blurb,
    coverUrl,
    posterUrl: found?.posterUrl || poster.img,
    posterTitle: found?.posterTitle || poster.title,
    video,
    hasVideo,
    sections,
    faq,
    priceHint,
    endCardLine:
      found?.end_card_line ||
      `PLACED OUTDOOR · Blog #${num}: ${title} · shedsplace.vercel.app`,
  };
}

export function getKnownSlugs() {
  return allBlogs.map((b) => b.slug);
}
