'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { calcQuote } from '../../lib/pricing';
import {
  PRODUCTS,
  SIZES,
  BUILD_OPTIONS,
  DELIVERY_ZONES,
  getBuilderLists,
  formatCAD,
} from '../../lib/catalog';

export default function Configurator() {
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [selectedSizeId, setSelectedSizeId] = useState('10x12');
  const [selectedOptionIds, setSelectedOptionIds] = useState([]);
  const [deliveryId, setDeliveryId] = useState(DELIVERY_ZONES[0].id);
  const [qty, setQty] = useState(1);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Quispamsis');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get('model');
    const sizeParam = params.get('size');
    if (modelParam) {
      const matchedModel = PRODUCTS.find((p) => p.id === modelParam);
      if (matchedModel) {
        setSelectedProduct(matchedModel);
        setSelectedSizeId(matchedModel.defaultSize);
      }
    }
    if (sizeParam) {
      const matchedSize = SIZES.find((s) => s.id === sizeParam);
      if (matchedSize) setSelectedSizeId(matchedSize.id);
    }
  }, []);

  const isLuxuryProduct = selectedProduct.category === 'Luxury Sheds';
  const activeSizeObj = SIZES.find((s) => s.id === selectedSizeId) || SIZES[1];
  const basePrice = isLuxuryProduct ? activeSizeObj.base : selectedProduct.base;
  const apiSizeKey = isLuxuryProduct ? activeSizeObj.id : selectedProduct.defaultSize;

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

  const { materials, cuts } = getBuilderLists({
    sizeId: apiSizeKey,
    selectedOptionIds,
  });

  const toggleOption = (id) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          size: apiSizeKey,
          base: basePrice,
          options: optionsTotal,
          delivery: deliveryObj.price,
          qty,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg((data.errors && data.errors.join(' ')) || 'Could not compute quote.');
        setSubmitting(false);
        return;
      }

      const orderId = `PO-${Math.floor(1050 + Math.random() * 8900)}`;
      const savedOrder = {
        orderNo: orderId,
        customerName: name.trim(),
        email: email.trim(),
        location,
        productName: isLuxuryProduct ? activeSizeObj.label : selectedProduct.name,
        options: selectedOptionIds.map(
          (id) => BUILD_OPTIONS.find((o) => o.id === id)?.name || id
        ),
        delivery: deliveryObj.label,
        qty,
        quote: data.quote,
        notes: notes.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        status: 'Quote Locked — Awaiting 30% Pre-Tax Deposit',
      };

      try {
        const existing = JSON.parse(localStorage.getItem('placed_orders_v1') || '[]');
        localStorage.setItem(
          'placed_orders_v1',
          JSON.stringify([savedOrder, ...existing].slice(0, 20))
        );
      } catch {
        // ignore storage quota failures
      }

      setReceipt({
        ...savedOrder,
        emailStatus: data.email?.status,
      });
    } catch {
      setErrorMsg('Network error submitting quote. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-band">
      <div className="container">
        <div className="page-header-block">
          <p className="kicker">Custom Order &amp; Builder Spec</p>
          <h1 className="page-title">Custom-Order Configurator</h1>
          <p className="page-lead">
            Configure your footprint, build options, and delivery zone. Live
            pricing includes 15% NB HST and 30% pre-tax deposit math alongside
            your builder material list and cut sheet.
          </p>
        </div>

        <div className="split-2">
          {/* Left Column: Controls & Order Form */}
          <form onSubmit={handleSubmitOrder} noValidate>
            <div className="ledger-card" style={{ marginBottom: '24px' }}>
              <h2 style={{ margin: '0 0 18px', fontSize: '20px', fontWeight: 600 }}>
                1. Structure &amp; Footprint
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: isLuxuryProduct ? '1fr 1fr' : '1fr', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <label htmlFor="cfg-model" className="field-label">
                    Product Model
                  </label>
                  <select
                    id="cfg-model"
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
                    <label htmlFor="cfg-size" className="field-label">
                      Size &amp; Base Price
                    </label>
                    <select
                      id="cfg-size"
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

              <div
                style={{
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  marginBottom: '12px',
                  aspectRatio: '16 / 9',
                  background: '#161618',
                }}
              >
                <img
                  src={selectedProduct.img}
                  alt={selectedProduct.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' }}>
                {selectedProduct.desc}
              </p>
            </div>

            <div className="ledger-card" style={{ marginBottom: '24px' }}>
              <h2 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: 600 }}>
                2. Options &amp; Delivery
              </h2>

              <div style={{ marginBottom: '20px' }}>
                {BUILD_OPTIONS.map((opt) => {
                  const isChecked = selectedOptionIds.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 0',
                        borderBottom: '1px solid var(--border-hairline)',
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleOption(opt.id)}
                          style={{ width: '17px', height: '17px', marginTop: '3px', accentColor: 'var(--cedar)' }}
                        />
                        <span>
                          <span style={{ display: 'block', fontWeight: 600, fontSize: '14px' }}>
                            {opt.name}
                          </span>
                          <span style={{ display: 'block', fontSize: '12px', color: 'var(--ink-muted)' }}>
                            {opt.note}
                          </span>
                        </span>
                      </span>
                      <span className="font-mono" style={{ fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap' }}>
                        +{formatCAD(opt.price)}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '16px' }}>
                <div>
                  <label htmlFor="cfg-delivery" className="field-label">
                    Delivery Zone
                  </label>
                  <select
                    id="cfg-delivery"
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
                  <label htmlFor="cfg-qty" className="field-label">
                    Quantity
                  </label>
                  <input
                    id="cfg-qty"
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
              <h2 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: 600 }}>
                3. Reserve Your Build Slot
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                <div>
                  <label htmlFor="cfg-name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="cfg-name"
                    type="text"
                    className="input-control"
                    placeholder="Alex Arsenault"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="cfg-email" className="field-label">
                    Email Address
                  </label>
                  <input
                    id="cfg-email"
                    type="email"
                    className="input-control"
                    placeholder="alex@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label htmlFor="cfg-location" className="field-label">
                  Placement Municipality
                </label>
                <select
                  id="cfg-location"
                  className="select-control"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  <option value="Quispamsis">Quispamsis</option>
                  <option value="Rothesay">Rothesay</option>
                  <option value="Saint John">Saint John</option>
                  <option value="Grand Bay-Westfield">Grand Bay-Westfield</option>
                  <option value="Southern NB">Other Southern NB</option>
                </select>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="cfg-notes" className="field-label">
                  Site Access, Gravel Pad &amp; Door Orientation Notes
                </label>
                <textarea
                  id="cfg-notes"
                  className="textarea-control"
                  placeholder="Driveway width, overhead wire clearance, door swing side..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {errorMsg && (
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
                    fontWeight: 500,
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {submitting
                  ? 'Computing Quote...'
                  : `Lock Quote — Deposit ${formatCAD(quote.deposit, 2)}`}
              </button>

              {receipt && (
                <div
                  role="status"
                  style={{
                    marginTop: '18px',
                    padding: '18px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--cedar)',
                  }}
                >
                  <p className="kicker" style={{ marginBottom: '6px' }}>
                    Quote Saved · Reference {receipt.orderNo}
                  </p>
                  <p style={{ margin: '0 0 8px', fontWeight: 600 }}>
                    {receipt.customerName} — {receipt.productName} (Qty {receipt.qty})
                  </p>
                  <p className="font-mono" style={{ margin: '0 0 8px', fontSize: '13px' }}>
                    Total: {formatCAD(receipt.quote.total, 2)} CAD · 30% Deposit:{' '}
                    {formatCAD(receipt.quote.deposit, 2)} CAD
                  </p>
                  <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
                    {receipt.emailStatus} Cash or Interac E-Transfer only.
                  </p>
                  <a
                    href={`/portal?order=${encodeURIComponent(receipt.orderNo)}`}
                    className="btn btn-dark"
                    style={{ minHeight: '36px', fontSize: '13px' }}
                  >
                    View Order {receipt.orderNo} in Portal →
                  </a>
                </div>
              )}
            </div>
          </form>

          {/* Right Column: Live Quote Summary + Builder Cut & Material Lists */}
          <div className="sticky-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="ledger-card-dark">
              <p className="kicker" style={{ color: 'var(--cedar-light)', marginBottom: '6px' }}>
                Live Quote Ledger
              </p>
              <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 600 }}>
                {isLuxuryProduct ? activeSizeObj.label : selectedProduct.name}
              </h2>

              <div className="ledger-row">
                <span>Base Build</span>
                <span className="font-mono">{formatCAD(basePrice, 2)}</span>
              </div>
              <div className="ledger-row">
                <span>Options ({selectedOptionIds.length})</span>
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
              <div className="ledger-row" style={{ color: 'var(--cedar-light)', fontWeight: 600 }}>
                <span>30% Pre-Tax Deposit</span>
                <span className="font-mono">{formatCAD(quote.deposit, 2)}</span>
              </div>
              <div className="ledger-row" style={{ borderBottom: 'none', fontWeight: 600 }}>
                <span>Balance on Placement</span>
                <span className="font-mono">{formatCAD(quote.balance, 2)}</span>
              </div>
              <p style={{ margin: '12px 0 0', fontSize: '12px', color: 'var(--ink-on-dark-muted)' }}>
                Cash or Interac E-Transfer only. No financing.
              </p>
            </div>

            <div className="ledger-card">
              <p className="kicker-muted" style={{ marginBottom: '4px' }}>
                Shop Specification
              </p>
              <h3 style={{ margin: '0 0 12px', fontSize: '17px', fontWeight: 600 }}>
                Builder Material List
              </h3>
              <div style={{ marginBottom: '22px' }}>
                {materials.map((m) => (
                  <div key={m.item} className="ledger-row" style={{ fontSize: '13px' }}>
                    <span>{m.item}</span>
                    <span className="font-mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {m.qty}
                    </span>
                  </div>
                ))}
              </div>

              <h3 style={{ margin: '0 0 12px', fontSize: '17px', fontWeight: 600 }}>
                Shop Cut List
              </h3>
              <div>
                {cuts.map((c) => (
                  <div key={c.item} className="ledger-row" style={{ fontSize: '13px' }}>
                    <span>{c.item}</span>
                    <span className="font-mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {c.cut}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
