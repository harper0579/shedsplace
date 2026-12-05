'use client';
export const dynamic = 'force-dynamic';
import { useState } from 'react';
export default function Portal() {
  const [orderNo, setOrderNo] = useState('');
  const [found, setFound] = useState(false);
  return (
    <div>
      <section style={{ maxWidth: '720px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '40px', margin: '0 0 8px' }}>Customer portal</h1>
        <p style={{ color: '#555' }}>Check your custom order, deposit, and placement status.</p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
          <input placeholder="Order number, e.g. PO-1001" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }} />
          <button onClick={() => setFound(true)} style={{ padding: '12px 20px', borderRadius: '999px', background: '#111', color: '#fff', fontWeight: 800, border: 'none', cursor: 'pointer' }}>Look up</button>
        </div>
        {found && (<div style={{ border: '1px solid #eee', borderRadius: '16px', padding: '18px', marginTop: '16px' }}><h3 style={{ margin: '0 0 8px' }}>Order {orderNo || 'PO-1001'}</h3><p style={{ margin: '4px 0' }}>Status: In build - shop</p><p style={{ margin: '4px 0' }}>Deposit: received</p><p style={{ margin: '4px 0' }}>Placement: scheduled - one day</p><p style={{ color: '#555', fontSize: '14px' }}>This is a preview lookup. Real orders connect in the backend step.</p></div>)}
        <p style={{ marginTop: '18px' }}><a href="/configurator" style={{ color: '#111', fontWeight: 700 }}>Start a new custom order -&gt;</a></p>
      </section>
    </div>
  );
}
