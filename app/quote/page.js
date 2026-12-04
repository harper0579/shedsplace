'use client';
import { useState } from 'react';
export default function Quote() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState('Luxury Shed 10x12 - $5,999');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#111', background: '#fff' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #eee' }}>
        <a href="/"><img src="/logos/placed-black-logo.png" alt="PLACED OUTDOOR" style={{ height: '44px' }} /></a>
        <nav style={{ display: 'flex', gap: '16px', fontWeight: 600 }}><a href="/catalog" style={{ color: '#111', textDecoration: 'none' }}>Catalog</a><a href="/configurator" style={{ color: '#111', textDecoration: 'none' }}>Configurator</a><a href="/blog" style={{ color: '#111', textDecoration: 'none' }}>Blog</a><a href="/quote" style={{ color: '#111', textDecoration: 'none' }}>Quote</a></nav>
      </header>
      <section style={{ padding: '32px 20px', maxWidth: '720px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '40px', margin: '0 0 8px' }}>Get a quote</h1>
        <p style={{ color: '#555' }}>$4,499 to $9,999 CAD + HST. 15% NB HST. 30% pre-tax deposit. Cash or Interac E-Transfer only.</p>
        <div style={{ display: 'grid', gap: '12px', marginTop: '18px' }}>
          <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
          <select value={product} onChange={(e) => setProduct(e.target.value)} style={{ padding: '12px', borderRadius: '10px' }}><option>Luxury Shed 10x12 - $5,999</option><option>Luxury Shed 12x16 - $7,999</option><option>18x10 Full Station - $9,999</option><option>Heat Pump Cover - $4,499</option><option>Generator Box - $4,999</option><option>Garbage Box - $4,499</option></select>
          <textarea placeholder="Site, access, pad, delivery town" value={msg} onChange={(e) => setMsg(e.target.value)} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd', minHeight: '100px' }} />
          <button onClick={() => setSent(true)} style={{ padding: '14px', borderRadius: '999px', background: '#C68B4E', border: 'none', fontWeight: 800, cursor: 'pointer' }}>Request quote</button>
          {sent && (<p style={{ background: '#F6F1E9', padding: '14px', borderRadius: '12px' }}>Thanks {name || 'there'} - quote request saved in this preview for {product}. We will reply to {email || 'your email'}.</p>)}
        </div>
        <p style={{ marginTop: '16px', color: '#555' }}>Locations: Quispamsis, Saint John, Southern NB.</p>
      </section>
      <footer style={{ borderTop: '1px solid #eee', padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>PLACED OUTDOOR - Built in our shop. Placed in one day.</footer>
    </div>
  );
}
