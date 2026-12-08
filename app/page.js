'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { calcQuote } from '../lib/pricing';
import {
  PRODUCTS,
  SIZES,
  BUILD_OPTIONS,
  DELIVERY_ZONES,
  formatCAD,
} from '../lib/catalog';

const STEPS = [
  {
    num: '01',
    title: 'Configure your build',
    desc: 'Pick footprint, cedar door style, insulation, electrical, and delivery zone with exact CAD + HST math.',
  },
  {
    num: '02',
    title: 'Lock your build week',
    desc: 'A 30% pre-tax deposit via Cash or Interac E-Transfer reserves materials and your Quispamsis shop slot.',
  },
  {
    num: '03',
    title: 'Shop fabrication',
    desc: 'Framed 16" O.C. indoors with a 4:12 steel roof pitch and kiln-dried Western Red Cedar trim.',
  },
  {
    num: '04',
    title: 'Placed in one day',
    desc: 'Delivered and levelled onto your gravel pad in a single day across Quispamsis, Saint John, and Southern NB.',
  },
];

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [selectedSizeId, setSelectedSizeId] = useState(PRODUCTS[0].defaultSize);
  const [selectedOptionIds, setSelectedOptionIds] = useState([]);
  const [deliveryId, setDeliveryId] = useState(DELIVERY_ZONES[0].id);
  const [qty, setQty] = useState(1);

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
            Quispamsis · Saint John · Southern New Brunswick
          </p>
          <h1 className="hero-title">
            Built in our shop. Placed in one day.
          </h1>
          <p className="hero-sub">
            Signature matte black siding and kiln-dried Western Red Cedar trim.
            Framed indoors for Bay of Fundy snow loads—never dealer-lot surplus,
            never rent-to-own markups.
          </p>
          <div className="hero-actions">
            <a href="/configurator" className="btn btn-primary">
              Build Custom Order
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
              <strong>30% pre-tax deposit</strong> locks your build week
            </span>
            <span className="hero-meta-item">
              <strong>42 PSF</strong> Bay of Fundy snow-load framing
            </span>
            <span className="hero-meta-item">
              <strong>Cash or Interac E-Transfer</strong> only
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
              <div style={{ display: 'grid', gridTemplateColumns: isLuxuryProduct ? '1fr 1fr' : '1fr', gap: '16px', marginBottom: '20px' }}>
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '16px' }}>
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
                <span>Delivery ({deliveryObj.label.split(' ')[0]})</span>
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
                Cash or Interac E-Transfer only. No financing or rent-to-own markups.
              </p>

              <a
                href={configuratorHref}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Open in Full Configurator &amp; Cut List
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
                poster="/img/img-u7533771074423557842-3.jpg"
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
              <p className="kicker">108 Field Guides · 57 Build Videos</p>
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
    </div>
  );
}
