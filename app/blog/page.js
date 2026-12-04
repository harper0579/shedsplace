const POSTS = [
  { slug: 'blog-001-dealer-lot-arbitrage-cash-beats-rto', title: 'Dealer Lot Arbitrage: Cash Beats RTO', desc: 'Why lot sheds cost more than they look, and why cash wins.', img: '/img/img-u7533771074423557842-1.webp' },
  { slug: 'blog-002-10-m2-permit-rule-know-before-you-build', title: '10 m2 Permit Rule: Know Before You Build', desc: 'The rule everyone quotes wrong, and what it means in NB.', img: '/img/img-u7533771074423557842-4.webp' },
  { slug: 'blog-003-bay-of-fundy-snow-loads-4-12-steel-pitch', title: 'Bay of Fundy Snow Loads', desc: 'Why pitch and steel matter on the Fundy coast.', img: '/img/image_20261130_002903.webp' },
  { slug: 'blog-004-foundations-gravel-pad-vs-concrete', title: 'Foundations: Gravel Pad vs Concrete', desc: 'When a pad is enough, and when it is not.', img: '/img/img-u7533771074423557842-2.webp' },
  { slug: 'blog-005-heat-pump-cover-airflow', title: 'Heat Pump Cover Airflow', desc: 'Protect it without choking it.', img: '/img/img-u7533771074423557842-5.webp' },
  { slug: 'blog-006-generator-box-ventilation', title: 'Generator Box Ventilation', desc: 'Quiet, safe, and cedar trimmed.', img: '/img/image_20261130_002904.webp' }
];
export default function Blog() {
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#111', background: '#fff' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #eee' }}>
        <a href="/"><img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: '44px' }} /></a>
        <nav style={{ display: 'flex', gap: '16px', fontWeight: 600 }}><a href="/catalog" style={{ color: '#111', textDecoration: 'none' }}>Catalog</a><a href="/configurator" style={{ color: '#111', textDecoration: 'none' }}>Configurator</a><a href="/movies" style={{ color: '#111', textDecoration: 'none' }}>Movies</a><a href="/blog" style={{ color: '#111', textDecoration: 'none' }}>Blog</a><a href="/quote" style={{ color: '#111', textDecoration: 'none' }}>Quote</a></nav>
      </header>
      <section style={{ padding: '32px 20px', maxWidth: '1100px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '40px', margin: '0 0 8px' }}>108 Guides</h1>
        <p style={{ color: '#555', margin: '0 0 20px' }}>Permits, snow loads, foundations, dealer lot math. Read before you build.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {POSTS.map((p) => (
            <a key={p.slug} href={`/blog/${p.slug}`} style={{ border: '1px solid #eee', borderRadius: '16px', overflow: 'hidden', textDecoration: 'none', color: '#111', display: 'block' }}>
              <img src={p.img} alt={p.title} style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: '16px' }}><h3 style={{ margin: '0 0 6px' }}>{p.title}</h3><p style={{ color: '#555', fontSize: '14px', margin: 0 }}>{p.desc}</p><p style={{ fontWeight: 800, marginTop: '10px' }}>Read guide -&gt;</p></div>
            </a>
          ))}
        </div>
        <p style={{ color: '#555', marginTop: '20px' }}>Showing 6 featured. All 108 guides live at /blog/blog-001 through blog-108.</p>
      </section>
      <footer style={{ borderTop: '1px solid #eee', padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>PLACED OUTDOOR - Built in our shop. Placed in one day.</footer>
    </div>
  );
}
