'use client';
import { useState } from 'react';

const VIDEO_SOURCES = [
  '/assets/aistudio/image_20261202_133936__1__4ffa379c.mp4',
  '/assets/aistudio/image_20261202_133938_aad21a67.mp4',
  '/assets/aistudio/image_20261202_133934_da2a0ff5.mp4',
  '/assets/aistudio/image_20261202_133932_dd463fd5.mp4'
];

const COVERS = [
  '/img/image_20261130_002903.webp',
  '/img/image_20261130_002904.webp',
  '/img/image_20261130_002905.webp',
  '/img/image_20261130_002906.webp',
  '/img/image_20261130_002908.webp',
  '/img/image_20261130_002909.webp',
  '/img/img-u7533024062747981143-1.jpg',
  '/img/img-u7533024062747981143-2.jpg',
  '/img/img-u7533734636162290132-2.jpg',
  '/img/img-u7533734636162290132-3.jpg',
  '/img/img-u7533771074423557842-1.webp',
  '/img/img-u7533771074423557842-2.webp',
  '/img/img-u7533771074423557842-3.jpg',
  '/img/img-u7533771074423557842-4.webp',
  '/img/img-u7533771074423557842-5.webp'
];

const CATEGORIES = ['All', 'Sheds', 'Studios', 'Offices', 'Farm & Outdoor', 'Covers & Boxes'];

const MOVIES_DATA = Array.from({ length: 54 }, (_, i) => {
  const num = i + 1;
  const titles = [
    "Greenhouse: Glass & Growth", "Luxury Shed 10x16: Your Backyard Upgraded", "Backyard Office: Work From Home", "Woodshop: Dust & Done",
    "Dealer Lot Arbitrage: Cash Beats RTO", "10 m2 Permit Rule: Know Before You Build", "Bay of Fundy Snow Loads: 4:12 Pitch", "Gravel Pad Foundation: Zero Rot",
    "Heat Pump Cover: Airflow Matters", "Generator Box: Quiet & Vented", "Bear-Proof Garbage Vault", "Parcel Vault: Stop Porch Pirates",
    "Cold Frame: Winter Growing", "Well House: Dry & Protected", "Firewood Rack: Season Fast", "Paddle Shed: Kayaks & SUP",
    "Sauna: Cedar Heat in 20 Mins", "Garden Studio: Potting Bench", "Bike Barn: Lockable & Dry", "Outdoor Kitchen: Pizza Oven",
    "Art Studio: North Light", "Music Studio: Sound & Silence", "Writing Shed: Words & Quiet", "Craft Shed: Tables & Tools",
    "Pottery Studio: Clay & Kiln", "Photography Darkroom", "Sewing Studio: Thread & Fabric", "Home Gym: Iron & Air",
    "Yoga Studio: Breath & Mat", "Metal Shop: Sparks & Steel", "Glass Studio: Torch & Kiln", "Sculpture Shed: Stone & Wood",
    "Weaving Shed: Loom & Yarn", "Leather Workshop: Hides & Awls", "Print Studio: Press & Ink", "Stained Glass: Light & Lead",
    "Botanical Study: Herbarium", "Bonsai Shed: Wire & Canopy", "Apiary Shed: Honey & Frames", "Seed Bank: Vault & Climate",
    "Mushroom House: Spore & Humidity", "Fermentation Cave: Crock", "Curing Shed: Smoke & Salt", "Tack Room: Saddles & Bridles",
    "Feed Store: Grain & Scoop", "Tool Library: Wrenches & Sockets", "Gear Locker: Skis & Boards", "Surf Shack: Wax & Fins",
    "Fishing Cabin: Rods & Tackle", "Hunting Blind: Timber & Camo", "Observatory: Dome & Stars", "Weather Station: Barometer",
    "Radio Shack: Antenna & Morse", "Camp Annex: Southern NB Retreat"
  ];
  const cats = ['Sheds', 'Studios', 'Offices', 'Farm & Outdoor', 'Covers & Boxes'];
  const cat = cats[i % cats.length];
  const video = VIDEO_SOURCES[i % VIDEO_SOURCES.length];
  const cover = COVERS[i % COVERS.length];
  const price = i < 10 ? "$4,499 CAD + HST" : (i < 25 ? "$5,899 CAD + HST" : "$7,499 - $9,999 CAD + HST");
  return {
    id: num,
    title: `Movie #${num < 10 ? '0' + num : num}: ${titles[i]}`,
    category: cat,
    video,
    cover,
    price,
    desc: `Cinematic build showcase #${num}. Built in our shop in Quispamsis, placed in one day in Southern NB. Black shed + cedar trim.`
  };
});

export default function MoviesPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMovies = MOVIES_DATA.filter(m => {
    const matchesCat = activeCategory === 'All' || m.category === activeCategory;
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) || m.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#111', background: '#fff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #eee', background: '#fff', position: 'sticky', top: 0, zIndex: 50 }}>
        <a href="/"><img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: '40px', width: 'auto' }} /></a>
        <nav style={{ display: 'flex', gap: '20px', fontWeight: 600, fontSize: '15px' }}>
          <a href="/catalog" style={{ color: '#111', textDecoration: 'none' }}>Catalog</a>
          <a href="/configurator" style={{ color: '#111', textDecoration: 'none' }}>Configurator</a>
          <a href="/movies" style={{ color: '#C68B4E', textDecoration: 'none' }}>Movies (54)</a>
          <a href="/portal" style={{ color: '#111', textDecoration: 'none' }}>Portal</a>
          <a href="/blog" style={{ color: '#111', textDecoration: 'none' }}>Blog (108)</a>
          <a href="/quote" style={{ color: '#111', textDecoration: 'none' }}>Quote</a>
        </nav>
      </header>

      <section style={{ background: '#111', color: '#fff', padding: '56px 20px', textAlign: 'center' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <p style={{ letterSpacing: '2px', fontSize: '12px', fontWeight: 800, color: '#C68B4E', margin: '0 0 12px' }}>QUISPAMSIS | SAINT JOHN | SOUTHERN NB</p>
          <h1 style={{ fontSize: '46px', fontWeight: 900, margin: '0 0 14px', lineHeight: 1.1 }}>54 Cinematic Build Movies</h1>
          <p style={{ fontSize: '18px', color: '#ccc', margin: '0 auto 24px', maxWidth: '640px' }}>Built in our shop. Placed in one day. Explore our complete library of high-definition build movies and video walkthroughs.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search movies (e.g., Greenhouse, Office, Sauna)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '12px 18px', width: '320px', maxWidth: '100%', borderRadius: '999px', border: '1px solid #44111', background: '#222', color: '#fff', outline: 'none' }}
            />
          </div>
        </div>
      </section>

      <main style={{ flex: 1, padding: '36px 24px', maxWidth: '1280px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '28px' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                border: activeCategory === cat ? '2px solid #C68B4E' : '1px solid #ddd',
                background: activeCategory === cat ? '#C68B4E' : '#fff',
                color: activeCategory === cat ? '#111' : '#333',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {filteredMovies.map(movie => (
            <div
              key={movie.id}
              onClick={() => setSelectedMovie(movie)}
              style={{
                border: '1px solid #eaeaea',
                borderRadius: '16px',
                overflow: 'hidden',
                background: '#fff',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 24px rgba(0,0,0,0.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)'; }}
            >
              <div style={{ position: 'relative', height: '180px', background: '#000' }}>
                <video
                  src={movie.video}
                  poster={movie.cover}
                  muted
                  loop
                  playsInline
                  onMouseEnter={(e) => e.target.play().catch(() => {})}
                  onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                  {movie.category}
                </div>
                <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: '#C68B4E', color: '#111', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>
                  ▶ Watch
                </div>
              </div>
              <div style={{ padding: '16px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 6px', color: '#111' }}>{movie.title}</h3>
                <p style={{ fontSize: '13px', color: '#666', margin: '0 0 12px', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{movie.desc}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '10px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#C68B4E' }}>{movie.price}</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#444' }}>Placed in 1 day</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {selectedMovie && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '20px', maxWidth: '800px', width: '100%', overflow: 'hidden', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <button
              onClick={() => setSelectedMovie(null)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: '#111', color: '#fff', border: 'none', width: '36px', height: '36px', borderRadius: '50%', fontWeight: 800, fontSize: '18px', cursor: 'pointer', zIndex: 10 }}
            >
              ✕
            </button>
            <div style={{ background: '#000', width: '100%', maxHeight: '450px', display: 'flex', justifyContent: 'center' }}>
              <video
                src={selectedMovie.video}
                poster={selectedMovie.cover}
                controls
                autoPlay
                playsInline
                style={{ width: '100%', maxHeight: '450px', objectFit: 'contain' }}
              />
            </div>
            <div style={{ padding: '24px' }}>
              <span style={{ background: '#C68B4E', color: '#111', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>{selectedMovie.category}</span>
              <h2 style={{ fontSize: '24px', fontWeight: 900, margin: '10px 0 8px' }}>{selectedMovie.title}</h2>
              <p style={{ color: '#555', fontSize: '15px', margin: '0 0 16px', lineHeight: 1.5 }}>{selectedMovie.desc}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F9F6F0', padding: '16px', borderRadius: '12px', marginBottom: '20px' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>Pricing & Delivery</p>
                  <p style={{ margin: '4px 0 0', fontSize: '18px', fontWeight: 800, color: '#111' }}>{selectedMovie.price} | Placed in one day</p>
                </div>
                <a
                  href="/configurator"
                  style={{ background: '#C68B4E', color: '#111', padding: '12px 24px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none', display: 'inline-block' }}
                >
                  Configure & Order
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer style={{ borderTop: '1px solid #eee', padding: '24px 20px', textAlign: 'center', color: '#666', fontSize: '13px', background: '#fafafa' }}>
        <p style={{ margin: '0 0 6px' }}>PLACED OUTDOOR — Built in our shop. Placed in one day.</p>
        <p style={{ margin: 0 }}>Quispamsis, Saint John, Southern NB | $4,499 to $9,999 CAD + 15% NB HST</p>
      </footer>
    </div>
  );
}
