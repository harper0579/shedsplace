'use client';
import { useState } from 'react';
const PRODUCTS = [
  { name: 'Luxury Shed 10x12', base: 5999, img: '/img/img-u7533771074423557842-1.webp', desc: 'Black shed, cedar trim. Storage, office, or workshop.' },
  { name: 'Luxury Shed 12x16', base: 7999, img: '/img/img-u7533771074423557842-4.webp', desc: 'Bigger footprint, same black and cedar finish.' },
  { name: '18x10 Full Station', base: 9999, img: '/img/image_20261130_002903.webp', desc: 'Full station layout. No 10x16 text, this is the 18x10.' },
  { name: 'Heat Pump Cover', base: 4499, img: '/img/img-u7533771074423557842-2.webp', desc: 'Protects the unit, matches the shed.' },
  { name: 'Generator Box', base: 4999, img: '/img/img-u7533771074423557842-5.webp', desc: 'Ventilated, quiet, cedar trim.' },
  { name: 'Garbage Box', base: 4499, img: '/img/image_20261130_002904.webp', desc: 'Keeps bins out of sight, animals out.' }
];
const OPTIONS = [
  { name: 'Insulation + interior finish', price: 899 },
  { name: 'Electrical package', price: 749 },
  { name: 'Double doors', price: 349 },
  { name: 'Ramp', price: 199 }
];
export default function Home() {
  const [selected, setSelected] = useState(PRODUCTS[0]);
  const [checked, setChecked] = useState([]);
  const [delivery, setDelivery] = useState(199);
  const [qty, setQty] = useState(1);
  const optionsTotal = checked.reduce((sum, n) => sum + (OPTIONS.find((o) => o.name === n)?.price || 0), 0);
  const subtotal = (selected.base + optionsTotal + delivery) * qty;
  const total = subtotal * 1.15;
  const deposit = subtotal * 0.30;
  const balance = total - deposit;
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-CA');
  const toggle = (n) => { if (checked.includes(n)) { setChecked(checked.filter((c) => c !== n)); } else { setChecked([...checked, n]); } };
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#111', background: '#fff' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #eee', position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
        <img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: '44px', width: 'auto' }} />
        <nav style={{ display: 'flex', gap: '16px', fontWeight: 600 }}>
          <a href="/catalog" style={{ color: '#111', textDecoration: 'none' }}>Catalog</a>
          <a href="/configurator" style={{ color: '#111', textDecoration: 'none' }}>Configurator</a>
          <a href="/movies" style={{ color: '#111', textDecoration: 'none' }}>Movies</a>
          <a href="/blog" style={{ color: '#111', textDecoration: 'none' }}>Blog</a>
          <a href="/quote" style={{ color: '#111', textDecoration: 'none' }}>Quote</a>
        </nav>
      </header>
      <section style={{ position: 'relative', minHeight: '520px', display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
        <img src="/img/image_20261130_002905.webp" alt="Placed shed in yard" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.72) 78%, rgba(0,0,0,0.85) 100%)' }} />
        <div style={{ position: 'relative', padding: '48px 20px', maxWidth: '980px', color: '#fff' }}>
          <p style={{ letterSpacing: '2px', fontSize: '12px', fontWeight: 800, margin: '0 0 10px' }}>QUISPAMSIS | SAINT JOHN | SOUTHERN NB</p>
          <h1 style={{ fontSize: '52px', lineHeight: '1.02', margin: '0 0 12px' }}>Built in our shop.<br />Placed in one day.</h1>
          <p style={{ fontSize: '18px', maxWidth: '640px', margin: '0 0 18px' }}>Black shed, cedar trim. Built in New Brunswick. No lot sheds, no RTO games.</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a href="/configurator" style={{ background: '#C68B4E', color: '#111', padding: '14px 20px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none' }}>Build your custom order</a>
            <a href="/catalog" style={{ background: '#fff', color: '#111', padding: '14px 20px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none' }}>See catalog</a>
          </div>
          <p style={{ margin: '18px 0 0', fontWeight: 700 }}>$4,499 to $9,999 CAD + HST | 15% NB HST | 30% pre-tax deposit | Cash or Interac E-Transfer only</p>
        </div>
      </section>
      <section style={{ padding: '32px 20px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '32px', margin: '0 0 6px' }}>What we build</h2>
        <p style={{ margin: '0 0 18px', color: '#555' }}>Same finish on everything. Black, cedar, built to sit right in the yard.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {PRODUCTS.map((p) => (
            <article key={p.name} style={{ border: '1px solid #eee', borderRadius: '16px', overflow: 'hidden', background: '#fff' }}>
              <img src={p.img} alt={p.name} style={{ width: '100%', height: '200px', objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: '16px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '19px' }}>{p.name}</h3>
                <p style={{ margin: '0 0 10px', color: '#555', fontSize: '14px' }}>{p.desc}</p>
                <p style={{ margin: '0 0 12px', fontWeight: 800 }}>From {fmt(p.base)} CAD + HST</p>
                <button onClick={() => { setSelected(p); document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' }); }} style={{ width: '100%', padding: '11px', borderRadius: '999px', border: '1px solid #111', background: '#111', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Price this one</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="calculator" style={{ padding: '28px 20px', background: '#111', color: '#fff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px' }}>
          <div>
            <h2 style={{ fontSize: '30px', margin: '0 0 8px' }}>Pricing calculator</h2>
            <p style={{ color: '#ccc', margin: '0 0 16px' }}>Subtotal = (Base + Options + Delivery) x Qty. Total = Subtotal x 1.15. Deposit = Subtotal x 0.30 pre-tax.</p>
            <label style={{ display: 'block', marginBottom: '12px', fontWeight: 700 }}>Product</label>
            <select value={selected.name} onChange={(e) => setSelected(PRODUCTS.find((p) => p.name === e.target.value) || PRODUCTS[0])} style={{ width: '100%', padding: '12px', borderRadius: '10px', marginBottom: '14px' }}>
              {PRODUCTS.map((p) => (<option key={p.name} value={p.name}>{p.name} - {fmt(p.base)}</option>))}
            </select>
            <p style={{ fontWeight: 700, margin: '0 0 8px' }}>Options</p>
            {OPTIONS.map((o) => (
              <label key={o.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '10px 0', borderBottom: '1px solid #333', cursor: 'pointer' }}>
                <span><input type="checkbox" checked={checked.includes(o.name)} onChange={() => toggle(o.name)} style={{ marginRight: '8px' }} />{o.name}</span>
                <span>+ {fmt(o.price)}</span>
              </label>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px' }}>
              <label>Delivery<br /><select value={delivery} onChange={(e) => setDelivery(Number(e.target.value))} style={{ width: '100%', padding: '11px', borderRadius: '10px', marginTop: '6px' }}><option value={199}>Local - $199</option><option value={349}>Southern NB - $349</option><option value={499}>Further - $499</option></select></label>
              <label>Qty<br /><input type="number" min={1} max={5} value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} style={{ width: '100%', padding: '11px', borderRadius: '10px', marginTop: '6px' }} /></label>
            </div>
          </div>
          <div style={{ background: '#fff', color: '#111', borderRadius: '16px', padding: '20px', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 12px' }}>Your quote</h3>
            <img src={selected.img} alt={selected.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '10px', marginBottom: '12px' }} />
            <p style={{ fontWeight: 800, margin: '0 0 4px' }}>{selected.name}</p>
            <p style={{ margin: '0 0 14px', color: '#555', fontSize: '14px' }}>{selected.desc}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}><span>Base + Options + Delivery</span><span>{fmt(selected.base + optionsTotal + delivery)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}><span>Subtotal x {qty}</span><span>{fmt(subtotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}><span>Total with 15% HST</span><span>{fmt(total)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee', fontWeight: 800 }}><span>Deposit due now (30% pre-tax)</span><span>{fmt(deposit)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 800 }}><span>Balance on placement</span><span>{fmt(balance)}</span></div>
            <p style={{ fontSize: '13px', color: '#555' }}>Cash or Interac E-Transfer only. Exact to the cent in the configurator.</p>
            <a href="/configurator" style={{ display: 'block', textAlign: 'center', background: '#C68B4E', color: '#111', padding: '13px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none' }}>Continue in configurator</a>
          </div>
        </div>
      </section>
      <section style={{ padding: '32px 20px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '30px', margin: '0 0 16px' }}>How it works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
          <div style={{ border: '1px solid #eee', borderRadius: '14px', padding: '16px' }}><div style={{ fontSize: '28px', fontWeight: 900 }}>01</div><h3>Pick options</h3><p style={{ color: '#555' }}>Size, doors, finish, delivery. See the real price as you pick.</p></div>
          <div style={{ border: '1px solid #eee', borderRadius: '14px', padding: '16px' }}><div style={{ fontSize: '28px', fontWeight: 900 }}>02</div><h3>Place order</h3><p style={{ color: '#555' }}>30% deposit pre-tax locks the build slot.</p></div>
          <div style={{ border: '1px solid #eee', borderRadius: '14px', padding: '16px' }}><div style={{ fontSize: '28px', fontWeight: 900 }}>03</div><h3>We build</h3><p style={{ color: '#555' }}>You get a material list and cut list to send to the builder.</p></div>
          <div style={{ border: '1px solid #eee', borderRadius: '14px', padding: '16px' }}><div style={{ fontSize: '28px', fontWeight: 900 }}>04</div><h3>Placed in one day</h3><p style={{ color: '#555' }}>Built in our shop, placed in one day. Balance on placement.</p></div>
        </div>
      </section>
      <section style={{ padding: '0 20px 32px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={{ borderRadius: '16px', overflow: 'hidden' }}><img src="/img/img-u7533771074423557842-3.jpg" alt="Placed detail" style={{ width: '100%', height: '260px', objectFit: 'cover', display: 'block' }} /></div>
          <div style={{ background: '#F6F1E9', borderRadius: '16px', padding: '22px' }}>
            <h2 style={{ margin: '0 0 8px' }}>108 guides, not lot talk</h2>
            <p style={{ color: '#555', margin: '0 0 14px' }}>Permits, snow loads, 10 m2 rule, dealer lot math, foundations. Read before you build.</p>
            <a href="/blog" style={{ background: '#111', color: '#fff', padding: '12px 18px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none', display: 'inline-block' }}>Browse all 108 guides</a>
            <p style={{ marginTop: '18px', fontWeight: 700 }}>Locations: Quispamsis, Saint John, Southern NB.</p>
          </div>
        </div>
      </section>
      <footer style={{ borderTop: '1px solid #eee', padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>PLACED OUTDOOR - Built in our shop. Placed in one day. $4,499 to $9,999 CAD + HST.</footer>
    </div>
  );
}
