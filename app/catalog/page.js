'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { PRODUCTS, SIZES, formatCAD } from '../../lib/catalog';

const CATALOG_TABS = ['All', 'Luxury Sheds', 'Enclosures & Boxes'];

export default function Catalog() {
  const [activeTab, setActiveTab] = useState('All');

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
            trim. Priced transparently in CAD + 15% NB HST with a 30% pre-tax
            deposit.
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
        <div style={{ marginBottom: '48px' }}>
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
                  <th>30% Pre-Tax Deposit</th>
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
    </div>
  );
}
