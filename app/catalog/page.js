const PRODUCTS = [
  { name: 'Luxury Shed 10x12', base: 5999, img: '/img/img-u7533771074423557842-1.webp', desc: 'Black shed, cedar trim. Storage, office, or workshop.' },
  { name: 'Luxury Shed 12x16', base: 7999, img: '/img/img-u7533771074423557842-4.webp', desc: 'Bigger footprint, same black and cedar finish.' },
  { name: '18x10 Full Station', base: 9999, img: '/img/image_20261130_002903.webp', desc: 'Full station layout. This is the 18x10.' },
  { name: 'Heat Pump Cover', base: 4499, img: '/img/img-u7533771074423557842-2.webp', desc: 'Protects the unit, matches the shed.' },
  { name: 'Generator Box', base: 4999, img: '/img/img-u7533771074423557842-5.webp', desc: 'Ventilated, quiet, cedar trim.' },
  { name: 'Garbage Box', base: 4499, img: '/img/image_20261130_002904.webp', desc: 'Keeps bins out of sight, animals out.' }
];
export default function Catalog() {
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#111', background: '#fff' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #eee' }}>
        <a href="/"><img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: '44px' }} /></a>
        <nav style={{ display: 'flex', gap: '16px', fontWeight: 600 }}><a href="/catalog" style={{ color: '#111', textDecoration: 'none' }}>Catalog</a><a href="/configurator" style={{ color: '#111', textDecoration: 'none' }}>Configurator</a><a href="/blog" style={{ color: '#111', textDecoration: 'none' }}>Blog</a><a href="/quote" style={{ color: '#111', textDecoration: 'none' }}>Quote</a></nav>
      </header>
      <section style={{ padding: '32px 20px', maxWidth: '1100px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '40px', margin: '0 0 8px' }}>Catalog</h1>
        <p style={{ color: '#555', margin: '0 0 20px' }}>$4,499 to $9,999 CAD + HST. 15% NB HST. 30% pre-tax deposit. Cash or Interac E-Transfer only. Black shed, cedar trim on everything.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {PRODUCTS.map((p) => (
            <article key={p.name} style={{ border: '1px solid #eee', borderRadius: '16px', overflow: 'hidden' }}>
              <img src={p.img} alt={p.name} style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: '16px' }}>
                <h3 style={{ margin: '0 0 6px' }}>{p.name}</h3>
                <p style={{ color: '#555', fontSize: '14px', margin: '0 0 10px' }}>{p.desc}</p>
                <p style={{ fontWeight: 800, margin: '0 0 12px' }}>From ${p.base.toLocaleString('en-CA')} CAD + HST</p>
                <a href="/configurator" style={{ display: 'block', textAlign: 'center', background: '#111', color: '#fff', padding: '11px', borderRadius: '999px', fontWeight: 700, textDecoration: 'none' }}>Configure this one</a>
              </div>
            </article>
          ))}
        </div>
        <div style={{ background: '#F6F1E9', borderRadius: '16px', padding: '20px', marginTop: '20px' }}>
          <h2 style={{ margin: '0 0 8px' }}>Also built to order</h2>
          <p style={{ color: '#555', margin: 0 }}>Dog houses, firewood storage, sauna, RV porch, outdoor kitchen. If it sits in the yard and needs to look right, we build it. Use the configurator and put it in notes.</p>
        </div>
      </section>
      <footer style={{ borderTop: '1px solid #eee', padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>PLACED OUTDOOR - Built in our shop. Placed in one day.</footer>
    </div>
  );
}
