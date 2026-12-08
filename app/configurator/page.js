'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import {
  calcQuote,
  PAYMENT_METHODS,
  getTargetSetupDate,
} from '../../lib/pricing';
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
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [agreedToPrice, setAgreedToPrice] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [dispatchTab, setDispatchTab] = useState('hardware');
  const [copiedKey, setCopiedKey] = useState('');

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
  const activeProductLabel = isLuxuryProduct ? activeSizeObj.label : selectedProduct.name;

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

  const targetSetupDate = getTargetSetupDate();

  const { materials, cuts } = getBuilderLists({
    sizeId: apiSizeKey,
    productId: selectedProduct.id,
    selectedOptionIds,
  });

  const toggleOption = (id) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleCopyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      setCopiedKey('');
    }
  };

  const handleDownloadText = (filename, text) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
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
    if (!agreedToPrice) {
      setErrorMsg('Please check the box agreeing to the final price and 30% upfront deposit.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          size: apiSizeKey,
          productId: selectedProduct.id,
          base: basePrice,
          options: optionsTotal,
          delivery: deliveryObj.price,
          qty,
          productName: activeProductLabel,
          selectedOptionIds,
          deliveryLabel: deliveryObj.label,
          paymentMethod,
          agreedToPrice,
          notes: notes.trim(),
          customer: {
            name: name.trim(),
            email: email.trim(),
            location,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg((data.errors && data.errors.join(' ')) || 'Could not start build.');
        setSubmitting(false);
        return;
      }

      const savedOrder = {
        orderNo: data.orderNo,
        customerName: name.trim(),
        email: email.trim(),
        location,
        productName: activeProductLabel,
        options: selectedOptionIds.map(
          (id) => BUILD_OPTIONS.find((o) => o.id === id)?.name || id
        ),
        delivery: deliveryObj.label,
        qty,
        paymentMethod: data.paymentMethod,
        setupTargetDate: data.setupTargetDate,
        quote: data.quote,
        materials: data.materials,
        cuts: data.cuts,
        dispatch: data.dispatch,
        notes: notes.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        status: `Build Started — 30% Paid (${data.paymentMethod})`,
        checklist: [
          {
            label: `Agreed on CAD total & paid 30% deposit via ${data.paymentMethod}`,
            done: true,
          },
          {
            label: 'Material list & cut sheet dispatched for hardware & shop build',
            done: true,
          },
          { label: '16" O.C. shop framing & cedar finish in Quispamsis', done: false },
          {
            label: `Site prep & gravel pad check (target ${data.setupTargetDate})`,
            done: false,
          },
          {
            label: 'Two-week delivery, setup & 70% balance settlement',
            done: false,
          },
        ],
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
      setErrorMsg('Network error submitting order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-band">
      <div className="container">
        <div className="page-header-block">
          <p className="kicker">Full-Service Quote &amp; Build Portal</p>
          <h1 className="page-title">Configure, Pay 30% &amp; Start Building</h1>
          <p className="page-lead">
            Pick every structure option and delivery zone, review your final CAD
            + 15% NB HST total, pay the 30% deposit with Card, Interac E-Transfer,
            or Cash, and trigger your material &amp; cut sheets for two-week site
            prep and setup.
          </p>
        </div>

        <div className="split-2">
          {/* Left Column: Configurator + Full Checkout */}
          <form onSubmit={handleSubmitOrder} noValidate>
            <div className="ledger-card" style={{ marginBottom: '24px' }}>
              <h2 style={{ margin: '0 0 18px', fontSize: '20px', fontWeight: 600 }}>
                1. Structure &amp; Footprint
              </h2>

              <div
                className={isLuxuryProduct ? 'form-grid-2' : undefined}
                style={{ marginBottom: '18px' }}
              >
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
                          style={{
                            width: '17px',
                            height: '17px',
                            marginTop: '3px',
                            accentColor: 'var(--cedar)',
                          }}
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

              <div className="form-grid-qty">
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
                3. Agree on Price, Pay 30% &amp; Start Building
              </h2>

              <div className="form-grid-2" style={{ marginBottom: '14px' }}>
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
                  <option value="Hampton">Hampton</option>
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

              <div style={{ marginBottom: '18px' }}>
                <p className="field-label" style={{ marginBottom: '8px' }}>
                  Select 30% Deposit Payment Method (All Forms Accepted)
                </p>
                <div className="payment-method-grid">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        data-active={selected ? 'true' : 'false'}
                        style={{
                          textAlign: 'left',
                          padding: '12px',
                          borderRadius: 'var(--radius-sm)',
                          border: selected
                            ? '1.5px solid var(--cedar)'
                            : '1px solid var(--border-strong)',
                          background: selected ? 'var(--bg-surface)' : '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <span
                          style={{
                            display: 'block',
                            fontWeight: 600,
                            fontSize: '13px',
                            color: 'var(--ink-primary)',
                            marginBottom: '2px',
                          }}
                        >
                          {pm.label}
                        </span>
                        <span style={{ display: 'block', fontSize: '11px', color: 'var(--ink-muted)' }}>
                          {pm.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '14px',
                  marginBottom: '18px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                <input
                  id="cfg-agree"
                  type="checkbox"
                  checked={agreedToPrice}
                  onChange={(e) => setAgreedToPrice(e.target.checked)}
                  style={{
                    width: '17px',
                    height: '17px',
                    marginTop: '2px',
                    accentColor: 'var(--cedar)',
                    flexShrink: 0,
                  }}
                />
                <span>
                  I agree to the total CAD price of{' '}
                  <strong className="font-mono">{formatCAD(quote.total, 2)}</strong>{' '}
                  (incl. 15% NB HST), authorize the 30% build deposit of{' '}
                  <strong className="font-mono">{formatCAD(quote.deposit, 2)}</strong>{' '}
                  to start construction, and confirm two-week site prep &amp; setup
                  targeting <strong className="font-mono">{targetSetupDate}</strong>.
                </span>
              </label>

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
                  ? 'Starting Build & Dispatching Sheets...'
                  : `Pay 30% Deposit (${formatCAD(quote.deposit, 2)}) & Start Building`}
              </button>

              {receipt && (
                <div
                  role="status"
                  style={{
                    marginTop: '20px',
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--cedar)',
                  }}
                >
                  <p className="kicker" style={{ marginBottom: '6px' }}>
                    Build Started · Order {receipt.orderNo} · Setup Target{' '}
                    {receipt.setupTargetDate}
                  </p>
                  <p style={{ margin: '0 0 6px', fontWeight: 600 }}>
                    {receipt.customerName} — {receipt.productName} (Qty {receipt.qty})
                  </p>
                  <p className="font-mono" style={{ margin: '0 0 8px', fontSize: '13px' }}>
                    Total: {formatCAD(receipt.quote.total, 2)} CAD · 30% Paid (
                    {receipt.paymentMethod}): {formatCAD(receipt.quote.deposit, 2)} CAD
                  </p>
                  <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
                    {receipt.emailStatus}
                  </p>

                  {receipt.dispatch && (
                    <div
                      style={{
                        background: '#ffffff',
                        border: '1px solid var(--border-hairline)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '14px',
                        marginBottom: '14px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '8px',
                          marginBottom: '10px',
                        }}
                      >
                        <div className="segmented-group">
                          <button
                            type="button"
                            className="seg-btn"
                            data-active={dispatchTab === 'hardware' ? 'true' : 'false'}
                            onClick={() => setDispatchTab('hardware')}
                          >
                            Hardware Store List
                          </button>
                          <button
                            type="button"
                            className="seg-btn"
                            data-active={dispatchTab === 'builder' ? 'true' : 'false'}
                            onClick={() => setDispatchTab('builder')}
                          >
                            Builder Cut List
                          </button>
                          <button
                            type="button"
                            className="seg-btn"
                            data-active={dispatchTab === 'email' ? 'true' : 'false'}
                            onClick={() => setDispatchTab('email')}
                          >
                            Owner Email Summary
                          </button>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ minHeight: '34px', padding: '0 12px', fontSize: '12px' }}
                            onClick={() =>
                              handleCopyText(
                                dispatchTab,
                                dispatchTab === 'hardware'
                                  ? receipt.dispatch.hardwareStoreText
                                  : dispatchTab === 'builder'
                                  ? receipt.dispatch.builderCutSheetText
                                  : receipt.dispatch.ownerEmailBody
                              )
                            }
                          >
                            {copiedKey === dispatchTab
                              ? 'Copied!'
                              : dispatchTab === 'hardware'
                              ? 'Copy Hardware List'
                              : dispatchTab === 'builder'
                              ? 'Copy Cut List'
                              : 'Copy Email'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-dark"
                            style={{ minHeight: '34px', padding: '0 12px', fontSize: '12px' }}
                            onClick={() =>
                              handleDownloadText(
                                `${receipt.orderNo}-${dispatchTab}-list.txt`,
                                dispatchTab === 'hardware'
                                  ? receipt.dispatch.hardwareStoreText
                                  : dispatchTab === 'builder'
                                  ? receipt.dispatch.builderCutSheetText
                                  : receipt.dispatch.ownerEmailBody
                              )
                            }
                          >
                            Download .txt
                          </button>
                        </div>
                      </div>

                      <pre
                        className="font-mono"
                        style={{
                          margin: 0,
                          whiteSpace: 'pre-wrap',
                          fontSize: '12px',
                          lineHeight: 1.55,
                          color: 'var(--ink-secondary)',
                          maxHeight: '220px',
                          overflowY: 'auto',
                        }}
                      >
                        {dispatchTab === 'hardware'
                          ? receipt.dispatch.hardwareStoreText
                          : dispatchTab === 'builder'
                          ? receipt.dispatch.builderCutSheetText
                          : receipt.dispatch.ownerEmailBody}
                      </pre>
                    </div>
                  )}

                  <a
                    href={`/portal?order=${encodeURIComponent(receipt.orderNo)}`}
                    className="btn btn-dark"
                    style={{ minHeight: '38px', fontSize: '13px' }}
                  >
                    Track Build &amp; Lists in Portal ({receipt.orderNo}) →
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
                {activeProductLabel}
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
              <div className="ledger-row" style={{ color: 'var(--cedar-light)', fontWeight: 600 }}>
                <span>30% Deposit Due Now</span>
                <span className="font-mono">{formatCAD(quote.deposit, 2)}</span>
              </div>
              <div className="ledger-row">
                <span>Balance Due on Setup</span>
                <span className="font-mono">{formatCAD(quote.balance, 2)}</span>
              </div>
              <div className="ledger-row" style={{ borderBottom: 'none' }}>
                <span>Site Prep &amp; Setup (+14 Days)</span>
                <span className="font-mono">{targetSetupDate}</span>
              </div>
              <p style={{ margin: '12px 0 0', fontSize: '12px', color: 'var(--ink-on-dark-muted)' }}>
                All major payment methods accepted (Card, Interac E-Transfer, Cash).
                Paying 30% emails material &amp; cut sheets to placed.sj@outlook.com.
              </p>
            </div>

            <div className="ledger-card">
              <p className="kicker-muted" style={{ marginBottom: '4px' }}>
                Auto-Generated Dispatch Sheets
              </p>
              <h3 style={{ margin: '0 0 12px', fontSize: '17px', fontWeight: 600 }}>
                Hardware Store Material List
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
                Builder Cut List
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
