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

const STEPS = [
  { id: 0, label: '1. Size' },
  { id: 1, label: '2. Roof' },
  { id: 2, label: '3. Doors & Windows' },
  { id: 3, label: '4. Colors' },
  { id: 4, label: '5. Add-ons' },
  { id: 5, label: '6. Review' },
];

function RoofThumb({ styleId }) {
  return (
    <svg
      width="56"
      height="34"
      viewBox="0 0 64 38"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="12" y="18" width="40" height="17" stroke="currentColor" strokeWidth="1.6" />
      {styleId === 'gable' && (
        <polygon points="8,18 32,4 56,18" stroke="currentColor" strokeWidth="1.8" fill="none" />
      )}
      {styleId === 'saltbox' && (
        <polygon points="8,18 22,4 56,18" stroke="currentColor" strokeWidth="1.8" fill="none" />
      )}
      {styleId === 'leanto' && (
        <polygon points="8,18 54,6 56,18" stroke="currentColor" strokeWidth="1.8" fill="none" />
      )}
      {styleId === 'gambrel' && (
        <polygon
          points="8,18 14,9 32,4 50,9 56,18"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
        />
      )}
      {styleId === 'hip' && (
        <path d="M8,18 L20,7 L44,7 L56,18 M20,7 L32,18 M44,7 L32,18" stroke="currentColor" strokeWidth="1.6" fill="none" />
      )}
    </svg>
  );
}

export default function ConfiguratorPage() {
  const [config, setConfig] = useState(() => getConfiguratorDefaults('luxury-shed', '10x12'));
  const [step, setStep] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);

  // 3D Stage visual toggles
  const [isNight, setIsNight] = useState(false);
  const [isWinter, setIsWinter] = useState(false);
  const [showDims, setShowDims] = useState(true);
  const [isInside, setIsInside] = useState(false);

  // Saved designs + toast + spec print modal
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [designNameInput, setDesignNameInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [printOpen, setPrintOpen] = useState(false);

  // Checkout state
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerLocation, setCustomerLocation] = useState('Quispamsis, NB');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [agreedToPrice, setAgreedToPrice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsgs, setErrorMsgs] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [dispatchTab, setDispatchTab] = useState('hardware');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  // Read URL query params (?code= or ?model=&size=) and load saved designs on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('placed_designs_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedDesigns(parsed);
      }
    } catch {
      // ignore invalid storage
    }

    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const code = sp.get('code');
      if (code) {
        const decoded = decodeDesignCode(code);
        if (decoded) {
          setConfig(decoded);
          return;
        }
      }
      const model = sp.get('model');
      const size = sp.get('size');
      if (model || size) {
        setConfig(getConfiguratorDefaults(model || 'luxury-shed', size || ''));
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
  const isFullStation = config.productId === 'full-station';

  const roofObj = ROOF_STYLES.find((r) => r.id === config.roofStyle) || ROOF_STYLES[0];
  const roofMatObj = ROOF_MATERIALS.find((m) => m.id === config.roofMat) || ROOF_MATERIALS[0];
  const doorObj = DOOR_CHOICES.find((d) => d.id === config.doorChoice) || DOOR_CHOICES[0];
  const foundObj = FOUNDATIONS.find((f) => f.id === config.foundation) || FOUNDATIONS[0];
  const sidingObj = SIDING_SWATCHES.find((c) => c.id === config.sidingColor) || SIDING_SWATCHES[0];
  const roofColorObj = ROOF_SWATCHES.find((c) => c.id === config.roofColor) || ROOF_SWATCHES[0];
  const trimObj = TRIM_SWATCHES.find((c) => c.id === config.trimColor) || TRIM_SWATCHES[0];

  const goToStep = (nextStep) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, nextStep));
    setStep(clamped);
    setShowSavedDrawer(false);
    setMaxVisited((prev) => Math.max(prev, clamped));
  };

  const handleSelectModel = (modelId) => {
    const defaults = getConfiguratorDefaults(modelId, '');
    setConfig((prev) => ({
      ...defaults,
      deliveryId: prev.deliveryId,
      qty: prev.qty,
      sidingColor: prev.sidingColor,
      roofColor: prev.roofColor,
      trimColor: prev.trimColor,
    }));
  };

  const handleSelectSize = (sizeId) => {
    setConfig((prev) => ({ ...prev, sizeId }));
  };

  const handleFoundationChange = (foundId) => {
    setConfig((prev) => ({ ...prev, foundation: foundId }));
  };

  const toggleAddon = (addonId) => {
    setConfig((prev) => {
      const exists = prev.addons.includes(addonId);
      const nextAddons = exists
        ? prev.addons.filter((id) => id !== addonId)
        : [...prev.addons, addonId];
      return { ...prev, addons: nextAddons };
    });
  };

  const persistSaved = (list) => {
    setSavedDesigns(list);
    try {
      localStorage.setItem('placed_designs_v1', JSON.stringify(list));
    } catch {
      // ignore storage quota
    }
  };

  const handleSaveDesign = () => {
    const label =
      designNameInput.trim() ||
      `${totals.productLabel} · ${sidingObj.name.split(' ')[0]}`;
    const entry = {
      id: `des-${Date.now()}`,
      name: label,
      code: designCode,
      total: totals.quote.total,
      summary: `${dims.width}×${dims.depth} ft · ${roofObj.name} ${config.pitch}:12`,
      starred: false,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    persistSaved([entry, ...savedDesigns]);
    setDesignNameInput('');
    showToast(`Saved "${label}"`);
  };

  const handleLoadDesign = (entry) => {
    const decoded = decodeDesignCode(entry.code);
    if (decoded) {
      setConfig(decoded);
      setShowSavedDrawer(false);
      showToast(`Loaded "${entry.name}"`);
    }
  };

  const handleToggleStar = (id) => {
    persistSaved(
      savedDesigns.map((d) => (d.id === id ? { ...d, starred: !d.starred } : d))
    );
  };

  const handleDeleteDesign = (id) => {
    persistSaved(savedDesigns.filter((d) => d.id !== id));
  };

  const handleCopyText = async (text, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      showToast('Copy failed — select and copy text manually');
    }
  };

  const handleDownloadTxt = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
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
        'Please confirm the total CAD price and 30% upfront deposit terms.'
      );
    }
    if (clientErrors.length) {
      setErrorMsgs(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const combinedNotes = [
        `Roof: ${roofObj.name} (${config.pitch}:12, ${roofMatObj.name})`,
        `Entry: ${doorObj.name}`,
        `Windows: ${config.windows} (${config.winPlace})`,
        `Palette: ${sidingObj.name} siding / ${roofColorObj.name} roof / ${trimObj.name} trim`,
        `Foundation: ${foundObj.name}`,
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
            : ['Could not lock build order. Please check your details and try again.']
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
        status: 'Build Active — 30% Deposit Paid & Hardware Dispatched',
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
        // ignore storage quota errors
      }

      setReceipt({
        ...orderRecord,
        emailStatus: data.email?.status || '',
      });
      showToast(`Build ${data.orderNo} confirmed!`);
    } catch {
      setErrorMsgs(['Network error submitting build order. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  };

  const visibleAddons = EXTRA_3D_ADDONS.filter(
    (item) => !item.fullStationOnly || isFullStation
  );

  return (
    <div
      className="cfg-workspace"
      data-testid="configurator-workspace"
      data-step={step}
      data-model={config.productId}
      data-size={config.sizeId}
    >
      {/* Top Configurator Toolbar */}
      <header className="cfg-toolbar" aria-label="3D configurator navigation">
        <div className="cfg-toolbar-title">
          <div className="cfg-toolbar-mark" aria-hidden="true">
            P
          </div>
          <div>
            <div className="cfg-toolbar-name">PLACED 3D CAD STUDIO</div>
            <div className="cfg-toolbar-sub">
              Quispamsis Shop-Built · 42 PSF Snow Load
            </div>
          </div>
        </div>

        <nav className="cfg-steps-nav" aria-label="Configurator steps">
          {STEPS.map((s) => {
            const isActive = !showSavedDrawer && step === s.id;
            const isDone = maxVisited > s.id || (step > s.id && !showSavedDrawer);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToStep(s.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`cfg-step-tab${isActive ? ' active' : ''}${
                  isDone ? ' done' : ''
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </nav>

        <div className="cfg-toolbar-actions">
          <button
            type="button"
            onClick={() => setShowSavedDrawer((prev) => !prev)}
            aria-expanded={showSavedDrawer}
            className="cfg-btn-outline"
          >
            Saved ({savedDesigns.length})
          </button>
          <button
            type="button"
            onClick={handleSaveDesign}
            className="cfg-btn-cedar"
          >
            Save Design
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Left Controls + Right Interactive 3D Canvas */}
      <div className="cfg-split">
        <aside className="cfg-panel" aria-label="Structure specifications">
          <div className="cfg-pane-body">
            {showSavedDrawer ? (
              <div>
                <p className="cfg-kicker">Local Design Vault</p>
                <h1 className="cfg-pane-title">Saved Builds ({savedDesigns.length})</h1>
                <p className="cfg-pane-sub">
                  Name your current configuration, compare builds, or share a design code.
                </p>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                  <input
                    type="text"
                    className="input-control"
                    aria-label="Design name"
                    placeholder="e.g. Lakehouse 12x16 Cedar"
                    value={designNameInput}
                    onChange={(e) => setDesignNameInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="cfg-btn-cedar"
                    onClick={handleSaveDesign}
                  >
                    Save
                  </button>
                </div>

                {savedDesigns.length === 0 ? (
                  <div className="cfg-summary-box">
                    <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                      No saved builds yet. Configure a shed or enclosure and click Save Design.
                    </p>
                  </div>
                ) : (
                  savedDesigns.map((entry) => (
                    <div key={entry.id} className="cfg-saved-item">
                      <div className="cfg-opt-row" style={{ marginBottom: '4px' }}>
                        <strong style={{ fontSize: '14px' }}>{entry.name}</strong>
                        <span className="cfg-opt-price">
                          {formatCAD(entry.total, 0)} CAD
                        </span>
                      </div>
                      <div className="cfg-opt-note" style={{ marginBottom: '10px' }}>
                        {entry.summary} · Saved {entry.savedAt}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="cfg-btn-cedar"
                          style={{ minHeight: '32px', padding: '4px 10px', fontSize: '12px' }}
                          onClick={() => handleLoadDesign(entry)}
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          className="cfg-btn-outline"
                          style={{ minHeight: '32px', padding: '4px 10px', fontSize: '12px' }}
                          aria-label={`Favorite ${entry.name}`}
                          onClick={() => handleToggleStar(entry.id)}
                        >
                          {entry.starred ? '★ Starred' : '☆ Star'}
                        </button>
                        <button
                          type="button"
                          className="cfg-btn-outline"
                          style={{ minHeight: '32px', padding: '4px 10px', fontSize: '12px' }}
                          onClick={() =>
                            handleCopyText(
                              `${typeof window !== 'undefined' ? window.location.origin : ''}/configurator?code=${encodeURIComponent(entry.code)}`,
                              `Share URL copied for "${entry.name}"`
                            )
                          }
                        >
                          Share Link
                        </button>
                        <button
                          type="button"
                          className="cfg-btn-outline"
                          style={{ minHeight: '32px', padding: '4px 10px', fontSize: '12px' }}
                          aria-label={`Delete ${entry.name}`}
                          onClick={() => handleDeleteDesign(entry.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}

                <div className="cfg-pane-nav">
                  <button
                    type="button"
                    className="cfg-btn-next"
                    onClick={() => setShowSavedDrawer(false)}
                  >
                    Back to Builder
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* STEP 0: MODEL, SIZE & FOUNDATION */}
                {step === 0 && (
                  <div>
                    <p className="cfg-kicker">Step 1 of 6</p>
                    <h1 className="cfg-pane-title">Select Structure &amp; Size</h1>
                    <p className="cfg-pane-sub">
                      Shop-built in Quispamsis with 16&quot; O.C. SPF framing and 42 PSF Fundy snow load engineering.
                    </p>

                    <span className="cfg-group-label">Structure Model</span>
                    <div className="cfg-opt-grid">
                      {PRODUCTS.map((p) => {
                        const selected = config.productId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleSelectModel(p.id)}
                            aria-pressed={selected}
                            className={`cfg-opt-card${selected ? ' selected' : ''}`}
                          >
                            <div className="cfg-opt-row">
                              <span className="cfg-opt-name">{p.name}</span>
                            </div>
                            <span className="cfg-opt-price">
                              From {formatCAD(p.base)}
                            </span>
                            <span className="cfg-opt-note">{p.subtitle}</span>
                          </button>
                        );
                      })}
                    </div>

                    <span className="cfg-group-label">Footprint &amp; Wall Height</span>
                    {isSmallBox ? (
                      <div className="cfg-summary-box">
                        <div className="cfg-opt-row">
                          <span className="cfg-opt-name">{activeProduct.name} Spec Footprint</span>
                          <span className="cfg-opt-price">
                            {dims.width}×{dims.depth} ft
                          </span>
                        </div>
                        <p className="cfg-opt-note" style={{ margin: '6px 0 0' }}>
                          {dims.wallHeight} ft perimeter height · {activeProduct.specs}
                        </p>
                      </div>
                    ) : (
                      <div className="cfg-opt-grid">
                        {SIZES.filter((s) =>
                          activeProduct.availableSizes.includes(s.id)
                        ).map((s) => {
                          const selected = config.sizeId === s.id;
                          const sDims = SIZE_DIMENSIONS[s.id];
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => handleSelectSize(s.id)}
                              aria-pressed={selected}
                              className={`cfg-opt-card${selected ? ' selected' : ''}`}
                            >
                              <div className="cfg-opt-row">
                                <span className="cfg-opt-name">{s.id.replace('-full-station', '').toUpperCase()} ft</span>
                                <span className="cfg-opt-price">{formatCAD(s.base)}</span>
                              </div>
                              <span className="cfg-opt-note">
                                {s.footprint} · {sDims.wallHeight} ft walls
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <span className="cfg-group-label">Foundation Base</span>
                    <div className="cfg-opt-grid single">
                      {FOUNDATIONS.map((f) => {
                        const selected = config.foundation === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => handleFoundationChange(f.id)}
                            aria-pressed={selected}
                            className={`cfg-opt-card${selected ? ' selected' : ''}`}
                          >
                            <div className="cfg-opt-row">
                              <span className="cfg-opt-name">{f.name}</span>
                              <span className="cfg-opt-price">
                                {f.price === 0 ? 'Included' : `+${formatCAD(f.price)}`}
                              </span>
                            </div>
                            <span className="cfg-opt-note">{f.note}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 1: ROOF STYLE, PITCH & MATERIAL */}
                {step === 1 && (
                  <div>
                    <p className="cfg-kicker">Step 2 of 6</p>
                    <h1 className="cfg-pane-title">Roof Architecture &amp; Pitch</h1>
                    <p className="cfg-pane-sub">
                      Choose your roofline profile, steepness, and weatherproofing cladding.
                    </p>

                    <span className="cfg-group-label">Roof Profile</span>
                    <div className="cfg-opt-grid single">
                      {ROOF_STYLES.map((r) => {
                        const selected = config.roofStyle === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, roofStyle: r.id }))
                            }
                            aria-pressed={selected}
                            className={`cfg-opt-card${selected ? ' selected' : ''}`}
                          >
                            <div className="cfg-opt-row">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <RoofThumb styleId={r.id} />
                                <div>
                                  <div className="cfg-opt-name">{r.name}</div>
                                  <div className="cfg-opt-note">{r.note}</div>
                                </div>
                              </div>
                              <span className="cfg-opt-price">
                                {r.price === 0 ? 'Included' : `+${formatCAD(r.price)}`}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <span className="cfg-group-label">Roof Pitch</span>
                    <div className="cfg-seg-row" role="group" aria-label="Roof pitch">
                      {ROOF_PITCHES.map((p) => {
                        const selected = config.pitch === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, pitch: p.id }))
                            }
                            aria-pressed={selected}
                            className={`cfg-seg-btn${selected ? ' selected' : ''}`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="cfg-swatch-caption">
                      {ROOF_PITCHES.find((p) => p.id === config.pitch)?.note} · Peak ≈ {peakFt} ft
                    </p>

                    <span className="cfg-group-label">Roofing Material</span>
                    <div className="cfg-opt-grid single">
                      {ROOF_MATERIALS.map((m) => {
                        const selected = config.roofMat === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, roofMat: m.id }))
                            }
                            aria-pressed={selected}
                            className={`cfg-opt-card${selected ? ' selected' : ''}`}
                          >
                            <div className="cfg-opt-row">
                              <span className="cfg-opt-name">{m.name}</span>
                              <span className="cfg-opt-price">
                                {m.price === 0 ? 'Included' : `+${formatCAD(m.price)}`}
                              </span>
                            </div>
                            <span className="cfg-opt-note">{m.note}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 2: DOORS & WINDOWS */}
                {step === 2 && (
                  <div>
                    <p className="cfg-kicker">Step 3 of 6</p>
                    <h1 className="cfg-pane-title">Doors &amp; Glazing</h1>
                    <p className="cfg-pane-sub">
                      Configure entry hardware and natural daylight window placement.
                    </p>

                    <span className="cfg-group-label">Entry Door Hardware</span>
                    <div className="cfg-opt-grid single">
                      {DOOR_CHOICES.map((d) => {
                        const selected = config.doorChoice === d.id;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, doorChoice: d.id }))
                            }
                            aria-pressed={selected}
                            className={`cfg-opt-card${selected ? ' selected' : ''}`}
                          >
                            <div className="cfg-opt-row">
                              <span className="cfg-opt-name">{d.name}</span>
                              <span className="cfg-opt-price">
                                {d.price === 0 ? 'Included' : `+${formatCAD(d.price)}`}
                              </span>
                            </div>
                            <span className="cfg-opt-note">{d.note}</span>
                          </button>
                        );
                      })}
                    </div>

                    <span className="cfg-group-label">Architectural Windows (2×2 ft)</span>
                    {isSmallBox ? (
                      <div className="cfg-summary-box">
                        <p className="cfg-opt-note" style={{ margin: 0 }}>
                          Compact equipment enclosures use louvered airflow slats instead of glass glazing.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="cfg-seg-row" role="group" aria-label="Window count">
                          {[0, 1, 2, 3].map((cnt) => {
                            const selected = config.windows === cnt;
                            return (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() =>
                                  setConfig((prev) => ({ ...prev, windows: cnt }))
                                }
                                aria-pressed={selected}
                                className={`cfg-seg-btn${selected ? ' selected' : ''}`}
                              >
                                {cnt === 0 ? 'None' : `${cnt} Window${cnt > 1 ? 's' : ''}`}
                              </button>
                            );
                          })}
                        </div>

                        <label htmlFor="cfg-win-place" className="cfg-group-label">
                          Window Wall Placement
                        </label>
                        <select
                          id="cfg-win-place"
                          className="select-control"
                          value={config.winPlace}
                          disabled={config.windows === 0}
                          onChange={(e) =>
                            setConfig((prev) => ({ ...prev, winPlace: e.target.value }))
                          }
                        >
                          <option value="Side">Right Side Wall</option>
                          <option value="Front">Front Entry Elevation</option>
                          <option value="Back">Back Wall</option>
                          <option value="Both sides">Both Side Walls</option>
                        </select>
                      </>
                    )}
                  </div>
                )}

                {/* STEP 3: COLORS & TRIM PALETTE */}
                {step === 3 && (
                  <div>
                    <p className="cfg-kicker">Step 4 of 6</p>
                    <h1 className="cfg-pane-title">Exterior Cladding &amp; Trim</h1>
                    <p className="cfg-pane-sub">
                      Signature PLACED aesthetic pairs matte obsidian siding with kiln-dried Western Red Cedar.
                    </p>

                    <span className="cfg-group-label">Exterior Siding Stain</span>
                    <div className="cfg-swatches">
                      {SIDING_SWATCHES.map((sw) => {
                        const selected = config.sidingColor === sw.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            aria-label={`Siding ${sw.name}`}
                            aria-pressed={selected}
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, sidingColor: sw.id }))
                            }
                            className={`cfg-swatch${selected ? ' selected' : ''}`}
                            style={{ backgroundColor: sw.css }}
                          />
                        );
                      })}
                    </div>
                    <p className="cfg-swatch-caption">
                      <strong>{sidingObj.name}</strong> ·{' '}
                      {sidingObj.upcharge === 0
                        ? 'Included'
                        : `+${formatCAD(sidingObj.upcharge)}`}
                    </p>

                    <span className="cfg-group-label">Roof Finish Color</span>
                    <div className="cfg-swatches">
                      {ROOF_SWATCHES.map((sw) => {
                        const selected = config.roofColor === sw.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            aria-label={`Roof color ${sw.name}`}
                            aria-pressed={selected}
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, roofColor: sw.id }))
                            }
                            className={`cfg-swatch${selected ? ' selected' : ''}`}
                            style={{ backgroundColor: sw.css }}
                          />
                        );
                      })}
                    </div>
                    <p className="cfg-swatch-caption">
                      <strong>{roofColorObj.name}</strong> · Included
                    </p>

                    <span className="cfg-group-label">Corner, Fascia &amp; Door Trim</span>
                    <div className="cfg-swatches">
                      {TRIM_SWATCHES.map((sw) => {
                        const selected = config.trimColor === sw.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            aria-label={`Trim ${sw.name}`}
                            aria-pressed={selected}
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, trimColor: sw.id }))
                            }
                            className={`cfg-swatch${selected ? ' selected' : ''}`}
                            style={{ backgroundColor: sw.css }}
                          />
                        );
                      })}
                    </div>
                    <p className="cfg-swatch-caption">
                      <strong>{trimObj.name}</strong> · Included
                    </p>
                  </div>
                )}

                {/* STEP 4: ADD-ONS & DELIVERY */}
                {step === 4 && (
                  <div>
                    <p className="cfg-kicker">Step 5 of 6</p>
                    <h1 className="cfg-pane-title">Interior Kits &amp; Delivery</h1>
                    <p className="cfg-pane-sub">
                      Every upgrade renders live inside the 3D cabin — toggle &ldquo;View Inside&rdquo; on the stage to inspect lofts, electrical, and benches.
                    </p>

                    <span className="cfg-group-label">Shop-Built Add-ons</span>
                    <div>
                      {visibleAddons.map((addon) => {
                        const selected = config.addons.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            aria-pressed={selected}
                            className={`cfg-addon-btn${selected ? ' selected' : ''}`}
                          >
                            <span className="cfg-addon-check" aria-hidden="true">
                              {selected ? '✓' : ''}
                            </span>
                            <div style={{ flex: 1 }}>
                              <div className="cfg-opt-row">
                                <span className="cfg-opt-name">{addon.name}</span>
                                <span className="cfg-opt-price">
                                  +{formatCAD(addon.price)}
                                </span>
                              </div>
                              <div className="cfg-opt-note">{addon.note}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <label htmlFor="cfg-delivery-zone" className="cfg-group-label">
                      Southern NB Placement Zone
                    </label>
                    <select
                      id="cfg-delivery-zone"
                      className="select-control"
                      value={config.deliveryId}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, deliveryId: e.target.value }))
                      }
                    >
                      {DELIVERY_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label} (+{formatCAD(z.price)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* STEP 5: REVIEW, SPEC SHEET & 30% DEPOSIT CHECKOUT */}
                {step === 5 && (
                  <div>
                    <p className="cfg-kicker">Step 6 of 6</p>
                    <h1 className="cfg-pane-title">Review &amp; Start Build</h1>
                    <p className="cfg-pane-sub">
                      Lock your 30% upfront deposit to trigger immediate Quispamsis material ordering and 14-day setup scheduling.
                    </p>

                    <div className="cfg-summary-box">
                      {totals.breakdown.map((row) => (
                        <div key={row.label} className="cfg-summary-row">
                          <span>{row.label}</span>
                          <span className="font-mono">{formatCAD(row.amount)}</span>
                        </div>
                      ))}
                      <div className="cfg-summary-row">
                        <span>Delivery ({totals.deliveryLabel})</span>
                        <span className="font-mono">{formatCAD(totals.deliveryPrice)}</span>
                      </div>
                      {totals.qty > 1 && (
                        <div className="cfg-summary-row">
                          <span>Quantity</span>
                          <span className="font-mono">× {totals.qty}</span>
                        </div>
                      )}
                      <div className="cfg-summary-row">
                        <span>Subtotal CAD</span>
                        <span className="font-mono">{formatCAD(totals.quote.subtotal, 2)}</span>
                      </div>
                      <div className="cfg-summary-row">
                        <span>15% NB HST</span>
                        <span className="font-mono">{formatCAD(totals.quote.hst, 2)}</span>
                      </div>
                      <div className="cfg-summary-row cfg-summary-total">
                        <span>Total CAD</span>
                        <span className="font-mono">{formatCAD(totals.quote.total, 2)}</span>
                      </div>
                      <div className="cfg-deposit-banner">
                        <span>30% Deposit Due Today</span>
                        <span className="font-mono">{formatCAD(totals.quote.deposit, 2)}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                      <button
                        type="button"
                        className="cfg-btn-outline"
                        style={{ flex: 1 }}
                        onClick={() =>
                          handleCopyText(
                            `${typeof window !== 'undefined' ? window.location.origin : ''}/configurator?code=${encodeURIComponent(designCode)}`,
                            'Shareable design link copied'
                          )
                        }
                      >
                        Copy Share Link
                      </button>
                      <button
                        type="button"
                        className="cfg-btn-outline"
                        style={{ flex: 1 }}
                        onClick={() => setPrintOpen(true)}
                      >
                        Open Spec Sheet
                      </button>
                    </div>

                    {receipt ? (
                      <div
                        className="cfg-summary-box"
                        role="status"
                        data-testid="order-receipt"
                        style={{ borderColor: 'var(--cedar)', background: '#fbf7f3' }}
                      >
                        <p className="cfg-kicker">Build Confirmed</p>
                        <h2 className="font-mono" style={{ margin: '0 0 6px', fontSize: '20px' }}>
                          Order {receipt.orderNo}
                        </h2>
                        <p style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
                          30% deposit locked ({formatCAD(receipt.quote.deposit, 2)} via{' '}
                          {receipt.paymentMethod}). Target Setup Date:{' '}
                          <strong>{receipt.setupTargetDate}</strong>.
                        </p>
                        {receipt.emailStatus && (
                          <p style={{ margin: '0 0 12px', fontSize: '12px', color: 'var(--ink-muted)' }}>
                            {receipt.emailStatus}
                          </p>
                        )}

                        <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                          <button
                            type="button"
                            className={
                              dispatchTab === 'hardware'
                                ? 'cfg-btn-cedar'
                                : 'cfg-btn-outline'
                            }
                            style={{ flex: 1, minHeight: '32px', fontSize: '12px' }}
                            onClick={() => setDispatchTab('hardware')}
                          >
                            Hardware List
                          </button>
                          <button
                            type="button"
                            className={
                              dispatchTab === 'builder'
                                ? 'cfg-btn-cedar'
                                : 'cfg-btn-outline'
                            }
                            style={{ flex: 1, minHeight: '32px', fontSize: '12px' }}
                            onClick={() => setDispatchTab('builder')}
                          >
                            Builder Cut List
                          </button>
                        </div>

                        <pre
                          className="font-mono"
                          style={{
                            margin: '0 0 10px',
                            padding: '10px',
                            background: '#ffffff',
                            border: '1px solid var(--border-hairline)',
                            borderRadius: '6px',
                            fontSize: '11.5px',
                            lineHeight: 1.5,
                            whiteSpace: 'pre-wrap',
                            maxHeight: '180px',
                            overflowY: 'auto',
                          }}
                        >
                          {dispatchTab === 'hardware'
                            ? receipt.dispatch.hardwareStoreText
                            : receipt.dispatch.builderCutSheetText}
                        </pre>

                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                          <button
                            type="button"
                            className="cfg-btn-outline"
                            style={{ minHeight: '32px', fontSize: '12px', flex: 1 }}
                            onClick={() =>
                              handleCopyText(
                                dispatchTab === 'hardware'
                                  ? receipt.dispatch.hardwareStoreText
                                  : receipt.dispatch.builderCutSheetText,
                                'Shop list copied'
                              )
                            }
                          >
                            Copy List
                          </button>
                          <button
                            type="button"
                            className="cfg-btn-outline"
                            style={{ minHeight: '32px', fontSize: '12px', flex: 1 }}
                            onClick={() =>
                              handleDownloadTxt(
                                `${receipt.orderNo}-${dispatchTab}.txt`,
                                dispatchTab === 'hardware'
                                  ? receipt.dispatch.hardwareStoreText
                                  : receipt.dispatch.builderCutSheetText
                              )
                            }
                          >
                            Download .txt
                          </button>
                        </div>

                        <a
                          href={`/portal?order=${encodeURIComponent(receipt.orderNo)}`}
                          className="cfg-btn-cedar"
                          style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            textDecoration: 'none',
                          }}
                        >
                          Open in Order Portal →
                        </a>
                      </div>
                    ) : (
                      <form onSubmit={handleCheckoutSubmit} noValidate>
                        <div style={{ marginBottom: '10px' }}>
                          <label htmlFor="cfg-cust-name" className="field-label">
                            Full Name *
                          </label>
                          <input
                            id="cfg-cust-name"
                            type="text"
                            className="input-control"
                            placeholder="Jordan Thibodeau"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            required
                          />
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label htmlFor="cfg-cust-email" className="field-label">
                            Email Address *
                          </label>
                          <input
                            id="cfg-cust-email"
                            type="email"
                            className="input-control"
                            placeholder="you@example.ca"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            required
                          />
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label htmlFor="cfg-cust-town" className="field-label">
                            Town / Site Address
                          </label>
                          <input
                            id="cfg-cust-town"
                            type="text"
                            className="input-control"
                            placeholder="Quispamsis, NB"
                            value={customerLocation}
                            onChange={(e) => setCustomerLocation(e.target.value)}
                          />
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label htmlFor="cfg-cust-notes" className="field-label">
                            Gate Clearance / Placement Notes
                          </label>
                          <textarea
                            id="cfg-cust-notes"
                            className="textarea-control"
                            style={{ minHeight: '68px' }}
                            placeholder="Side gate width, slope, or preferred placement..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                          />
                        </div>

                        <span className="cfg-group-label" style={{ marginTop: '12px' }}>
                          Deposit Payment Method
                        </span>
                        <div className="cfg-seg-row" role="group" aria-label="Payment method">
                          {PAYMENT_METHODS.map((pm) => {
                            const selected = paymentMethod === pm.id;
                            return (
                              <button
                                key={pm.id}
                                type="button"
                                onClick={() => setPaymentMethod(pm.id)}
                                aria-pressed={selected}
                                className={`cfg-seg-btn${selected ? ' selected' : ''}`}
                                style={{ fontSize: '12px', padding: '6px' }}
                              >
                                {pm.id === 'card'
                                  ? 'Card'
                                  : pm.id === 'etransfer'
                                  ? 'E-Transfer'
                                  : 'Cash'}
                              </button>
                            );
                          })}
                        </div>

                        <label
                          htmlFor="cfg-agree-terms"
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            fontSize: '12.5px',
                            margin: '14px 0',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            id="cfg-agree-terms"
                            type="checkbox"
                            checked={agreedToPrice}
                            onChange={(e) => setAgreedToPrice(e.target.checked)}
                            style={{ marginTop: '3px', width: '16px', height: '16px' }}
                          />
                          <span>
                            I agree to the{' '}
                            <strong>{formatCAD(totals.quote.total, 2)} CAD</strong> total
                            (incl. 15% NB HST) and locking my{' '}
                            <strong>{formatCAD(totals.quote.deposit, 2)}</strong> (30%)
                            deposit for 14-day setup.
                          </span>
                        </label>

                        {errorMsgs.length > 0 && (
                          <div
                            role="alert"
                            style={{
                              padding: '10px 12px',
                              borderRadius: '6px',
                              background: '#fef2f2',
                              border: '1px solid #fecaca',
                              color: '#991b1b',
                              fontSize: '12.5px',
                              marginBottom: '12px',
                            }}
                          >
                            {errorMsgs.map((msg) => (
                              <div key={msg}>{msg}</div>
                            ))}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={submitting}
                          className="cfg-btn-cedar"
                          style={{ width: '100%', minHeight: '44px', fontSize: '14px' }}
                        >
                          {submitting
                            ? 'Confirming Build...'
                            : `Pay ${formatCAD(totals.quote.deposit, 2)} Deposit & Start Build`}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {!showSavedDrawer && (
            <div className="cfg-pane-nav">
              {step > 0 && (
                <button
                  type="button"
                  className="cfg-btn-back"
                  onClick={() => goToStep(step - 1)}
                >
                  ← Back
                </button>
              )}
              {step < STEPS.length - 1 && (
                <button
                  type="button"
                  className="cfg-btn-next"
                  onClick={() => goToStep(step + 1)}
                >
                  Next: {STEPS[step + 1].label.replace(/^\d+\.\s*/, '')} →
                </button>
              )}
            </div>
          )}
        </aside>

        {/* Right Interactive 3D Viewport */}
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

      {/* Bottom Sticky Price Bar */}
      <div className="cfg-price-bar" data-testid="cfg-price-bar">
        <div className="cfg-price-bar-inner">
          <div>
            <div className="cfg-pb-meta">
              {totals.productLabel} · {dims.width}×{dims.depth} ft · {roofObj.name}{' '}
              {config.pitch}:12 · {doorObj.name}
            </div>
            <div className="cfg-pb-totals">
              <span className="cfg-pb-total" data-testid="cfg-total-cad">
                {formatCAD(totals.quote.total, 2)} CAD
              </span>
              <span className="cfg-pb-deposit">
                Incl. 15% NB HST · 30% Deposit:{' '}
                <strong>{formatCAD(totals.quote.deposit, 2)}</strong>
              </span>
            </div>
          </div>

          <div className="cfg-pb-right">
            <div className="cfg-qty-box">
              <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>Qty</span>
              <button
                type="button"
                aria-label="Decrease quantity"
                className="cfg-qty-btn"
                disabled={config.qty <= 1}
                onClick={() =>
                  setConfig((prev) => ({ ...prev, qty: Math.max(1, prev.qty - 1) }))
                }
              >
                −
              </button>
              <span className="cfg-qty-val" data-testid="cfg-qty-val">
                {config.qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                className="cfg-qty-btn"
                disabled={config.qty >= 9}
                onClick={() =>
                  setConfig((prev) => ({ ...prev, qty: Math.min(9, prev.qty + 1) }))
                }
              >
                +
              </button>
            </div>

            {step !== 5 && (
              <button
                type="button"
                className="cfg-btn-cedar"
                onClick={() => goToStep(5)}
              >
                Review &amp; Checkout →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Printable Spec Sheet Modal */}
      {printOpen && (
        <div
          className="cfg-print-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Printable specification sheet"
        >
          <div className="cfg-print-sheet">
            <div
              className="cfg-print-toolbar"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px',
                paddingBottom: '12px',
                borderBottom: '1px solid var(--border-hairline)',
              }}
            >
              <strong>PLACED OUTDOOR · Specification Sheet</strong>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="cfg-btn-cedar"
                  onClick={() => window.print()}
                >
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  className="cfg-btn-outline"
                  onClick={() => setPrintOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>

            <h2 style={{ margin: '0 0 6px' }}>{totals.productLabel}</h2>
            <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
              {dims.width}×{dims.depth} ft footprint · {dims.wallHeight} ft walls · Peak ≈{' '}
              {peakFt} ft · {roofObj.name} ({config.pitch}:12, {roofMatObj.name}) · 42 PSF
              snow-load rated · Quispamsis, NB
            </p>

            <div className="cfg-summary-box">
              <div className="cfg-summary-row">
                <span>Siding / Trim / Roof Palette</span>
                <span>
                  {sidingObj.name} / {trimObj.name} / {roofColorObj.name}
                </span>
              </div>
              <div className="cfg-summary-row">
                <span>Foundation</span>
                <span>{foundObj.name}</span>
              </div>
              <div className="cfg-summary-row">
                <span>Doors &amp; Windows</span>
                <span>
                  {doorObj.name} · {config.windows} window(s) ({config.winPlace})
                </span>
              </div>
              <div className="cfg-summary-row">
                <span>Design Code</span>
                <span className="font-mono">{designCode}</span>
              </div>
            </div>

            <div className="cfg-summary-box">
              {totals.breakdown.map((row) => (
                <div key={row.label} className="cfg-summary-row">
                  <span>{row.label}</span>
                  <span className="font-mono">{formatCAD(row.amount)}</span>
                </div>
              ))}
              <div className="cfg-summary-row">
                <span>Delivery ({totals.deliveryLabel})</span>
                <span className="font-mono">{formatCAD(totals.deliveryPrice)}</span>
              </div>
              <div className="cfg-summary-row">
                <span>15% NB HST</span>
                <span className="font-mono">{formatCAD(totals.quote.hst, 2)}</span>
              </div>
              <div className="cfg-summary-row cfg-summary-total">
                <span>Total CAD (Qty {totals.qty})</span>
                <span className="font-mono">{formatCAD(totals.quote.total, 2)}</span>
              </div>
              <div className="cfg-summary-row">
                <span>30% Build Deposit</span>
                <span className="font-mono">{formatCAD(totals.quote.deposit, 2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="cfg-toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
