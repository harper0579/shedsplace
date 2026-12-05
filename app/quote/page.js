'use client';
export const dynamic = 'force-dynamic';
import { useState } from 'react';
export default function Quote() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState('Luxury Shed 10x12 - $5,999');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <div>
      <section style={{ maxWidth: '720px', margin: '0 auto' }}>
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
    </div>
  );
}
