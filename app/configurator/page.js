'use client';
import { useState } from 'react';
const PRODUCTS = [
  { name: 'Luxury Shed 10x12', base: 5999, img: '/img/img-u7533771074423557842-1.webp', desc: 'Black shed, cedar trim. Storage, office, or workshop.' },
  { name: 'Luxury Shed 12x16', base: 7999, img: '/img/img-u7533771074423557842-4.webp', desc: 'Bigger footprint, same black and cedar finish.' },
  { name: '18x10 Full Station', base: 9999, img: '/img/image_20261130_002903.webp', desc: 'Full station layout. This is the 18x10.' },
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
export default function Configurator() {
  const [selected, setSelected] = useState(PRODUCTS[0]);
  const [checked, setChecked] = useState([]);
  const [delivery, setDelivery] = useState(199);
  const [qty, setQty] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [placed, setPlaced] = useState(false);
  const optionsTotal = checked.reduce((s, n) => s + (OPTIONS.find((o) => o.name === n)?.price || 0), 0);
  const subtotal = (selected.base + optionsTotal + delivery) * qty;
  const total = subtotal * 1.15;
  const deposit = subtotal * 0.30;
  const balance = total - deposit;
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-CA');
  const toggle = (n) => { if (checked.includes(n)) setChecked(checked.filter((c) => c !== n)); else setChecked([...checked, n]); };
  const materials = [
    { item: '2x4 wall studs', qty: '48 pcs' },
    { item: 'Plywood sheathing', qty: '12 sheets' },
    { item: 'Cedar trim boards', qty: '10 pcs' },
    { item: 'Metal roofing', qty: '1 bundle' },
    { item: 'Black exterior finish', qty: '2 gal' }
  ];
  const cuts = [
    { item: 'Wall studs', cut: '92-5/8 in' },
    { item: 'Top / bottom plates', cut: '144 in' },
    { item: 'Cedar trim', cut: '96 in' },
    { item: 'Roof rafters', cut: '78 in' }
  ];
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#111', background: '#fff' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #eee', position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
        <a href="/"><img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: '44px' }} /></a>
        <nav style={{ display: 'flex', gap: '16px', fontWeight: 600 }}><a href="/catalog" style={{ color: '#111', textDecoration: 'none' }}>Catalog</a><a href="/configurator" style={{ color: '#111', textDecoration: 'none' }}>Configurator</a><a href="/blog" style={{ color: '#111', textDecoration: 'none' }}>Blog</a><a href="/quote" style={{ color: '#111', textDecoration: 'none' }}>Quote</a></nav>
      </header>
      <section style={{ padding: '32px 20px', maxWidth: '1100px', margin: '0 auto' }}>
        <p style={{ letterSpacing: '2px', fontSize: '12px', fontWeight: 800 }}>CUSTOM ORDER</p>
        <h1 style={{ fontSize: '40px', margin: '6px 0 8px' }}>Custom-Order Configurator</h1>
        <p style={{ color: '#555', maxWidth: '640px' }}>Pick your build, see the real price, get material and cut lists for the builder. Subtotal = (Base + Options + Delivery) x Qty. Total = Subtotal x 1.15. Deposit = Subtotal x 0.30 pre-tax.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '20px', marginTop: '20px' }}>
          <div>
            <label style={{ fontWeight: 700 }}>Product</label>
            <select value={selected.name} onChange={(e) => setSelected(PRODUCTS.find((p) => p.name === e.target.value) || PRODUCTS[0])} style={{ width: '100%', padding: '12px', borderRadius: '10px', margin: '6px 0 14px' }}>{PRODUCTS.map((p) => (<option key={p.name} value={p.name}>{p.name} - {fmt(p.base)}</option>))}</select>
            <img src={selected.img} alt={selected.name} style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '14px' }} />
            <p style={{ color: '#555' }}>{selected.desc}</p>
            <p style={{ fontWeight: 700, marginTop: '14px' }}>Options</p>
            {OPTIONS.map((o) => (<label key={o.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee', cursor: 'pointer' }}><span><input type="checkbox" checked={checked.includes(o.name)} onChange={() => toggle(o.name)} style={{ marginRight: '8px' }} />{o.name}</span><span>+ {fmt(o.price)}</span></label>))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px' }}>
              <label>Delivery<br /><select value={delivery} onChange={(e) => setDelivery(Number(e.target.value))} style={{ width: '100%', padding: '11px', borderRadius: '10px', marginTop: '6px' }}><option value={199}>Local - $199</option><option value={349}>Southern NB - $349</option><option value={499}>Further - $499</option></select></label>
              <label>Qty<br /><input type="number" min={1} max={5} value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} style={{ width: '100%', padding: '11px', borderRadius: '10px', marginTop: '6px' }} /></label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
              <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
              <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
            </div>
            <textarea placeholder="Notes: site access, pad, colours, doors" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', marginTop: '12px', minHeight: '80px' }} />
            <button onClick={() => setPlaced(true)} style={{ width: '100%', marginTop: '12px', padding: '14px', borderRadius: '999px', background: '#C68B4E', border: 'none', fontWeight: 800, cursor: 'pointer' }}>Place custom order - Deposit {fmt(deposit)}</button>
            {placed && (<p style={{ background: '#F6F1E9', padding: '14px', borderRadius: '12px', marginTop: '12px' }}>Order saved in this preview for {name || 'your name'} - {selected.name} - Deposit {fmt(deposit)} - Total {fmt(total)}. Cash or Interac E-Transfer only.</p>)}
          </div>
          <div>
            <div style={{ background: '#111', color: '#fff', borderRadius: '16px', padding: '20px' }}>
              <h3 style={{ margin: '0 0 10px' }}>Your quote</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #333' }}><span>Base + Options + Delivery</span><span>{fmt(selected.base + optionsTotal + delivery)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #333' }}><span>Subtotal x {qty}</span><span>{fmt(subtotal)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #333' }}><span>Total with 15% HST</span><span>{fmt(total)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #333', fontWeight: 800 }}><span>Deposit (30% pre-tax)</span><span>{fmt(deposit)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 800 }}><span>Balance on placement</span><span>{fmt(balance)}</span></div>
              <p style={{ fontSize: '13px', color: '#ccc' }}>Cash or Interac E-Transfer only. No financing.</p>
            </div>
            <div style={{ border: '1px solid #eee', borderRadius: '16px', padding: '18px', marginTop: '16px' }}>
              <h3 style={{ margin: '0 0 10px' }}>Material list - for builder</h3>
              {materials.map((m) => (<div key={m.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #f0f0f0' }}><span>{m.item}</span><span>{m.qty}</span></div>))}
              <h3 style={{ margin: '16px 0 10px' }}>Cut list</h3>
              {cuts.map((c) => (<div key={c.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #f0f0f0' }}><span>{c.item}</span><span>{c.cut}</span></div>))}
            </div>
          </div>
        </div>
      </section>
      <footer style={{ borderTop: '1px solid #eee', padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>PLACED OUTDOOR - Built in our shop. Placed in one day.</footer>
    </div>
  );
}
