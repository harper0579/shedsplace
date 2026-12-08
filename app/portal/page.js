'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { formatCAD } from '../../lib/catalog';

const DEMO_ORDERS = {
  'PO-1042': {
    orderNo: 'PO-1042',
    customerName: 'Claire Cormier',
    location: 'Quispamsis, NB',
    productName: '10×12 Luxury Shed',
    options: ['Insulation + interior pine finish', 'Double carriage doors'],
    delivery: 'Quispamsis & Rothesay (Local)',
    qty: 1,
    quote: {
      subtotal: 7346,
      hst: 1101.9,
      total: 8447.9,
      deposit: 2203.8,
      balance: 6244.1,
    },
    createdAt: '2026-12-01',
    status: 'In Shop — Cedar Trim & Steel Roof',
    checklist: [
      { label: '30% pre-tax deposit received (Interac E-Transfer)', done: true },
      { label: 'Cut sheet & 16" O.C. wall framing completed', done: true },
      { label: '4:12 steel roof & Western Red Cedar fascia installed', done: true },
      { label: 'Gravel pad & driveway access verified', done: false },
      { label: 'One-day placement & final customer signoff', done: false },
    ],
  },
  'PO-1038': {
    orderNo: 'PO-1038',
    customerName: 'Marcus Gallant',
    location: 'Saint John, NB',
    productName: '18×10 Full Station',
    options: ['Electrical package', 'Heavy-duty cedar & steel ramp'],
    delivery: 'Greater Saint John & Grand Bay',
    qty: 1,
    quote: {
      subtotal: 11246,
      hst: 1686.9,
      total: 12932.9,
      deposit: 3373.8,
      balance: 9559.1,
    },
    createdAt: '2026-11-24',
    status: 'Placed & Levelled — Complete',
    checklist: [
      { label: '30% pre-tax deposit received', done: true },
      { label: 'Shop build & quality control photos completed', done: true },
      { label: '4:12 steel pitch & cedar trim finished', done: true },
      { label: 'Delivered & levelled on compacted gravel pad', done: true },
      { label: 'Final balance settled on placement', done: true },
    ],
  },
};

export default function Portal() {
  const [orderInput, setOrderInput] = useState('PO-1042');
  const [activeOrder, setActiveOrder] = useState(DEMO_ORDERS['PO-1042']);
  const [savedOrders, setSavedOrders] = useState([]);
  const [notFound, setNotFound] = useState(false);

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
    return {
      ...raw,
      checklist: raw.checklist || [
        { label: 'Quote locked in Custom-Order Configurator', done: true },
        { label: 'Awaiting 30% pre-tax deposit to schedule build week', done: false },
        { label: 'Quispamsis shop framing & cedar finish', done: false },
        { label: 'Site gravel pad verification', done: false },
        { label: 'One-day delivery & placement signoff', done: false },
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

  return (
    <div className="page-band">
      <div className="container" style={{ maxWidth: '920px' }}>
        <div className="page-header-block">
          <p className="kicker">Order &amp; Placement Tracker</p>
          <h1 className="page-title">Customer Order Portal</h1>
          <p className="page-lead">
            Track shop fabrication stages, 30% pre-tax deposit status, gravel pad
            readiness, and your one-day placement checklist.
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
              Sample orders:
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
              Check your reference number or try sample order PO-1042. Quotes
              submitted in the Configurator on this browser appear automatically.
            </p>
            <a href="/configurator" className="btn btn-primary">
              Start a Custom Build
            </a>
          </div>
        )}

        {activeOrder && (
          <div className="split-2">
            <div className="ledger-card">
              <p className="kicker">{activeOrder.status}</p>
              <h2 className="font-mono" style={{ margin: '0 0 6px', fontSize: '24px' }}>
                {activeOrder.orderNo}
              </h2>
              <p style={{ margin: '0 0 20px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
                {activeOrder.customerName} · {activeOrder.location} · Created{' '}
                {activeOrder.createdAt}
              </p>

              <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 600 }}>
                Shop &amp; Placement Checklist
              </h3>
              <div>
                {activeOrder.checklist.map((step) => (
                  <div
                    key={step.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 0',
                      borderBottom: '1px solid var(--border-hairline)',
                      fontSize: '14px',
                      color: step.done ? 'var(--ink-primary)' : 'var(--ink-muted)',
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
                  </div>
                ))}
              </div>
            </div>

            <div className="ledger-card-dark">
              <p className="kicker" style={{ color: 'var(--cedar-light)' }}>
                Build Summary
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
                <span>30% Pre-Tax Deposit</span>
                <span className="font-mono">{formatCAD(activeOrder.quote.deposit, 2)}</span>
              </div>
              <div className="ledger-row" style={{ borderBottom: 'none', fontWeight: 600 }}>
                <span>Balance on Placement</span>
                <span className="font-mono">{formatCAD(activeOrder.quote.balance, 2)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
