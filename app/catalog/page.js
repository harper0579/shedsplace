'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { PRODUCTS, SIZES, LOOKBOOK_EDITIONS, formatCAD } from '../../lib/catalog';

const CATALOG_TABS = ['All', 'Luxury Sheds', 'Enclosures & Boxes'];

export default function Catalog() {
  const [activeTab, setActiveTab] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const visibleProducts =
    activeTab === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeTab);

  return (
    <div className="page-band">
      <div className="container">
        <div className="page-header-block">
          <p className="kicker">Quispamsis Shop Lineup</p>
          <h1 className="page-title">Shed &amp; Enclosure Catalog</h1>
          <p className="page-lead">
            Every structure is shop-built in matte black with Western Red Cedar
            trim. Priced transparently in CAD + 15% NB HST—pay 30% upfront with
            any payment method to start your build for 2-week site setup.
          </p>
        </div>

        <div className="filter-bar">
          <div className="segmented-group" role="tablist" aria-label="Filter catalog">
            {CATALOG_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                data-active={activeTab === tab ? 'true' : 'false'}
                className="seg-btn"
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="kicker-muted" style={{ margin: 0 }}>
            Showing {visibleProducts.length} of {PRODUCTS.length} builds
          </span>
        </div>

        <div className="grid-3" style={{ marginBottom: '64px' }}>
          {visibleProducts.map((p) => (
            <article key={p.id} className="card">
              <div className="card-media">
                <img src={p.img} alt={p.name} />
              </div>
              <div className="card-body">
                <p className="card-meta">{p.category}</p>
                <h2 className="card-title">{p.name}</h2>
                <p className="card-copy">{p.desc}</p>
                <p
                  style={{
                    fontSize: '12px',
                    color: 'var(--ink-muted)',
                    margin: '0 0 14px',
                  }}
                >
                  {p.specs}
                </p>
                <div className="card-footer-row">
                  <span className="price-tag">
                    {p.priceRange
                      ? `${p.priceRange} + HST`
                      : `From ${formatCAD(p.base)} + HST`}
                  </span>
                  <a
                    href={`/configurator?model=${encodeURIComponent(
                      p.id
                    )}&size=${encodeURIComponent(p.defaultSize)}`}
                    className="btn btn-dark"
                    style={{ minHeight: '36px', padding: '0 14px', fontSize: '13px' }}
                  >
                    Configure
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Specification & Size Pricing Matrix */}
        <div style={{ marginBottom: '64px' }}>
          <p className="kicker">Locked Pricing Matrix</p>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>
            Luxury Shed footprints &amp; structural specifications
          </h2>
          <div className="spec-table-wrap">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Footprint</th>
                  <th>Area</th>
                  <th>Framing &amp; Snow Load</th>
                  <th>Base Price (CAD)</th>
                  <th>30% Upfront Deposit</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {SIZES.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.label}</td>
                    <td className="font-mono">{s.footprint}</td>
                    <td>16&quot; O.C. · 4:12 steel pitch · 42 PSF</td>
                    <td className="font-mono" style={{ fontWeight: 600 }}>
                      {formatCAD(s.base)} + HST
                    </td>
                    <td className="font-mono">{formatCAD(s.base * 0.3, 2)}</td>
                    <td>
                      <a
                        href={`/configurator?model=luxury-shed&size=${encodeURIComponent(
                          s.id
                        )}`}
                        style={{
                          color: 'var(--cedar-hover)',
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        Configure →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Full 11-Poster Architectural & Seasonal Lookbook */}
        <div id="lookbook" style={{ marginBottom: '64px' }}>
          <div className="section-head">
            <div>
              <p className="kicker">Visual Editions &amp; Lookbook</p>
              <h2 className="section-title">11 seasonal, solar &amp; cedar style studies</h2>
              <p className="section-desc">
                Click any edition to inspect full-size artwork or jump straight
                to the matching footprint and options in the Configurator.
              </p>
            </div>
          </div>

          <div className="lookbook-grid">
            {LOOKBOOK_EDITIONS.map((item) => (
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

        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-md)',
            padding: '28px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '20px',
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 600 }}>
              Need a custom sauna, dog villa, firewood shed, or camp annex?
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '15px' }}>
              If it belongs in a Southern New Brunswick yard with black siding and
              cedar trim, we frame it in our Quispamsis shop.
            </p>
          </div>
          <a href="/quote" className="btn btn-primary">
            Request Custom Build
          </a>
        </div>
      </div>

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
