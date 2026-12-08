'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { calcQuote } from '../lib/pricing';
import {
  PRODUCTS,
  SIZES,
  BUILD_OPTIONS,
  DELIVERY_ZONES,
  LOOKBOOK_EDITIONS,
  formatCAD,
} from '../lib/catalog';
import { videoBlogCount } from '../lib/blogs';

const STEPS = [
  {
    num: '01',
    title: 'Configure your build',
    desc: 'Pick footprint, options, and delivery zone with exact CAD + 15% NB HST pricing and a live material & cut list.',
  },
  {
    num: '02',
    title: 'Agree, pay 30% & start',
    desc: 'Confirm your final CAD total and pay the 30% deposit online using Card, Interac E-Transfer, or Cash.',
  },
  {
    num: '03',
    title: 'Shop build & dispatch',
    desc: 'Your order emails the material list for hardware pickup and sends the cut sheet straight to our Quispamsis builder.',
  },
  {
    num: '04',
    title: 'Site prep & setup in 14 days',
    desc: 'Two weeks later, our crew arrives for site prep, delivery, and complete single-day setup.',
  },
];

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [selectedSizeId, setSelectedSizeId] = useState(PRODUCTS[0].defaultSize);
  const [selectedOptionIds, setSelectedOptionIds] = useState([]);
  const [deliveryId, setDeliveryId] = useState(DELIVERY_ZONES[0].id);
  const [qty, setQty] = useState(1);
  const [lightboxItem, setLightboxItem] = useState(null);

  const isLuxuryProduct = selectedProduct.category === 'Luxury Sheds';
  const activeSizeObj = SIZES.find((s) => s.id === selectedSizeId) || SIZES[1];
  const basePrice = isLuxuryProduct ? activeSizeObj.base : selectedProduct.base;

  const optionsTotal = selectedOptionIds.reduce((sum, id) => {
    const opt = BUILD_OPTIONS.find((o) => o.id === id);
    return sum + (opt ? opt.price : 0);
  }, 0);

  const deliveryObj =
    DELIVERY_ZONES.find((z) => z.id === deliveryId) || DELIVERY_ZONES[0];

  const quote = calcQuote({
    base: basePrice,
    options: optionsTotal,
    delivery: deliveryObj.price,
    qty,
  });

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSelectedSizeId(product.defaultSize);
    const el = document.getElementById('calculator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleOption = (id) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const configuratorHref = `/configurator?model=${encodeURIComponent(
    selectedProduct.id
  )}&size=${encodeURIComponent(selectedSizeId)}`;

  return (
    <div>
      {/* 1. Architectural Hero */}
      <section className="hero-section">
        <img
          src="/img/image_20261130_002903.webp"
          alt="PLACED OUTDOOR black shed with Western Red Cedar trim in a Southern New Brunswick yard"
          className="hero-bg-img"
        />
        <div className="hero-scrim" />
        <div className="hero-inner">
          <p className="kicker" style={{ color: 'var(--cedar-light)' }}>
            Quispamsis · Rothesay · Saint John · Hampton · Southern NB
          </p>
          <h1 className="hero-title">
            Built in our shop. Placed in one day.
          </h1>
          <p className="hero-sub">
            Signature matte black siding and kiln-dried Western Red Cedar trim.
            Configure everything online, pay 30% to start building, and we arrive
            two weeks later for site prep and setup.
          </p>
          <div className="hero-actions">
            <a href="/configurator" className="btn btn-primary">
              Build &amp; Pay 30% Deposit
            </a>
            <a href="/catalog" className="btn btn-outline-light">
              Explore Catalog
            </a>
          </div>
          <div className="hero-meta-strip">
            <span className="hero-meta-item">
              <strong>$4,499 – $9,999</strong> CAD + 15% NB HST
            </span>
            <span className="hero-meta-item">
              <strong>30% upfront deposit</strong> starts build immediately
            </span>
            <span className="hero-meta-item">
              <strong>14-day turnaround</strong> for site prep &amp; setup
            </span>
            <span className="hero-meta-item">
              <strong>Card, Interac E-Transfer &amp; Cash</strong> accepted
            </span>
          </div>
        </div>
      </section>

      {/* 2. Architectural Lineup */}
      <section className="section-light">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="kicker">Signature Lineup</p>
              <h2 className="section-title">What we build in Quispamsis</h2>
              <p className="section-desc">
                One disciplined architectural finish across every footprint:
                deep obsidian black siding paired with warm Western Red Cedar
                trim.
              </p>
            </div>
            <a href="/catalog" className="btn btn-outline">
              Full Specifications
            </a>
          </div>

          <div className="grid-3">
            {PRODUCTS.map((product) => (
              <article key={product.id} className="card">
                <div className="card-media">
                  <img src={product.img} alt={product.name} />
                </div>
                <div className="card-body">
                  <p className="card-meta">{product.category}</p>
                  <h3 className="card-title">{product.name}</h3>
                  <p className="card-copy">{product.desc}</p>
                  <div className="card-footer-row">
                    <span className="price-tag">
                      {product.priceRange
                        ? `${product.priceRange} + HST`
                        : `From ${formatCAD(product.base)} + HST`}
                    </span>
                    <button
                      type="button"
                      className="btn btn-dark"
                      style={{ minHeight: '36px', padding: '0 14px', fontSize: '13px' }}
                      onClick={() => handleSelectProduct(product)}
                    >
                      Price this build
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Studio Pricing Workbench (Obsidian Band) */}
      <section id="calculator" className="section-obsidian dark-panel">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="kicker" style={{ color: 'var(--cedar-light)' }}>
                Transparent CAD Pricing
              </p>
              <h2 className="section-title" style={{ color: '#ffffff' }}>
                Live studio pricing calculator
              </h2>
              <p className="section-desc">
                Exact New Brunswick math: Subtotal = (Base + Options + Delivery) ×
                Qty. HST = 15%. Deposit = 30% pre-tax.
              </p>
            </div>
          </div>

          <div className="split-2">
            <div className="ledger-card-dark">
              <div className={isLuxuryProduct ? 'form-grid-2' : undefined} style={{ marginBottom: '20px' }}>
                <div>
                  <label htmlFor="home-product-select" className="field-label">
                    Model
                  </label>
                  <select
                    id="home-product-select"
                    className="select-control"
                    value={selectedProduct.id}
                    onChange={(e) => {
                      const next =
                        PRODUCTS.find((p) => p.id === e.target.value) || PRODUCTS[0];
                      setSelectedProduct(next);
                      setSelectedSizeId(next.defaultSize);
                    }}
                  >
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {isLuxuryProduct && (
                  <div>
                    <label htmlFor="home-size-select" className="field-label">
                      Footprint &amp; Base Price
                    </label>
                    <select
                      id="home-size-select"
                      className="select-control"
                      value={selectedSizeId}
                      onChange={(e) => setSelectedSizeId(e.target.value)}
                    >
                      {SIZES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} — {formatCAD(s.base)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <p className="field-label" style={{ marginBottom: '10px' }}>
                Build &amp; Site Options
              </p>
              <div style={{ marginBottom: '20px' }}>
                {BUILD_OPTIONS.map((opt) => {
                  const checked = selectedOptionIds.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '11px 0',
                        borderBottom: '1px solid var(--border-dark)',
                        cursor: 'pointer',
                        fontSize: '14px',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOption(opt.id)}
                          style={{ width: '16px', height: '16px', accentColor: 'var(--cedar)' }}
                        />
                        <span>{opt.name}</span>
                      </span>
                      <span className="font-mono" style={{ color: 'var(--cedar-light)' }}>
                        +{formatCAD(opt.price)}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="form-grid-qty">
                <div>
                  <label htmlFor="home-delivery-select" className="field-label">
                    Delivery Zone
                  </label>
                  <select
                    id="home-delivery-select"
                    className="select-control"
                    value={deliveryId}
                    onChange={(e) => setDeliveryId(e.target.value)}
                  >
                    {DELIVERY_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} — {formatCAD(z.price)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="home-qty-input" className="field-label">
                    Quantity
                  </label>
                  <input
                    id="home-qty-input"
                    type="number"
                    min={1}
                    max={5}
                    className="input-control font-mono"
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(1, Math.min(5, Number(e.target.value) || 1)))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="ledger-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
                <img
                  src={selectedProduct.img}
                  alt={selectedProduct.name}
                  style={{
                    width: '84px',
                    height: '64px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-sm)',
                    flexShrink: 0,
                  }}
                />
                <div>
                  <p className="kicker-muted" style={{ margin: '0 0 2px' }}>
                    {isLuxuryProduct ? activeSizeObj.footprint : 'Shop-Built Enclosure'}
                  </p>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                    {isLuxuryProduct ? activeSizeObj.label : selectedProduct.name}
                  </h3>
                </div>
              </div>

              <div className="ledger-row">
                <span>Base build</span>
                <span className="font-mono">{formatCAD(basePrice, 2)}</span>
              </div>
              <div className="ledger-row">
                <span>Selected options ({selectedOptionIds.length})</span>
                <span className="font-mono">{formatCAD(optionsTotal, 2)}</span>
              </div>
              <div className="ledger-row">
                <span>Delivery ({deliveryObj.label.split(',')[0]})</span>
                <span className="font-mono">{formatCAD(deliveryObj.price, 2)}</span>
              </div>
              <div className="ledger-row">
                <span>Subtotal (× {qty})</span>
                <span className="font-mono">{formatCAD(quote.subtotal, 2)}</span>
              </div>
              <div className="ledger-row">
                <span>15% NB HST</span>
                <span className="font-mono">{formatCAD(quote.hst, 2)}</span>
              </div>
              <div className="ledger-row ledger-row-total">
                <span>Total CAD</span>
                <span className="font-mono">{formatCAD(quote.total, 2)}</span>
              </div>
              <div className="ledger-row" style={{ color: 'var(--cedar-hover)', fontWeight: 600 }}>
                <span>Deposit due to lock build (30% pre-tax)</span>
                <span className="font-mono">{formatCAD(quote.deposit, 2)}</span>
              </div>
              <div className="ledger-row" style={{ borderBottom: 'none', fontWeight: 600 }}>
                <span>Balance due on placement</span>
                <span className="font-mono">{formatCAD(quote.balance, 2)}</span>
              </div>

              <p style={{ fontSize: '12px', color: 'var(--ink-muted)', margin: '12px 0 18px' }}>
                All major payment methods accepted (Credit/Debit Card, Interac E-Transfer, Cash). Site prep &amp; setup arrives 14 days from deposit.
              </p>

              <a
                href={configuratorHref}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Agree, Pay 30% &amp; Start Building →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Process & Field Guides Spotlight */}
      <section className="section-light">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="kicker">How It Works</p>
              <h2 className="section-title">From our Quispamsis shop to your yard</h2>
            </div>
          </div>

          <div className="grid-4" style={{ marginBottom: '64px' }}>
            {STEPS.map((step) => (
              <div
                key={step.num}
                style={{
                  padding: '24px',
                  background: '#ffffff',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div
                  className="font-mono"
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--cedar)',
                    marginBottom: '12px',
                  }}
                >
                  {step.num}
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 600 }}>
                  {step.title}
                </h3>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          <div
            className="split-equal"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'relative', minHeight: '300px', background: '#0b0b0d' }}>
              <video
                src="/assets/aistudio/image_20261202_133936__1__4ffa379c.mp4"
                poster="/img/055-image_20261202_131054.webp"
                muted
                loop
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>
            <div
              style={{
                padding: '36px 32px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <p className="kicker">108 Field Guides · {videoBlogCount} Build Videos</p>
              <h2 className="section-title" style={{ marginBottom: '12px' }}>
                Plain-spoken guides before you build
              </h2>
              <p style={{ color: 'var(--ink-secondary)', margin: '0 0 24px', fontSize: '15px' }}>
                Permits under the 10 m² rule, Bay of Fundy 4:12 snow loads, gravel
                pad prep, heat pump clearance, and dealer lot math—with video
                walkthroughs attached directly to the guides.
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a href="/blog" className="btn btn-dark">
                  Browse All 108 Guides
                </a>
                <a href="/quote" className="btn btn-outline">
                  Ask a Site Question
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Architectural Lookbook & Seasonal Editions */}
      <section className="section-surface">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="kicker">Studio Lookbook</p>
              <h2 className="section-title">Architectural &amp; off-grid studies</h2>
              <p className="section-desc">
                Solar-ready slopes, matte black cedar profiles, and four-season
                studios—click any edition to inspect full-size or configure it.
              </p>
            </div>
            <a href="/catalog#lookbook" className="btn btn-outline">
              All 11 Editions →
            </a>
          </div>

          <div className="lookbook-grid">
            {LOOKBOOK_EDITIONS.slice(0, 4).map((item) => (
              <article key={item.id} className="lookbook-card">
                <button
                  type="button"
                  className="lookbook-trigger"
                  aria-label={`Inspect ${item.title}`}
                  onClick={() => setLightboxItem(item)}
                >
                  <div className="lookbook-frame" style={{ background: item.bgTone }}>
                    <img src={item.img} alt={item.title} />
                  </div>
                </button>
                <div className="card-body">
                  <p className="card-meta">{item.edition}</p>
                  <h3 className="card-title">{item.title}</h3>
                  <p className="card-copy">{item.caption}</p>
                  <div className="card-footer-row">
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ minHeight: '34px', padding: '0 12px', fontSize: '12px' }}
                      onClick={() => setLightboxItem(item)}
                    >
                      Enlarge
                    </button>
                    <a
                      href={`/configurator?model=${encodeURIComponent(
                        item.modelId
                      )}&size=${encodeURIComponent(item.sizeId)}`}
                      className="btn btn-dark"
                      style={{ minHeight: '34px', padding: '0 12px', fontSize: '12px' }}
                    >
                      Configure →
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {lightboxItem && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div className="lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ background: lightboxItem.bgTone, borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <img
                src={lightboxItem.img}
                alt={lightboxItem.title}
                style={{ width: '100%', maxHeight: '78vh', objectFit: 'contain', display: 'block' }}
              />
            </div>
            <div>
              <p className="kicker" style={{ color: 'var(--cedar-light)' }}>
                {lightboxItem.edition}
              </p>
              <h3 style={{ margin: '0 0 12px', fontSize: '26px', fontWeight: 500, color: '#ffffff' }}>
                {lightboxItem.title}
              </h3>
              <p style={{ margin: '0 0 24px', color: 'var(--ink-on-dark-muted)', fontSize: '15px', lineHeight: 1.6 }}>
                {lightboxItem.caption}
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a
                  href={`/configurator?model=${encodeURIComponent(
                    lightboxItem.modelId
                  )}&size=${encodeURIComponent(lightboxItem.sizeId)}`}
                  className="btn btn-primary"
                >
                  Configure This Style →
                </a>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => setLightboxItem(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
