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
  38: '/094-image_20261202_134528.webp', // Meditation Hut: Stillness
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
  68: '/092-image_20261202_134525_1.webp', // Boat Shed: Hulls & Ropes
  69: PHOTO_BLACK_GABLE, // Canoe Shed: Paddles & Peace
  70: PHOTO_BLACK_PENT_PINES, // Kayak Shed: Paddle & Play
  71: '/img/084-image_20261202_134506_5.webp', // Surf Shack: Wax & Boards
  72: LOOKBOOK_RETREAT, // Beach Hut: Sand & Sun
  73: LOOKBOOK_EVENING_PINE, // Tiki Bar: Rum & Relax
  74: '/108-image_20261202_134642_1.webp', // Pizza Shed: Dough & Fire
  75: '/img/087-image_20261202_134508.webp', // Coffee Shack: Espresso on the Trail
  76: '/img/081-image_20261202_134506_2.webp', // Tea House: Quiet Steeps
  77: '/100-image_20261202_134640_2.webp', // Wine Cellar: Barrels & Bottles
  78: '/img/066-image_20261202_134255_1.webp', // Brew Shed: Homebrew & Hops
  79: '/109-image_20261202_134642_2.webp', // Cider Barn: Apples & Press
  80: '/111-image_20261202_134700.webp', // Game Shed: Dice & Cards
  81: '/123-image_20261202_134836.webp', // Dance Studio: Rhythm & Light
  82: '/125-image_20261202_134837.webp', // Photo Studio: Flash & Film
  83: '/126-image_20261202_134838.webp', // Podcast Shed: Mic & Mix
  84: '/116-image_20261202_134835_1.webp', // DJ Booth: Beats & Bass
  85: '/124-image_20261202_134836_1.webp', // Karaoke Shed: Mic & Mayhem
  86: '/117-image_20261202_134835_2.webp', // Wellness Hut: Breath & Balance
  87: '/120-image_20261202_134835_5.webp', // Herbal Shed: Roots & Remedies
  88: '/128-image_20261202_134838_2.webp', // Candle Shop: Wax & Wick
  89: '/122-image_20261202_134835_7.webp', // Soap Shed: Suds & Scents
  90: '/130-image_20261202_134839.webp', // Jewelry Studio: Gold & Gems
  91: '/119-image_20261202_134835_4.webp', // Clock Shop: Tick & Tock
  92: '/121-image_20261202_134835_6.webp', // Toy Shop: Wood & Wonder
  93: '/115-image_20261202_134835.webp', // Model Train Shed: Tracks & Tiny Towns
  94: '/118-image_20261202_134835_3.webp', // Drone Hangar: Props & Sky
  95: '/129-image_20261202_134838_3.webp', // RC Garage: Cars & Controllers
  96: '/img/139-image_20261202_134910_5.webp', // 96 FISHING TACKLE: Lures & Lines
  97: '/img/141-image_20261202_134911_1.webp', // #97 ARCHERY RANGE: Bows & Bulls
  98: '/132-image_20261202_134909_1.webp', // Climbing Wall: Grip & Grit
  99: '/img/137-image_20261202_134910_3.webp', // #99 SKI LODGE: Pow & Apres
  100: '/img/140-image_20261202_134911.webp', // #100 SURF SCHOOL: Waves & Wipeouts
  101: '/133-image_20261202_134909_2.webp', // Dive Shed: Tanks & Tides
  102: '/img/135-image_20261202_134910_1.webp', // #102 SAIL LOFT: Canvas & Wind
  103: '/134-image_20261202_134910.webp', // Kite Shop: Wind & String
  104: '/img/138-image_20261202_134910_4.webp', // #104 STARGAZING DECK: Scopes & Sky
  105: '/131-image_20261202_134909.webp', // Comedy Shed: Laughs & Lights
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
  17: `${BV}blog-017-parcel-vault-porch-pirates-stop-here.mp4`, // Parcel Vault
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
const OFFICIAL_VIDEO_NUMBERS = new Set(blogsData.video_blogs || []);
const OPTIMIZED_COVER_ROOT = '/blog/optimized/';
const OPTIMIZED_MOBILE_COVER_ROOT = '/blog/optimized/mobile/';

function optimizedCoverUrl(num, fallback) {
  return num >= 1 && num <= 108
    ? `${OPTIMIZED_COVER_ROOT}blog-${String(num).padStart(3, '0')}.webp`
    : fallback;
}

function optimizedMobileCoverUrl(num, fallback) {
  return num >= 1 && num <= 108
    ? `${OPTIMIZED_MOBILE_COVER_ROOT}blog-${String(num).padStart(3, '0')}.webp`
    : fallback;
}

export const categories = [
  'Sheds',
  'Offices',
  'Studios',
  'Camps',
  'Covers / Boxes',
  'Farm / Outdoor Living',
  'Commercial',
];

const TOPIC_BRIEFS = {
  1: 'Why shop-built ownership beats rent-to-own dealer markups in Southern New Brunswick—compare true 36-month cash cost vs dealer contracts.',
  2: 'Understand New Brunswick and municipal 10 m² (108 sq ft) footprint rules, property-line setbacks, and when a permit is or is not required.',
  3: 'How our 4:12 standing steel roof pitch sheds heavy wet Bay of Fundy coastal snow and freezing rain without ridge sag.',
  4: 'Why a permeable 3/4-inch crushed gravel parking bay prevents subfloor rot on wet golf-cart, mower, and utility floors.',
  5: 'What the optional $400 NB licensed trades hub connection covers for backyard offices, studios, and subpanel rough-ins.',
  6: 'Step-by-step 4-hour crushed-gravel pad foundation guide ($350 optional prep) for flat, frost-heave-resistant shed leveling.',
  7: 'Are $350 removable winter storm panels worth adding for wind-exposed driveways, ice spray, and shoulder-season workspaces?',
  8: 'Real-world 400W roof solar array sizing, LiFePO4 battery storage, and LED/laptop draw calculations for an off-grid NB shed.',
  9: 'How boutique NB campgrounds and hipcamp hosts generate seasonal nightly revenue with insulated 10×12 and 12×16 cedar-trim cabins.',
  10: 'A practical spring-to-winter Southern NB checklist for cedar trim oiling, gutter drip edges, hinges, and door latch clearance.',
  11: 'Draft-free R-14 insulated dog villas built for freezing Maritime nights, featuring removable roof cleaning access and cedar rain overhangs.',
  12: 'Acoustic baffling, intake louver sizing, exhaust routing, and clearances for running standby generators safely year-round.',
  13: 'Protecting outdoor mini-split condensers from roof ice slides without choking the mandatory 18-inch coil airflow envelope.',
  14: 'Hardware-cloth skirts, racoon-proof latches, and ventilated roosts engineered for Annapolis/Kennebecasis Valley predators.',
  15: 'Building a four-season remote workspace with rockwool acoustic batts, pine interior cladding, and a 30A electrical rough-in.',
  16: 'Heavy cedar and black-steel latches sized for 2–3 wheeled bins so black bears and raccoons stay out on garbage night.',
  17: 'Front-porch drop boxes with one-way parcel chutes and keyed rear retrieval so courier deliveries stay dry and out of sight.',
  18: 'Extending Maritime spring and fall leafy greens by six weeks using polycarbonate glazing and thermal-mass gravel beds.',
  19: 'Insulated service access hatches and freeze-safe heater clearance around rural drilled well casings and pressure tanks.',
  20: 'Open-louver air circulation roofs that season birch and maple cordwood evenly down below 20% moisture before November.',
  21: 'Wall-mounted cedar cradles and clean gravel drainage for saltwater kayaks, canoes, and paddleboards.',
  22: 'Barrel and cabin cedar sauna airflow physics—how bench height, intake vents, and heater clearance give crisp 85°C heat in 20 minutes.',
  23: 'South-facing glazing, deep potting benches, and hose-washable trim designed for Maritime seed starting and overwintering.',
  24: 'Vertical fat-bike and commuter racking paired with dedicated charger outlets inside a dry matte-black footprint.',
  25: 'Non-combustible masonry counter prep, wood-fired oven clearance, and rain-shielded dining ledges built in Quispamsis.',
};

const CATEGORY_SPECS = {
  Sheds: {
    modelId: 'luxury-shed',
    sizeId: '10x12',
    footprint: '8×10 to 18×10 ft (under & over 10 m² options)',
    framing: '16" OC kiln-dried spruce/fir · 42 PSF snow load',
    cladding: 'Matte black steel/siding + Western Red Cedar trim',
    priceRange: '$4,499 – $9,999 CAD + 15% NB HST',
    summaryLead: 'Shop-framed for Atlantic wind and wet snow loads on a permeable crushed gravel pad.',
  },
  Offices: {
    modelId: 'backyard-studio',
    sizeId: '10x16',
    footprint: '10×12 or 10×16 insulated studio footprint',
    framing: '16" OC framed · ready for R-20 insulation & 30A panel',
    cladding: 'Matte black exterior + oiled Western Red Cedar trim',
    priceRange: '$5,899 – $9,999 CAD + 15% NB HST',
    summaryLead: 'Four-season backyard workspace engineered for quiet call acoustics, winter warmth, and one-day placement.',
  },
  Studios: {
    modelId: 'backyard-studio',
    sizeId: '10x12',
    footprint: '8×10 to 12×16 custom window & door layout',
    framing: '16" OC acoustic-ready studs · 4:12 steel roof pitch',
    cladding: 'Matte black siding + kiln-dried Western Red Cedar trim',
    priceRange: '$4,499 – $9,999 CAD + 15% NB HST',
    summaryLead: 'Dedicated creative, wellness, or hobby space built indoors in Quispamsis with natural cedar warmth.',
  },
  Camps: {
    modelId: 'luxury-shed',
    sizeId: '12x16',
    footprint: '10×16, 12×16, or 18×10 Full Station camp footprint',
    framing: '42 PSF Bay of Fundy roof engineering · off-grid solar ready',
    cladding: 'Matte black exterior + coastal cedar rain-screen trim',
    priceRange: '$7,499 – $9,999 CAD + 15% NB HST',
    summaryLead: 'Built indoors for remote Maritime camp lots, lakeside bunkies, and off-grid four-season stays.',
  },
  'Covers / Boxes': {
    modelId: 'heat-pump-shield',
    sizeId: '8x10',
    footprint: 'equipment-matched custom enclosure footprint',
    framing: 'Louvred airflow slats · hinged top/front service access',
    cladding: 'Black steel frame + oiled Western Red Cedar louvers',
    priceRange: 'From $799 CAD + 15% NB HST',
    summaryLead: 'Code-smart airflow clearances and heavy latch hardware shielding outdoor gear from ice, pests, and weather.',
  },
  'Farm / Outdoor Living': {
    modelId: 'luxury-shed',
    sizeId: '10x12',
    footprint: '6×8 coops/villas up to 12×16 outdoor living pavilions',
    framing: 'Heavy predator-resistant hardware & washable trim',
    cladding: 'Matte black finish + breathable kiln-dried Western Red Cedar',
    priceRange: '$799 – $9,999 CAD + 15% NB HST',
    summaryLead: 'Hard-wearing yard structures designed around predator-proof hardware, drainage, and backyard hosting.',
  },
  Commercial: {
    modelId: 'full-station',
    sizeId: '18x10-full-station',
    footprint: '10×12 retail kiosk up to 18×10 Full Station',
    framing: 'Reinforced counter pass-throughs · 30A panel ready',
    cladding: 'High-contrast matte black & cedar architectural fascia',
    priceRange: '$5,899 – $9,999 CAD + 15% NB HST',
    summaryLead: 'Turnkey roadside retail, hospitality, and micro-shop builds prefabricated indoors and placed in one day.',
  },
};

function getRecommendedModel(num, category) {
  if (num === 12) return 'generator-home';
  if (num === 13) return 'heat-pump-shield';
  if (num === 16 || num === 17) return 'garbage-box';
  return CATEGORY_SPECS[category]?.modelId || 'luxury-shed';
}

function buildDynamicBlurb(blog) {
  const num = blog.number || blog.id || 1;
  if (TOPIC_BRIEFS[num]) return TOPIC_BRIEFS[num];
  const spec = CATEGORY_SPECS[blog.category] || CATEGORY_SPECS.Sheds;
  const cleanTitle = (blog.title || '').split(':')[0];
  return `${cleanTitle}: ${spec.summaryLead} Configured online with 30% upfront deposit and 14-day setup across Southern NB.`;
}

export const allBlogs = (blogsData.blogs || []).map((blog) => {
  const num = blog.number || blog.id || 1;
  const coverUrl = optimizedCoverUrl(num, COVER_BY_NUMBER[num] || PHOTO_BLACK_GABLE);
  const videoUrl = OFFICIAL_VIDEO_NUMBERS.has(num) ? VIDEO_BY_NUMBER[num] || null : null;
  const hasVideo = Boolean(videoUrl);
  return {
    ...blog,
    blurb: buildDynamicBlurb(blog),
    coverUrl,
    mobileCoverUrl: optimizedMobileCoverUrl(num, coverUrl),
    posterUrl: blog.poster_url || null,
    posterTitle: blog.poster_title || null,
    videoUrl,
    hasVideo,
  };
});

export const videoBlogCount = allBlogs.filter((b) => b.hasVideo).length;

export const getBlogBySlug = (slug) => allBlogs.find((b) => b.slug === slug);

export function getRelatedBlogs(currentNumber, count = 3) {
  const current = allBlogs.find((b) => b.number === currentNumber);
  if (!current) return allBlogs.slice(0, count);
  const sameCategory = allBlogs.filter(
    (b) => b.number !== currentNumber && b.category === current.category
  );
  const picks = [];
  if (sameCategory.length > 0) {
    const startIdx = currentNumber % sameCategory.length;
    for (let i = 0; i < Math.min(count, sameCategory.length); i++) {
      picks.push(sameCategory[(startIdx + i) % sameCategory.length]);
    }
  }
  while (picks.length < count) {
    const fallback = allBlogs[(currentNumber + picks.length) % allBlogs.length];
    if (fallback.number !== currentNumber && !picks.some((p) => p.number === fallback.number)) {
      picks.push(fallback);
    }
  }
  return picks;
}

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
  const spec = CATEGORY_SPECS[category] || CATEGORY_SPECS.Sheds;
  const blurb =
    found?.blurb ||
    buildDynamicBlurb({ number: num, title, category });
  const coverUrl = optimizedCoverUrl(
    num,
    found?.coverUrl || COVER_BY_NUMBER[num] || PHOTO_BLACK_GABLE
  );
  const mobileCoverUrl = optimizedMobileCoverUrl(num, coverUrl);
  const video =
    found?.videoUrl ||
    (OFFICIAL_VIDEO_NUMBERS.has(num) ? VIDEO_BY_NUMBER[num] || null : null);
  const hasVideo = Boolean(video);
  const priceHint = found?.price_hint || spec.priceRange;
  const recommendedModel = getRecommendedModel(num, category);
  const shortTopic = title.split(':')[0];

  const sections = [
    {
      heading: `Why ${shortTopic} details decide longevity in NB`,
      body: `${blurb} In coastal Southern New Brunswick, wet Atlantic winds, winter freeze-thaw cycles, and spring groundwater expose weak hardware and sealed wood floors within two seasons—so specifying clearance, drip edges, and permeable gravel drainage upfront protects your investment.`,
    },
    {
      heading: 'Shop-built standard in Quispamsis',
      body: `Rather than piecing kits together on a muddy driveway, our crew frames ${shortTopic.toLowerCase()} builds indoors at our Quispamsis shop. Every structure follows one disciplined architectural standard: matte black siding, kiln-dried Western Red Cedar trim, ${spec.framing.toLowerCase()}, and corrosion-resistant fasteners.`,
    },
    {
      heading: 'Footprint planning, pad prep, and single-day setup',
      body: `Standard builds cover ${spec.footprint}. Once you select your footprint and options in the Quote Portal, confirm boundary setbacks and truck approach clearance. Optional $350 3/4-inch crushed gravel site prep drains surface water cleanly before we set and level your unit in one day, 14 days after your deposit.`,
    },
    {
      heading: '30% upfront deposit & automatic shop dispatch',
      body: `Pricing stays transparent (${priceHint}) with Interac E-Transfer and Cash accepted. Paying your 30% upfront deposit locks build materials, emails the complete Hardware Store Material Order for pickup, and dispatches the Builder Shop Cut List directly to our shop team.`,
    },
  ];

  const faq = [
    {
      q: 'How long does build and setup take?',
      a: 'Shop fabrication begins as soon as your 30% deposit is placed, with site prep and single-day delivery setup scheduled two weeks (14 days) later.',
    },
    {
      q: 'How does the 30% deposit and payment work?',
      a: 'We accept Interac E-Transfer and Cash. Paying 30% upfront generates your Hardware Store Material List and Builder Cut Sheet immediately, with the balance due at setup.',
    },
    {
      q: 'Which areas in New Brunswick do you deliver to?',
      a: 'Quispamsis, Rothesay, Hampton, Saint John, Grand Bay, and across Southern New Brunswick.',
    },
  ];

  return {
    slug,
    number: num,
    title,
    category,
    blurb,
    coverUrl,
    mobileCoverUrl,
    posterUrl: found?.posterUrl || null,
    posterTitle: found?.posterTitle || null,
    video,
    hasVideo,
    spec,
    recommendedModel,
    related: getRelatedBlogs(num, 3),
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
