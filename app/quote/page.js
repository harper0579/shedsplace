'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { PRODUCTS } from '../../lib/catalog';

export default function Quote() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Quispamsis');
  const [product, setProduct] = useState(PRODUCTS[0].name);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);

    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, location, product, message }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrors(data.errors || ['Please check your form details.']);
        setSubmitting(false);
        return;
      }
      setConfirmation(data.lead);
      setMessage('');
    } catch {
      setErrors(['Network error sending quote request. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-band">
      <div className="container" style={{ maxWidth: '860px' }}>
        <div className="page-header-block">
          <p className="kicker">Direct Shop Inquiry</p>
          <h1 className="page-title">Request a Site &amp; Build Quote</h1>
          <p className="page-lead">
            Luxury Sheds $4,499 – $9,999 CAD + 15% NB HST. Enclosures $799 –
            $2,499 CAD + HST. 30% upfront deposit via Credit/Debit Card, Interac
            E-Transfer, or Cash starts your build for 14-day site prep &amp; setup.
          </p>
        </div>

        <div className="split-2">
          <form onSubmit={handleSubmit} noValidate className="ledger-card">
            <div style={{ marginBottom: '14px' }}>
              <label htmlFor="quote-name" className="field-label">
                Full Name
              </label>
              <input
                id="quote-name"
                type="text"
                className="input-control"
                placeholder="Jordan Leblanc"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label htmlFor="quote-email" className="field-label">
                Email Address
              </label>
              <input
                id="quote-email"
                type="email"
                className="input-control"
                placeholder="jordan@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-grid-2" style={{ marginBottom: '14px' }}>
              <div>
                <label htmlFor="quote-product" className="field-label">
                  Build Interest
                </label>
                <select
                  id="quote-product"
                  className="select-control"
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                >
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                  <option value="Custom Build (Sauna / Coop / Studio)">
                    Custom Build (Sauna / Coop / Studio)
                  </option>
                </select>
              </div>
              <div>
                <label htmlFor="quote-location" className="field-label">
                  Location
                </label>
                <select
                  id="quote-location"
                  className="select-control"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  <option value="Quispamsis">Quispamsis</option>
                  <option value="Rothesay">Rothesay</option>
                  <option value="Hampton">Hampton</option>
                  <option value="Saint John">Saint John</option>
                  <option value="Grand Bay-Westfield">Grand Bay-Westfield</option>
                  <option value="Southern NB">Other Southern NB</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label htmlFor="quote-msg" className="field-label">
                Site Details, Pad Status &amp; Questions
              </label>
              <textarea
                id="quote-msg"
                className="textarea-control"
                placeholder="Tell us your target footprint, whether a gravel pad is ready, and any access clearances..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {errors.length > 0 && (
              <div
                role="alert"
                style={{
                  padding: '12px 14px',
                  marginBottom: '14px',
                  borderRadius: 'var(--radius-sm)',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#991b1b',
                  fontSize: '14px',
                }}
              >
                {errors.join(' ')}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              {submitting ? 'Submitting Request...' : 'Send Quote Request'}
            </button>

            {confirmation && (
              <div
                role="status"
                style={{
                  marginTop: '18px',
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--cedar)',
                  fontSize: '14px',
                }}
              >
                <p style={{ fontWeight: 600, margin: '0 0 4px' }}>
                  Request received for {confirmation.name}
                </p>
                <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)' }}>
                  {confirmation.product} · {confirmation.location}. Reply queued for{' '}
                  {confirmation.email}.
                </p>
                <a
                  href={`/configurator${
                    PRODUCTS.find((p) => p.name === confirmation.product)
                      ? `?model=${encodeURIComponent(
                          PRODUCTS.find((p) => p.name === confirmation.product).id
                        )}`
                      : ''
                  }`}
                  className="btn btn-primary"
                  style={{ padding: '8px 14px', fontSize: '13px' }}
                >
                  Configure &amp; Pay 30% Deposit Online →
                </a>
              </div>
            )}
          </form>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="ledger-card-dark">
              <p className="kicker" style={{ color: 'var(--cedar-light)' }}>
                Shop Standards
              </p>
              <h2 style={{ margin: '0 0 12px', fontSize: '20px', fontWeight: 600 }}>
                Built in our shop. Set up in 14 days.
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--ink-on-dark-muted)' }}>
                Serving Quispamsis, Rothesay, Saint John, Hampton, and Southern
                New Brunswick with black siding, Western Red Cedar trim, and 42 PSF
                Fundy snow-load framing.
              </p>
              <p style={{ margin: '0 0 18px', fontSize: '14px', color: '#ffffff' }}>
                Direct Shop Email:{' '}
                <a
                  href="mailto:placed.sj@outlook.com"
                  style={{ color: 'var(--cedar-light)', textDecoration: 'underline' }}
                >
                  placed.sj@outlook.com
                </a>
              </p>
              <a
                href="/configurator"
                className="btn btn-outline-light"
                style={{ width: '100%' }}
              >
                Pick Everything &amp; Pay 30% Online
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
