'use client';
export const dynamic = 'force-dynamic';

import React, { useEffect, useMemo, useState } from 'react';
import ShedViewport3D from '../../components/ShedViewport3D';
import {
  PRODUCTS,
  SIZES,
  DELIVERY_ZONES,
  formatCAD,
} from '../../lib/catalog';
import { PAYMENT_METHODS } from '../../lib/pricing';
import {
  ROOF_STYLES,
  ROOF_PITCHES,
  ROOF_MATERIALS,
  FOUNDATIONS,
  DOOR_CHOICES,
  SIDING_SWATCHES,
  ROOF_SWATCHES,
  TRIM_SWATCHES,
  EXTRA_3D_ADDONS,
  SIZE_DIMENSIONS,
  getShedDimensions,
  computePeakHeightFt,
  getConfiguratorDefaults,
  calcConfiguratorTotals,
  encodeDesignCode,
  decodeDesignCode,
} from '../../lib/configurator-data';

export default function BuildShedConfigurator() {
  const [config, setConfig] = useState(() => getConfiguratorDefaults('luxury-shed', '10x12'));
  const [activeTab, setActiveTab] = useState(1); // 1 to 6 steps

  // 3D Stage visual toggles
  const [isNight, setIsNight] = useState(false);
  const [isWinter, setIsWinter] = useState(false);
  const [showDims, setShowDims] = useState(true);
  const [isInside, setIsInside] = useState(false);

  // Saved designs + toast + print modal
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [designNameInput, setDesignNameInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [printOpen, setPrintOpen] = useState(false);

  // Build request modal
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerLocation, setCustomerLocation] = useState('Quispamsis, NB');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('etransfer');
  const [agreedToPrice, setAgreedToPrice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsgs, setErrorMsgs] = useState([]);
  const [receipt, setReceipt] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2800);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem('placed_designs_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedDesigns(parsed);
      }
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const code = sp.get('code');
      const modelParam = sp.get('model');
      const sizeParam = sp.get('size');
      if (code) {
        const decoded = decodeDesignCode(code);
        if (decoded) {
          setConfig(decoded);
          return;
        }
      }
      if (modelParam || sizeParam) {
        setConfig(getConfiguratorDefaults(modelParam || 'luxury-shed', sizeParam || '10x12'));
      }
    }
  }, []);

  const totals = useMemo(() => calcConfiguratorTotals(config), [config]);
  const dims = useMemo(
    () => getShedDimensions(config.productId, config.sizeId),
    [config.productId, config.sizeId]
  );
  const peakFt = useMemo(
    () => computePeakHeightFt(dims, config.roofStyle, config.pitch),
    [dims, config.roofStyle, config.pitch]
  );
  const designCode = useMemo(() => encodeDesignCode(config), [config]);

  const activeProduct = totals.product;
  const isSmallBox = activeProduct.category === 'Enclosures & Boxes';

  const roofObj = ROOF_STYLES.find((r) => r.id === config.roofStyle) || ROOF_STYLES[0];
  const roofMatObj = ROOF_MATERIALS.find((m) => m.id === config.roofMat) || ROOF_MATERIALS[0];
  const doorObj = DOOR_CHOICES.find((d) => d.id === config.doorChoice) || DOOR_CHOICES[0];
  const foundObj = FOUNDATIONS.find((f) => f.id === config.foundation) || FOUNDATIONS[0];
  const sidingObj = SIDING_SWATCHES.find((c) => c.id === config.sidingColor) || SIDING_SWATCHES[0];
  const roofColorObj = ROOF_SWATCHES.find((c) => c.id === config.roofColor) || ROOF_SWATCHES[0];
  const trimObj = TRIM_SWATCHES.find((c) => c.id === config.trimColor) || TRIM_SWATCHES[0];

  const persistSaved = (list) => {
    setSavedDesigns(list);
    try {
      localStorage.setItem('placed_designs_v1', JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const handleSaveBuild = () => {
    const label =
      designNameInput.trim() ||
      `${totals.productLabel} · ${sidingObj.name}`;
    const entry = {
      id: `des-${Date.now()}`,
      name: label,
      code: designCode,
      total: totals.quote.total,
      summary: `${dims.width}' W × ${dims.depth}' D · ${roofObj.name}`,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    persistSaved([entry, ...savedDesigns]);
    setDesignNameInput('');
    showToast(`Saved "${label}" to My Projects`);
  };

  const handleLoadBuild = (entry) => {
    const decoded = decodeDesignCode(entry.code);
    if (decoded) {
      setConfig(decoded);
      setShowSavedModal(false);
      showToast(`Loaded "${entry.name}"`);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setErrorMsgs([]);

    const clientErrors = [];
    if (!customerName.trim()) clientErrors.push('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      clientErrors.push('Please enter a valid email address.');
    }
    if (!agreedToPrice) {
      clientErrors.push(
        'Please confirm agreement to the total price and deposit terms.'
      );
    }
    if (clientErrors.length) {
      setErrorMsgs(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const combinedNotes = [
        `Model: ${totals.productLabel}`,
        `Roof: ${roofObj.name} (${config.pitch}:12, ${roofMatObj.name})`,
        `Entry: ${doorObj.name}`,
        `Windows: ${config.windows} (${config.winPlace})`,
        `Palette: Siding(${sidingObj.name}) / Roof(${roofColorObj.name}) / Trim(${trimObj.name})`,
        `Foundation: ${foundObj.name}`,
        `Add-ons: ${(config.addons || []).join(', ') || 'None'}`,
        `Design Code: ${designCode}`,
        notes.trim(),
      ]
        .filter(Boolean)
        .join(' · ');

      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          size: totals.apiSizeKey,
          productId: config.productId,
          base: totals.base,
          options: totals.optionsTotal,
          delivery: totals.deliveryPrice,
          qty: totals.qty,
          productName: totals.productLabel,
          selectedOptionIds: totals.apiOptionIds,
          deliveryLabel: totals.deliveryLabel,
          paymentMethod,
          agreedToPrice,
          notes: combinedNotes,
          customer: {
            name: customerName.trim(),
            email: customerEmail.trim(),
            location: customerLocation.trim() || 'Quispamsis, NB',
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsgs(
          Array.isArray(data.errors) && data.errors.length
            ? data.errors
            : ['Could not send the build request. Please verify details and try again.']
        );
        return;
      }

      const orderRecord = {
        orderNo: data.orderNo,
        customerName: customerName.trim(),
        email: customerEmail.trim(),
        location: customerLocation.trim() || 'Quispamsis, NB',
        productName: totals.productLabel,
        sizeId: totals.apiSizeKey,
        selectedOptionIds: totals.apiOptionIds,
        options: totals.breakdown.slice(1).map((b) => b.label),
        delivery: totals.deliveryLabel,
        qty: totals.qty,
        paymentMethod: data.paymentMethod,
        quote: data.quote,
        materials: data.materials,
        cuts: data.cuts,
        dispatch: data.dispatch,
        notes: combinedNotes,
        createdAt: new Date().toISOString().slice(0, 10),
        setupTargetDate: data.setupTargetDate,
        status: 'Build Request Received — Deposit Pending',
      };

      try {
        const existing = JSON.parse(
          localStorage.getItem('placed_orders_v1') || '[]'
        );
        const nextOrders = [
          orderRecord,
          ...(Array.isArray(existing) ? existing : []),
        ].slice(0, 25);
        localStorage.setItem('placed_orders_v1', JSON.stringify(nextOrders));
      } catch {
        // ignore
      }

      setReceipt(orderRecord);
      showToast(`Order ${data.orderNo} successfully locked!`);
    } catch {
      setErrorMsgs(['Network error locking build order. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  };

  const upgradesCost = totals.optionsTotal;

  return (
    <div className="bs-app" data-testid="buildshed-app">
      {/* Configurator Step Tabs Bar */}
      <div className="bs-step-shell" style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '10px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div className="bs-step-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="bs-step-label" style={{ fontSize: '13px', fontWeight: 700, color: '#1a202c', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Full Build Studio:
          </span>
          <div className="cfg-steps-nav bs-step-nav" style={{ background: '#f8fafc', padding: '2px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '4px' }}>
            {[
              { id: 1, label: '1. Model & Size' },
              { id: 2, label: '2. Roof & Pitch' },
              { id: 3, label: '3. Doors & Windows' },
              { id: 4, label: '4. Colors & Finish' },
              { id: 5, label: '5. Foundation & Add-ons' },
              { id: 6, label: '6. Review & Request' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                className={`cfg-step-tab${activeTab === st.id ? ' active' : ''}`}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeTab === st.id ? '#12241d' : 'transparent',
                  color: activeTab === st.id ? '#ffffff' : '#4a5568',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => setActiveTab(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="bs-btn-export"
            onClick={() => setShowSavedModal(true)}
          >
            📂 Saved ({savedDesigns.length})
          </button>
          <button
            type="button"
            className="bs-btn-export"
            onClick={() => setPrintOpen(true)}
          >
            🖨️ Spec Sheet
          </button>
        </div>
      </div>

      {/* Main Split: Left Sidebar Options + Right Interactive 3D Canvas */}
      <div className="bs-main-split">
        <aside className="bs-sidebar" aria-label="Full structure options">
          <div className="bs-sidebar-head">
            <h2 className="bs-sidebar-title">
              {activeTab === 1 && '1. Model & Footprint'}
              {activeTab === 2 && '2. Roof Style & Pitch'}
              {activeTab === 3 && '3. Doors & Window Glazing'}
              {activeTab === 4 && '4. Siding, Roof & Trim Colors'}
              {activeTab === 5 && '5. Foundation & Custom Add-ons'}
              {activeTab === 6 && '6. Review & Quote Summary'}
            </h2>
            <button
              type="button"
              className="bs-sidebar-icon"
              title="Reset configuration defaults"
              onClick={() => setConfig(getConfiguratorDefaults('luxury-shed', '10x12'))}
            >
              ⚙
            </button>
          </div>
          <p className="bs-sidebar-sub">
            {totals.productLabel} · {dims.width}&apos; W × {dims.depth}&apos; D · Peak {peakFt}&apos; H
          </p>

          {/* TAB 1: MODEL & SIZE */}
          {activeTab === 1 && (
            <div>
              <div className="bs-control-group">
                <label className="bs-control-label">Select Model Category</label>
                <div className="bs-swatch-list">
                  {PRODUCTS.map((p) => {
                    const sel = config.productId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => {
                          setConfig((prev) => ({
                            ...prev,
                            productId: p.id,
                            sizeId: p.defaultSize,
                            windows: p.category === 'Enclosures & Boxes' ? 0 : 2,
                            roofStyle: p.category === 'Enclosures & Boxes' ? 'leanto' : 'gable',
                          }));
                        }}
                      >
                        <span className="bs-swatch-box" style={{ background: sel ? '#386641' : '#cbd5e1' }} />
                        <span className="bs-swatch-name">{p.name}</span>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                          {p.priceRange || formatCAD(p.base)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {!isSmallBox && (
                <div className="bs-control-group">
                  <label className="bs-control-label" htmlFor="bs-size-select">
                    Footprint &amp; Dimensions
                  </label>
                  <div className="bs-select-wrap" style={{ marginBottom: '10px' }}>
                    <select
                      id="bs-size-select"
                      className="bs-select"
                      value={config.sizeId}
                      onChange={(e) => setConfig((prev) => ({ ...prev, sizeId: e.target.value }))}
                    >
                      {SIZES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} — {formatCAD(s.base)} CAD
                        </option>
                      ))}
                    </select>
                  </div>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
                    Shop-built in Quispamsis with 16-inch O.C. studs, 42 PSF snow loads, and 14-day delivery.
                  </p>
                </div>
              )}

              <div className="bs-control-group">
                <label className="bs-control-label">Delivery Zone (Southern NB)</label>
                <div className="bs-select-wrap">
                  <select
                    className="bs-select"
                    value={config.deliveryId}
                    onChange={(e) => setConfig((prev) => ({ ...prev, deliveryId: e.target.value }))}
                  >
                    {DELIVERY_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} — {formatCAD(z.price)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="bs-btn-buy"
                  style={{ width: '100%', padding: '12px' }}
                  onClick={() => setActiveTab(2)}
                >
                  Next: Roof &amp; Pitch →
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: ROOF & PITCH */}
          {activeTab === 2 && (
            <div>
              <div className="bs-control-group">
                <label className="bs-control-label">Roof Architecture Style</label>
                <div className="bs-swatch-list">
                  {ROOF_STYLES.map((r) => {
                    const sel = config.roofStyle === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, roofStyle: r.id }))}
                      >
                        <span className="bs-swatch-icon">🏠</span>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontSize: '13.5px', fontWeight: 600 }}>{r.name}</span>
                          <span style={{ fontSize: '11.5px', color: '#64748b' }}>{r.note}</span>
                        </div>
                        <span className="bs-price-pill">
                          {r.price > 0 ? `+${formatCAD(r.price)}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label">Roof Pitch (Slope)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {ROOF_PITCHES.map((pt) => {
                    const sel = config.pitch === pt.id;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: sel ? '2px solid #386641' : '1px solid #cbd5e1',
                          background: sel ? '#f0fdf4' : '#f8fafc',
                          color: '#1e293b',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        onClick={() => setConfig((prev) => ({ ...prev, pitch: pt.id }))}
                      >
                        {pt.label}
                      </button>
                    );
                  })}
                </div>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
                  {config.pitch === 3 ? 'Low profile architectural pitch' : config.pitch === 4 ? 'Standard robust Bay of Fundy snow pitch' : 'Steep alpine snow shedding pitch'}
                </p>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label">Roofing Material &amp; Shingles</label>
                <div className="bs-swatch-list">
                  {ROOF_MATERIALS.map((m) => {
                    const sel = config.roofMat === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, roofMat: m.id }))}
                      >
                        <span className="bs-swatch-box" style={{ background: m.isShingle ? '#3a444c' : '#151618' }} />
                        <div style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontSize: '13px', fontWeight: 600 }}>{m.name}</span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{m.note}</span>
                        </div>
                        <span className="bs-price-pill">
                          {m.price > 0 ? `+${formatCAD(m.price)}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="bs-btn-savebuild"
                  style={{ flex: 1 }}
                  onClick={() => setActiveTab(1)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bs-btn-buy"
                  style={{ flex: 2 }}
                  onClick={() => setActiveTab(3)}
                >
                  Next: Doors &amp; Windows →
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: DOORS & WINDOWS */}
          {activeTab === 3 && (
            <div>
              <div className="bs-control-group">
                <label className="bs-control-label">Entry Door Configuration</label>
                <div className="bs-swatch-list">
                  {DOOR_CHOICES.map((d) => {
                    const sel = config.doorChoice === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, doorChoice: d.id }))}
                      >
                        <span className="bs-swatch-icon">🚪</span>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontSize: '13.5px', fontWeight: 600 }}>{d.name}</span>
                          <span style={{ fontSize: '11.5px', color: '#64748b' }}>{d.note}</span>
                        </div>
                        <span className="bs-price-pill">
                          {d.price > 0 ? `+${formatCAD(d.price)}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label">Window Glazing Count</label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {[0, 1, 2, 3].map((cnt) => {
                    const sel = config.windows === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: sel ? '2px solid #386641' : '1px solid #cbd5e1',
                          background: sel ? '#f0fdf4' : '#f8fafc',
                          color: '#1e293b',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        onClick={() => setConfig((prev) => ({ ...prev, windows: cnt }))}
                      >
                        {cnt === 0 ? 'None' : `${cnt}× Windows`}
                      </button>
                    );
                  })}
                </div>
                {config.windows > 0 && (
                  <div>
                    <label className="bs-control-label" style={{ fontSize: '12px', marginTop: '10px' }}>
                      Placement Wall
                    </label>
                    <select
                      className="bs-select"
                      value={config.winPlace}
                      onChange={(e) => setConfig((prev) => ({ ...prev, winPlace: e.target.value }))}
                    >
                      <option value="Side">Side Walls</option>
                      <option value="Front">Front Facade</option>
                      <option value="Back">Back Wall</option>
                      <option value="Both sides">Wrap-around Both Sides</option>
                    </select>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="bs-btn-savebuild"
                  style={{ flex: 1 }}
                  onClick={() => setActiveTab(2)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bs-btn-buy"
                  style={{ flex: 2 }}
                  onClick={() => setActiveTab(4)}
                >
                  Next: Colors &amp; Finish →
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: COLORS & FINISH */}
          {activeTab === 4 && (
            <div>
              <div className="bs-control-group">
                <label className="bs-control-label">Siding Color &amp; Stain Palette</label>
                <div className="bs-swatch-list">
                  {SIDING_SWATCHES.map((sw) => {
                    const sel = config.sidingColor === sw.id;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, sidingColor: sw.id }))}
                      >
                        <span className="bs-swatch-box" style={{ background: sw.css }} />
                        <span className="bs-swatch-name">{sw.name}</span>
                        {sw.upcharge > 0 && (
                          <span className="bs-price-pill">+{formatCAD(sw.upcharge)}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label">Roof Metal Color</label>
                <div className="bs-swatch-list">
                  {ROOF_SWATCHES.map((sw) => {
                    const sel = config.roofColor === sw.id;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, roofColor: sw.id }))}
                      >
                        <span className="bs-swatch-box" style={{ background: sw.css }} />
                        <span className="bs-swatch-name">{sw.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label">Trim &amp; Corner Accent Color</label>
                <div className="bs-swatch-list">
                  {TRIM_SWATCHES.map((sw) => {
                    const sel = config.trimColor === sw.id;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, trimColor: sw.id }))}
                      >
                        <span className="bs-swatch-box" style={{ background: sw.css }} />
                        <span className="bs-swatch-name">{sw.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="bs-btn-savebuild"
                  style={{ flex: 1 }}
                  onClick={() => setActiveTab(3)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bs-btn-buy"
                  style={{ flex: 2 }}
                  onClick={() => setActiveTab(5)}
                >
                  Next: Foundation &amp; Add-ons →
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: FOUNDATION & ADD-ONS */}
          {activeTab === 5 && (
            <div>
              <div className="bs-control-group">
                <label className="bs-control-label">Foundation Option</label>
                <div className="bs-swatch-list">
                  {FOUNDATIONS.map((f) => {
                    const sel = config.foundation === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={`bs-swatch-row${sel ? ' selected' : ''}`}
                        onClick={() => setConfig((prev) => ({ ...prev, foundation: f.id }))}
                      >
                        <span className="bs-swatch-icon">🏗️</span>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontSize: '13px', fontWeight: 600 }}>{f.name}</span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{f.note}</span>
                        </div>
                        <span className="bs-price-pill">
                          {f.price > 0 ? `+${formatCAD(f.price)}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label">Interior &amp; Exterior Add-ons</label>
                <div className="bs-swatch-list">
                  {EXTRA_3D_ADDONS.map((addon) => {
                    const active = (config.addons || []).includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        className={`bs-swatch-row${active ? ' selected' : ''}`}
                        onClick={() => {
                          setConfig((prev) => {
                            const cur = prev.addons || [];
                            const next = cur.includes(addon.id)
                              ? cur.filter((i) => i !== addon.id)
                              : [...cur, addon.id];
                            return { ...prev, addons: next };
                          });
                        }}
                      >
                        <span className="bs-swatch-box" style={{ background: active ? '#386641' : '#e2e8f0', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '12px' }}>
                          {active ? '✓' : ''}
                        </span>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                          <span style={{ display: 'block', fontSize: '13px', fontWeight: 600 }}>{addon.name}</span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{addon.note}</span>
                        </div>
                        <span className="bs-price-pill">+{formatCAD(addon.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="bs-btn-savebuild"
                  style={{ flex: 1 }}
                  onClick={() => setActiveTab(4)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bs-btn-buy"
                  style={{ flex: 2 }}
                  onClick={() => setActiveTab(6)}
                >
                  Next: Review &amp; Request →
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: REVIEW & SUMMARY */}
          {activeTab === 6 && (
            <div>
              <div className="bs-control-group">
                <label className="bs-control-label">Your Custom Build Summary</label>
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px', fontSize: '13px', lineHeight: 1.6 }}>
                  <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px', color: '#1e293b' }}>
                    {totals.productLabel} ({dims.width}&apos; W × {dims.depth}&apos; D)
                  </div>
                  <div style={{ color: '#475569', marginBottom: '10px' }}>
                    Roof: {roofObj.name} ({config.pitch}:12, {roofMatObj.name}) · Door: {doorObj.name} · Windows: {config.windows}
                  </div>
                  <div style={{ color: '#475569', marginBottom: '10px' }}>
                    Palette: {sidingObj.name} siding / {roofColorObj.name} roof / {trimObj.name} trim
                  </div>
                  <div style={{ color: '#475569', marginBottom: '10px' }}>
                    Foundation: {foundObj.name}
                  </div>
                  {config.addons && config.addons.length > 0 && (
                    <div style={{ color: '#386641', fontWeight: 600 }}>
                      Add-ons: {config.addons.map((id) => EXTRA_3D_ADDONS.find((a) => a.id === id)?.name).filter(Boolean).join(', ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="bs-control-group">
                <label className="bs-control-label" htmlFor="bs-save-name">Save to My Projects</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    id="bs-save-name"
                    type="text"
                    className="bs-input"
                    placeholder="Name your build..."
                    value={designNameInput}
                    onChange={(e) => setDesignNameInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="bs-btn-savebuild"
                    onClick={handleSaveBuild}
                  >
                    Save Build
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="bs-btn-savebuild"
                  style={{ flex: 1 }}
                  onClick={() => setActiveTab(5)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bs-btn-buy"
                  style={{ flex: 2, background: '#bc6c25' }}
                  onClick={() => setCheckoutOpen(true)}
                >
                  Send Build Request &amp; Deposit Details →
                </button>
              </div>
            </div>
          )}

          <div className="bs-sidebar-footer-note">
            Shop-built in Quispamsis, NB · 14-day setup turnaround
          </div>
        </aside>

        {/* Right 3D Stage */}
        <div className="bs-stage-wrap">
          <ShedViewport3D
            config={config}
            isNight={isNight}
            isWinter={isWinter}
            showDims={showDims}
            isInside={isInside}
            onToggleNight={setIsNight}
            onToggleWinter={setIsWinter}
            onToggleDims={setShowDims}
            onToggleInside={setIsInside}
          />
        </div>
      </div>

      {/* Bottom Summary Bar */}
      <footer className="bs-summary-bar">
        <div className="bs-summary-bar-inner">
          <div className="bs-summary-title">Summary</div>
          <div className="bs-summary-metrics">
            <div className="bs-metric-box">
              <span className="bs-metric-lbl">Base:</span>
              <span className="bs-metric-val">{formatCAD(totals.base)}</span>
            </div>
            <span className="bs-metric-sep">+</span>
            <div className="bs-metric-box">
              <span className="bs-metric-lbl">Upgrades:</span>
              <span className="bs-metric-val" style={{ color: '#b07a45' }}>
                {formatCAD(upgradesCost)} 🏷️
              </span>
            </div>
            <span className="bs-metric-sep">+</span>
            <div className="bs-metric-box">
              <span className="bs-metric-lbl">HST (15%):</span>
              <span className="bs-metric-val">{formatCAD(totals.quote.hst, 0)}</span>
            </div>
            <span className="bs-metric-sep">=</span>
            <div className="bs-metric-box bs-metric-total">
              <span className="bs-metric-lbl">Total:</span>
              <span className="bs-metric-val" data-testid="bs-total-cad">
                {formatCAD(totals.quote.total, 0)}
              </span>
            </div>
          </div>

          <div className="bs-summary-right">
            <span className="bs-tax-note">30% deposit due today: <strong>{formatCAD(totals.quote.deposit, 0)} CAD</strong></span>
            <button
              type="button"
              className="bs-btn-cart"
              onClick={() => setCheckoutOpen(true)}
            >
              Request This Build
            </button>
            <button
              type="button"
              className="bs-btn-savebuild"
              onClick={handleSaveBuild}
            >
              Save Build
            </button>
          </div>
        </div>
      </footer>

      {/* Saved Builds Modal Drawer */}
      {showSavedModal && (
        <div className="bs-modal-overlay" role="dialog" aria-modal="true">
          <div className="bs-modal-card">
            <div className="bs-modal-head">
              <h3>My Saved Builds ({savedDesigns.length})</h3>
              <button
                type="button"
                className="bs-modal-close"
                onClick={() => setShowSavedModal(false)}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#6c757d', marginBottom: '16px' }}>
              Load any of your configured shed designs instantly.
            </p>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input
                type="text"
                className="bs-input"
                placeholder="Name your current build..."
                value={designNameInput}
                onChange={(e) => setDesignNameInput(e.target.value)}
              />
              <button
                type="button"
                className="bs-btn-buy"
                onClick={handleSaveBuild}
              >
                Save
              </button>
            </div>

            {savedDesigns.length === 0 ? (
              <p style={{ color: '#6c757d', fontSize: '13.5px', padding: '24px 0', textAlign: 'center' }}>
                No saved builds yet. Click &ldquo;Save Build&rdquo; in the bottom bar.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
                {savedDesigns.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      background: '#f8f9fa',
                      border: '1px solid #e9ecef',
                      borderRadius: '8px',
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '14px', display: 'block' }}>{entry.name}</strong>
                      <span style={{ fontSize: '12px', color: '#6c757d' }}>
                        {entry.summary} · {formatCAD(entry.total, 0)} CAD
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="bs-btn-buy"
                        style={{ padding: '6px 14px', fontSize: '12px' }}
                        onClick={() => handleLoadBuild(entry)}
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        className="bs-modal-close"
                        style={{ fontSize: '14px', padding: '4px 8px' }}
                        onClick={() =>
                          persistSaved(savedDesigns.filter((d) => d.id !== entry.id))
                        }
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Build Request Modal */}
      {checkoutOpen && (
        <div className="bs-modal-overlay" role="dialog" aria-modal="true">
          <div className="bs-modal-card" style={{ maxWidth: '640px' }}>
            <div className="bs-modal-head">
              <h3>Confirm Build Request &amp; 30% Deposit</h3>
              <button
                type="button"
                className="bs-modal-close"
                onClick={() => setCheckoutOpen(false)}
              >
                ✕
              </button>
            </div>

            {receipt ? (
              <div role="status" style={{ padding: '8px 0' }}>
                <div style={{ background: '#f4f9f4', border: '1px solid #c3e6cb', borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
                  <h4 style={{ margin: '0 0 6px', color: '#155724' }}>Build Request {receipt.orderNo} Received</h4>
                  <p style={{ margin: '0 0 10px', fontSize: '13.5px', color: '#155724' }}>
                    30% deposit amount ({formatCAD(receipt.quote.deposit, 2)} CAD) received as a request. The shop will confirm your payment method and target delivery &amp; setup date: <strong>{receipt.setupTargetDate}</strong>.
                  </p>
                  <a
                    href={`/portal?order=${encodeURIComponent(receipt.orderNo)}`}
                    className="bs-btn-buy"
                    style={{ display: 'inline-block', textDecoration: 'none', textAlign: 'center' }}
                  >
                    View in Order Portal →
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} noValidate>
                <div style={{ marginBottom: '12px' }}>
                  <label className="bs-control-label" htmlFor="bs-cname">Full Name *</label>
                  <input
                    id="bs-cname"
                    type="text"
                    className="bs-input"
                    placeholder="Jordan Davis"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label className="bs-control-label" htmlFor="bs-cemail">Email Address *</label>
                  <input
                    id="bs-cemail"
                    type="email"
                    className="bs-input"
                    placeholder="jordan@example.ca"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                  />
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label className="bs-control-label" htmlFor="bs-cloc">NB Town / Location</label>
                  <input
                    id="bs-cloc"
                    type="text"
                    className="bs-input"
                    value={customerLocation}
                    onChange={(e) => setCustomerLocation(e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label className="bs-control-label" htmlFor="bs-cnotes">Gate / Site Notes</label>
                  <textarea
                    id="bs-cnotes"
                    className="bs-input"
                    style={{ minHeight: '60px', resize: 'vertical' }}
                    placeholder="Side gate width or placement preference..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label className="bs-control-label">Payment Method</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {PAYMENT_METHODS.map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        style={{
                          flex: 1,
                          background: paymentMethod === pm.id ? '#386641' : '#e9ecef',
                          color: paymentMethod === pm.id ? '#ffffff' : '#212529',
                          border: 'none',
                          fontSize: '12.5px',
                          padding: '10px',
                          borderRadius: '8px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        onClick={() => setPaymentMethod(pm.id)}
                      >
                        {pm.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', marginBottom: '16px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={agreedToPrice}
                    onChange={(e) => setAgreedToPrice(e.target.checked)}
                    style={{ marginTop: '3px' }}
                  />
                  <span>
                    I agree to the <strong>{formatCAD(totals.quote.total, 2)} CAD</strong> total and understand that the <strong>{formatCAD(totals.quote.deposit, 2)} CAD</strong> deposit will be confirmed with the shop by Interac E-Transfer or Cash.
                  </span>
                </label>

                {errorMsgs.length > 0 && (
                  <div style={{ padding: '10px', background: '#f8d7da', color: '#721c24', borderRadius: '6px', fontSize: '12.5px', marginBottom: '12px' }}>
                    {errorMsgs.map((m) => (
                      <div key={m}>{m}</div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="bs-btn-buy"
                  style={{ width: '100%', padding: '12px' }}
                >
                  {submitting ? 'Sending Request...' : `Submit Build Request — ${formatCAD(totals.quote.deposit, 2)} CAD Deposit`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Printable Spec Sheet Modal */}
      {printOpen && (
        <div className="bs-modal-overlay" role="dialog" aria-modal="true">
          <div className="bs-modal-card" style={{ maxWidth: '720px' }}>
            <div className="bs-modal-head">
              <h3>Placed Outdoor · Specification &amp; Material Sheet</h3>
              <button
                type="button"
                className="bs-modal-close"
                onClick={() => setPrintOpen(false)}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: '13.5px', color: '#6c757d', marginBottom: '16px' }}>
              {totals.productLabel} · {dims.width}&apos; W × {dims.depth}&apos; D · 42 PSF snow-load engineered.
            </p>
            <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', fontFamily: 'monospace', fontSize: '12px', lineHeight: 1.6, marginBottom: '16px' }}>
              {totals.breakdown.map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #dee2e6' }}>
                  <span>{row.label}</span>
                  <span>{formatCAD(row.amount)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontWeight: 'bold' }}>
                <span>Total CAD (incl. 15% HST)</span>
                <span>{formatCAD(totals.quote.total, 2)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="bs-btn-buy"
                onClick={() => window.print()}
              >
                Print / Save PDF
              </button>
              <button
                type="button"
                className="bs-modal-close"
                style={{ padding: '8px 16px', border: '1px solid #ced4da', borderRadius: '6px' }}
                onClick={() => setPrintOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMsg && <div className="bs-toast">{toastMsg}</div>}
    </div>
  );
}
