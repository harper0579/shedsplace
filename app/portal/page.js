'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { formatCAD, getBuilderLists, formatOrderDispatch } from '../../lib/catalog';

function buildDemoOrder({
  orderNo,
  customerName,
  location,
  productName,
  sizeId,
  selectedOptionIds,
  options,
  delivery,
  paymentMethod,
  quote,
  createdAt,
  setupTargetDate,
  status,
  checklist,
}) {
  const { materials, cuts } = getBuilderLists({ sizeId, selectedOptionIds });
  const dispatch = formatOrderDispatch({
    orderNo,
    customerName,
    customerEmail: 'placed.sj@outlook.com',
    location,
    productName,
    optionNames: options,
    deliveryLabel: delivery,
    qty: 1,
    paymentMethodLabel: paymentMethod,
    quote,
    materials,
    cuts,
    setupTargetDate,
  });
  return {
    orderNo,
    customerName,
    location,
    productName,
    options,
    delivery,
    qty: 1,
    paymentMethod,
    quote,
    createdAt,
    setupTargetDate,
    status,
    checklist,
    materials,
    cuts,
    dispatch,
  };
}

const DEMO_ORDERS = {
  'PO-1042': buildDemoOrder({
    orderNo: 'PO-1042',
    customerName: 'Claire Cormier',
    location: 'Quispamsis, NB',
    productName: '10×12 Luxury Shed',
    sizeId: '10x12',
    selectedOptionIds: ['insulation', 'double-doors'],
    options: ['Insulation + interior pine finish', 'Double carriage doors'],
    delivery: 'Quispamsis, Rothesay & Hampton (Local)',
    paymentMethod: 'Interac E-Transfer',
    quote: {
      subtotal: 7346,
      hst: 1101.9,
      total: 8447.9,
      deposit: 2203.8,
      balance: 6244.1,
    },
    createdAt: '2026-12-01',
    setupTargetDate: '2026-12-15',
    status: 'Build Active — Hardware Ordered & Shop Framing',
    checklist: [
      { label: '30% deposit method: Interac E-Transfer', done: true },
      { label: 'Hardware material list & shop cut list dispatched', done: true },
      { label: '4:12 steel roof & Western Red Cedar fascia installed', done: true },
      { label: 'Site prep & gravel pad check (target Dec 15)', done: false },
      { label: 'Two-week delivery, setup & final balance', done: false },
    ],
  }),
  'PO-1038': buildDemoOrder({
    orderNo: 'PO-1038',
    customerName: 'Marcus Gallant',
    location: 'Saint John, NB',
    productName: '18×10 Full Station',
    sizeId: '18x10-full-station',
    selectedOptionIds: ['electrical', 'ramp'],
    options: ['Electrical package', 'Heavy-duty cedar & steel ramp'],
    delivery: 'Greater Saint John & Grand Bay',
    paymentMethod: 'Interac E-Transfer',
    quote: {
      subtotal: 11246,
      hst: 1686.9,
      total: 12932.9,
      deposit: 3373.8,
      balance: 9559.1,
    },
    createdAt: '2026-11-24',
    setupTargetDate: '2026-12-08',
    status: 'Site Prep & Setup Complete',
    checklist: [
      { label: '30% deposit paid via Interac E-Transfer', done: true },
      { label: 'Hardware material order & shop build completed', done: true },
      { label: '4:12 steel pitch & cedar trim finished', done: true },
      { label: 'Site prep, delivery & levelling on gravel pad', done: true },
      { label: '70% remaining balance settled on setup day', done: true },
    ],
  }),
};

export default function Portal() {
  const [orderInput, setOrderInput] = useState('PO-1042');
  const [activeOrder, setActiveOrder] = useState(DEMO_ORDERS['PO-1042']);
  const [savedOrders, setSavedOrders] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [sheetTab, setSheetTab] = useState('hardware');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let localList = [];
    try {
      localList = JSON.parse(localStorage.getItem('placed_orders_v1') || '[]');
      setSavedOrders(localList);
    } catch {
      localList = [];
    }

    if (typeof window !== 'undefined') {
      const paramOrder = new URLSearchParams(window.location.search).get('order');
      if (paramOrder) {
        setOrderInput(paramOrder);
        const foundLocal = localList.find(
          (o) => o.orderNo.toUpperCase() === paramOrder.toUpperCase()
        );
        const foundDemo = DEMO_ORDERS[paramOrder.toUpperCase()];
        if (foundLocal) {
          setActiveOrder(normalizeOrder(foundLocal));
          setNotFound(false);
        } else if (foundDemo) {
          setActiveOrder(foundDemo);
          setNotFound(false);
        }
      }
    }
  }, []);

  function normalizeOrder(raw) {
    const dispatch =
      raw.dispatch ||
      formatOrderDispatch({
        orderNo: raw.orderNo,
        customerName: raw.customerName,
        customerEmail: raw.email || '',
        location: raw.location || 'Quispamsis',
        productName: raw.productName,
        optionNames: raw.options || [],
        deliveryLabel: raw.delivery || '',
        qty: raw.qty || 1,
        paymentMethodLabel: raw.paymentMethod || 'Interac E-Transfer / Cash',
        quote: raw.quote,
        materials: raw.materials || [],
        cuts: raw.cuts || [],
        notes: raw.notes || '',
        setupTargetDate: raw.setupTargetDate || '14 days from deposit',
      });

    return {
      ...raw,
      dispatch,
      checklist: raw.checklist || [
        { label: 'Agreed on price & paid 30% upfront deposit', done: true },
        { label: 'Material list & cut list dispatched to hardware & builder', done: true },
        { label: 'Quispamsis shop framing & cedar finish', done: false },
        { label: 'Site prep & gravel pad verification', done: false },
        { label: 'Two-week delivery, setup & balance signoff', done: false },
      ],
    };
  }

  const handleLookup = (codeToFind) => {
    const clean = (codeToFind ?? orderInput).trim().toUpperCase();
    setOrderInput(clean);
    if (!clean) {
      setNotFound(true);
      setActiveOrder(null);
      return;
    }

    const fromSaved = savedOrders.find((o) => o.orderNo.toUpperCase() === clean);
    if (fromSaved) {
      setActiveOrder(normalizeOrder(fromSaved));
      setNotFound(false);
      return;
    }

    if (DEMO_ORDERS[clean]) {
      setActiveOrder(DEMO_ORDERS[clean]);
      setNotFound(false);
      return;
    }

    setActiveOrder(null);
    setNotFound(true);
  };

  const handleCopySheet = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSheet = (filename, text) => {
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

  const handleToggleChecklist = (idx) => {
    if (!activeOrder) return;
    const nextChecklist = activeOrder.checklist.map((item, i) =>
      i === idx ? { ...item, done: !item.done } : item
    );
    const updatedOrder = { ...activeOrder, checklist: nextChecklist };
    setActiveOrder(updatedOrder);
    const existsInSaved = savedOrders.some((o) => o.orderNo === activeOrder.orderNo);
    if (existsInSaved) {
      const nextSaved = savedOrders.map((o) =>
        o.orderNo === activeOrder.orderNo ? updatedOrder : o
      );
      setSavedOrders(nextSaved);
      try {
        localStorage.setItem('placed_orders_v1', JSON.stringify(nextSaved));
      } catch {
        // ignore quota errors
      }
    }
  };

  return (
    <div className="page-band">
      <div className="container" style={{ maxWidth: '980px' }}>
        <div className="page-header-block">
          <p className="kicker">Customer &amp; Shop Dispatch Portal</p>
          <h1 className="page-title">Order, Cut-List &amp; Setup Tracker</h1>
          <p className="page-lead">
            Track 30% deposit confirmation, hardware store material sheets,
            builder cut lists, and your two-week site prep &amp; setup schedule.
          </p>
        </div>

        <div className="ledger-card" style={{ marginBottom: '24px' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup();
            }}
            style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}
          >
            <div style={{ flex: '1 1 260px' }}>
              <label htmlFor="portal-order-input" className="field-label">
                Order or Quote Reference
              </label>
              <input
                id="portal-order-input"
                type="text"
                className="input-control font-mono"
                placeholder="e.g. PO-1042"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-dark">
              Look Up Order
            </button>
          </form>

          <div style={{ marginTop: '14px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
              Active orders:
            </span>
            {['PO-1042', 'PO-1038', ...savedOrders.slice(0, 3).map((o) => o.orderNo)].map(
              (code) => (
                <button
                  key={code}
                  type="button"
                  className="seg-btn font-mono"
                  data-active={activeOrder?.orderNo === code ? 'true' : 'false'}
                  style={{ border: '1px solid var(--border-hairline)' }}
                  onClick={() => handleLookup(code)}
                >
                  {code}
                </button>
              )
            )}
          </div>
        </div>

        {notFound && (
          <div className="ledger-card" role="status">
            <h2 style={{ margin: '0 0 8px', fontSize: '19px' }}>
              Order &ldquo;{orderInput}&rdquo; not found
            </h2>
            <p style={{ margin: '0 0 16px', color: 'var(--ink-secondary)' }}>
              Check your reference number or try sample order PO-1042. Builds
              started in the Configurator appear here automatically.
            </p>
            <a href="/configurator" className="btn btn-primary">
              Configure &amp; Start a Build
            </a>
          </div>
        )}

        {activeOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="split-2">
              <div className="ledger-card">
                <p className="kicker">{activeOrder.status}</p>
                <h2 className="font-mono" style={{ margin: '0 0 6px', fontSize: '24px' }}>
                  {activeOrder.orderNo}
                </h2>
                <p style={{ margin: '0 0 20px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
                  {activeOrder.customerName} · {activeOrder.location} · Ordered{' '}
                  {activeOrder.createdAt}
                  {activeOrder.setupTargetDate
                    ? ` · Site Setup Target ${activeOrder.setupTargetDate}`
                    : ''}
                </p>

                <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 600 }}>
                  2-Week Build &amp; Setup Checklist
                </h3>
                <div>
                  {activeOrder.checklist.map((step, idx) => (
                    <button
                      key={step.label}
                      type="button"
                      aria-pressed={step.done}
                      onClick={() => handleToggleChecklist(idx)}
                      style={{
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: '1px solid var(--border-hairline)',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 0',
                        fontSize: '14px',
                        color: step.done ? 'var(--ink-primary)' : 'var(--ink-muted)',
                        cursor: 'pointer',
                      }}
                    >
                      <span
                        className="font-mono"
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '4px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          fontWeight: 700,
                          background: step.done ? 'var(--cedar)' : 'var(--bg-surface)',
                          color: step.done ? '#ffffff' : 'var(--ink-muted)',
                          flexShrink: 0,
                        }}
                      >
                        {step.done ? '✓' : '·'}
                      </span>
                      <span>{step.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ledger-card-dark">
                <p className="kicker" style={{ color: 'var(--cedar-light)' }}>
                  Build &amp; Payment Ledger
                </p>
                <h3 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 600 }}>
                  {activeOrder.productName} (Qty {activeOrder.qty || 1})
                </h3>
                {activeOrder.options && activeOrder.options.length > 0 && (
                  <p style={{ fontSize: '13px', color: 'var(--ink-on-dark-muted)', margin: '0 0 16px' }}>
                    Options: {activeOrder.options.join(', ')}
                  </p>
                )}

                <div className="ledger-row">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCAD(activeOrder.quote.subtotal, 2)}</span>
                </div>
                <div className="ledger-row">
                  <span>15% NB HST</span>
                  <span className="font-mono">{formatCAD(activeOrder.quote.hst, 2)}</span>
                </div>
                <div className="ledger-row ledger-row-total">
                  <span>Total CAD</span>
                  <span className="font-mono">{formatCAD(activeOrder.quote.total, 2)}</span>
                </div>
                <div className="ledger-row" style={{ color: 'var(--cedar-light)', fontWeight: 600 }}>
                  <span>
                    30% Deposit ({activeOrder.paymentMethod || 'Interac E-Transfer / Cash'})
                  </span>
                  <span className="font-mono">{formatCAD(activeOrder.quote.deposit, 2)}</span>
                </div>
                <div className="ledger-row" style={{ borderBottom: 'none', fontWeight: 600 }}>
                  <span>Balance Due on Setup (+14 Days)</span>
                  <span className="font-mono">{formatCAD(activeOrder.quote.balance, 2)}</span>
                </div>
              </div>
            </div>

            {activeOrder.dispatch && (
              <div className="ledger-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '16px',
                  }}
                >
                  <div>
                    <p className="kicker-muted" style={{ marginBottom: '2px' }}>
                      Forwardable Shop Sheets · Dispatched to placed.sj@outlook.com
                    </p>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                      Hardware Store Material List &amp; Builder Cut List
                    </h3>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ minHeight: '36px', fontSize: '13px' }}
                      onClick={() =>
                        handleCopySheet(
                          sheetTab === 'hardware'
                            ? activeOrder.dispatch.hardwareStoreText
                            : activeOrder.dispatch.builderCutSheetText
                        )
                      }
                    >
                      {copied
                        ? 'Copied to Clipboard'
                        : sheetTab === 'hardware'
                        ? 'Copy Hardware Store List'
                        : 'Copy Builder Cut List'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-dark"
                      style={{ minHeight: '36px', fontSize: '13px' }}
                      onClick={() =>
                        handleDownloadSheet(
                          `${activeOrder.orderNo}-${sheetTab}-list.txt`,
                          sheetTab === 'hardware'
                            ? activeOrder.dispatch.hardwareStoreText
                            : activeOrder.dispatch.builderCutSheetText
                        )
                      }
                    >
                      Download .txt
                    </button>
                  </div>
                </div>

                <div className="segmented-group" style={{ marginBottom: '14px' }}>
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={sheetTab === 'hardware' ? 'true' : 'false'}
                    onClick={() => setSheetTab('hardware')}
                  >
                    Hardware Store Material List
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    data-active={sheetTab === 'builder' ? 'true' : 'false'}
                    onClick={() => setSheetTab('builder')}
                  >
                    Builder Shop Cut List
                  </button>
                </div>

                <pre
                  className="font-mono"
                  style={{
                    margin: 0,
                    padding: '16px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: 'var(--radius-sm)',
                    whiteSpace: 'pre-wrap',
                    fontSize: '13px',
                    lineHeight: 1.6,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {sheetTab === 'hardware'
                    ? activeOrder.dispatch.hardwareStoreText
                    : activeOrder.dispatch.builderCutSheetText}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
