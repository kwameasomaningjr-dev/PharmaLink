import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './common/Icon';
import { playDispensaryChime } from '../utils/audio';

export function KanbanOrderBoard({
  orders = [],
  inventory = [],
  onAccept,
  onReject,
  onUpdateStatus,
  onReconcilePayment,
  onReviewPrescription,
  onPrintPickSlip,
}) {
  const [fulfillmentFilter, setFulfillmentFilter] = useState('ALL');
  const [stageScope, setStageScope] = useState('ALL');
  const [isCompact, setIsCompact] = useState(() => {
    try {
      return localStorage.getItem('pharmalink_kanban_compact') === 'true';
    } catch {
      return false;
    }
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem('pharmalink_dispensary_sound') !== 'false';
    } catch {
      return true;
    }
  });

  // Clinical safety gate modal state
  const [safetyGateOrder, setSafetyGateOrder] = useState(null);

  // Re-render tick every 30 seconds for live SLA countdown calculations
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  // Track pending order count for audio notifications
  const pendingOrders = orders.filter((o) => ['PENDING', 'DRAFT'].includes(o.status));
  const prevPendingCountRef = useRef(pendingOrders.length);

  useEffect(() => {
    if (pendingOrders.length > prevPendingCountRef.current && soundEnabled) {
      playDispensaryChime();
    }
    prevPendingCountRef.current = pendingOrders.length;
  }, [pendingOrders.length, soundEnabled]);

  const toggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    try {
      localStorage.setItem('pharmalink_dispensary_sound', String(nextState));
    } catch {}
    if (nextState) {
      playDispensaryChime();
    }
  };

  const testSound = (e) => {
    e.stopPropagation();
    playDispensaryChime();
  };

  const toggleCompactMode = () => {
    const next = !isCompact;
    setIsCompact(next);
    try {
      localStorage.setItem('pharmalink_kanban_compact', String(next));
    } catch {}
  };

  // Safe status transition with Clinical Prescription Gate
  const handleSafeStatusTransition = (order, targetStatus) => {
    if (['READY', 'OUT_FOR_DELIVERY', 'COMPLETED'].includes(targetStatus)) {
      if (order.requires_prescription && order.prescription_status !== 'APPROVED') {
        setSafetyGateOrder(order);
        return;
      }
    }
    if (onUpdateStatus) {
      onUpdateStatus(order.id, targetStatus);
    }
  };

  // Keyboard Hotkeys: A to Accept, R to Ready, D to Dispense, / to Search
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (['input', 'textarea', 'select'].includes(activeTag) || document.activeElement?.isContentEditable) {
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        document.getElementById('pharmacy-order-search')?.focus();
      } else if (e.key === 'a' || e.key === 'A') {
        const firstPending = orders.find((o) => ['PENDING', 'DRAFT'].includes(o.status));
        if (firstPending && onAccept) {
          e.preventDefault();
          onAccept(firstPending.id);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        const firstAccepted = orders.find((o) => ['ACCEPTED', 'PROCESSING'].includes(o.status));
        if (firstAccepted) {
          e.preventDefault();
          handleSafeStatusTransition(firstAccepted, 'READY');
        }
      } else if (e.key === 'd' || e.key === 'D') {
        const firstReady = orders.find((o) => ['READY', 'OUT_FOR_DELIVERY'].includes(o.status));
        if (firstReady) {
          e.preventDefault();
          handleSafeStatusTransition(firstReady, 'COMPLETED');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [orders, onAccept, onUpdateStatus]);

  const filteredOrders = orders.filter((ord) => {
    if (fulfillmentFilter === 'PICKUP' && ord.fulfillment_type !== 'PICKUP') return false;
    if (fulfillmentFilter === 'DELIVERY' && ord.fulfillment_type !== 'DELIVERY') return false;
    return true;
  });

  const allColumns = [
    {
      id: 'PENDING',
      stage: 'ACTIVE',
      title: 'Incoming New Orders',
      icon: 'inbox',
      color: '#f59e0b',
      badgeClass: 'badge-likely',
      orders: filteredOrders.filter((o) => ['PENDING', 'DRAFT'].includes(o.status)),
    },
    {
      id: 'ACCEPTED',
      stage: 'ACTIVE',
      title: 'Dispensing & Preparing',
      icon: 'flask',
      color: '#0284c7',
      badgeClass: 'badge-uncertain',
      orders: filteredOrders.filter((o) => ['ACCEPTED', 'PROCESSING'].includes(o.status)),
    },
    {
      id: 'READY_OR_OUT',
      stage: 'ACTIVE',
      title: 'Ready / Dispatched',
      icon: 'package',
      color: 'var(--primary)',
      badgeClass: 'badge-verified',
      orders: filteredOrders.filter((o) => ['READY', 'OUT_FOR_DELIVERY'].includes(o.status)),
    },
    {
      id: 'COMPLETED',
      stage: 'COMPLETED',
      title: 'Fulfilled & Done',
      icon: 'checkCheck',
      color: 'var(--primary)',
      badgeClass: 'badge-verified',
      orders: filteredOrders.filter((o) => o.status === 'COMPLETED'),
    },
    {
      id: 'CLOSED',
      stage: 'CLOSED',
      title: 'Cancelled / Declined',
      icon: 'xCircle',
      color: 'var(--destructive)',
      badgeClass: 'badge-out',
      orders: filteredOrders.filter((o) => ['REJECTED', 'CANCELLED', 'EXPIRED'].includes(o.status)),
    },
  ];

  const visibleColumns = allColumns.filter((col) => {
    if (stageScope === 'ACTIVE') return col.stage === 'ACTIVE';
    if (stageScope === 'COMPLETED') return col.stage === 'COMPLETED';
    if (stageScope === 'CLOSED') return col.stage === 'CLOSED';
    return true;
  });

  // Count breakdowns
  const pickupCount = orders.filter((o) => o.fulfillment_type === 'PICKUP').length;
  const deliveryCount = orders.filter((o) => o.fulfillment_type === 'DELIVERY').length;
  const activeCount = orders.filter((o) => ['PENDING', 'DRAFT', 'ACCEPTED', 'PROCESSING', 'READY', 'OUT_FOR_DELIVERY'].includes(o.status)).length;
  const fulfilledCount = orders.filter((o) => o.status === 'COMPLETED').length;
  const closedCount = orders.filter((o) => ['REJECTED', 'CANCELLED', 'EXPIRED'].includes(o.status)).length;

  // Helper to format live SLA response status
  const renderSlaBadge = (createdAt) => {
    if (!createdAt) return null;
    const diffMs = Date.now() - new Date(createdAt).getTime();
    const diffMins = Math.max(0, Math.floor(diffMs / (1000 * 60)));

    if (diffMins < 4) {
      return (
        <span className="badge badge-verified" style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '1px 5px' }}>
          <Icon name="clock" size={10} /> {diffMins === 0 ? 'Just now' : `${diffMins}m ago`}
        </span>
      );
    }
    if (diffMins < 10) {
      return (
        <span className="badge badge-uncertain" style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '1px 5px' }}>
          <Icon name="hourglass" size={10} /> {diffMins}m ago · Action needed
        </span>
      );
    }
    return (
      <span className="badge badge-out" style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '1px 5px', fontWeight: 800 }}>
        <Icon name="alertTriangle" size={10} /> {diffMins}m ago · Overdue
      </span>
    );
  };

  return (
    <div className="kanban-wrapper">
      {/* Top Filter & Action Bar */}
      <div className="kanban-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', marginRight: '0.2rem' }}>Fulfillment:</span>
          <button
            type="button"
            className={`btn btn-sm ${fulfillmentFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            onClick={() => setFulfillmentFilter('ALL')}
          >
            All Orders ({orders.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${fulfillmentFilter === 'PICKUP' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            onClick={() => setFulfillmentFilter('PICKUP')}
          >
            <Icon name="store" size={13} style={{ marginRight: '4px' }} /> Pickup ({pickupCount})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${fulfillmentFilter === 'DELIVERY' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
            onClick={() => setFulfillmentFilter('DELIVERY')}
          >
            <Icon name="truck" size={13} style={{ marginRight: '4px' }} /> Delivery ({deliveryCount})
          </button>

          <span style={{ width: '1px', height: '18px', background: 'var(--border)', margin: '0 0.35rem' }} />

          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-muted)', marginRight: '0.2rem' }}>View:</span>
          <button
            type="button"
            className={`btn btn-sm ${stageScope === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
            onClick={() => setStageScope('ALL')}
          >
            All 5 Stages ({orders.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${stageScope === 'ACTIVE' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
            onClick={() => setStageScope('ACTIVE')}
          >
            <Icon name="zap" size={12} style={{ marginRight: '4px' }} /> Active Pipeline ({activeCount})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${stageScope === 'COMPLETED' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
            onClick={() => setStageScope('COMPLETED')}
          >
            <Icon name="checkCircle" size={12} style={{ marginRight: '4px' }} /> Fulfilled ({fulfilledCount})
          </button>
          {closedCount > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${stageScope === 'CLOSED' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setStageScope('CLOSED')}
            >
              <Icon name="xCircle" size={12} style={{ marginRight: '4px' }} /> Cancelled ({closedCount})
            </button>
          )}

          <span style={{ width: '1px', height: '18px', background: 'var(--border)', margin: '0 0.35rem' }} />

          {/* Option B: Compact Kanban Toggle */}
          <button
            type="button"
            className={`btn btn-sm ${isCompact ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            onClick={toggleCompactMode}
            title="Toggle dense compact cards for rapid shift dispensary"
          >
            <Icon name="layoutDashboard" size={12} /> {isCompact ? 'Compact View: ON' : 'Compact View'}
          </button>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }} />
          <span>Live Dispatch Sync Active</span>
        </div>
      </div>

      {/* Counter Ergonomics & Audio Notification Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.4rem 0.75rem', background: 'var(--card-alt)', borderRadius: 'var(--radius-md)', margin: '0.5rem 0 0.85rem 0', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '0.5rem', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 800, color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Icon name="zap" size={12} style={{ color: 'var(--primary)' }} /> Counter Hotkeys:
          </span>
          <span><kbd style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: '3px', border: '1px solid var(--border)', fontSize: '0.72rem', fontFamily: 'monospace', fontWeight: 700 }}>A</kbd> Accept</span>
          <span><kbd style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: '3px', border: '1px solid var(--border)', fontSize: '0.72rem', fontFamily: 'monospace', fontWeight: 700 }}>R</kbd> Mark Ready</span>
          <span><kbd style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: '3px', border: '1px solid var(--border)', fontSize: '0.72rem', fontFamily: 'monospace', fontWeight: 700 }}>D</kbd> Dispense</span>
          <span><kbd style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: '3px', border: '1px solid var(--border)', fontSize: '0.72rem', fontFamily: 'monospace', fontWeight: 700 }}>/</kbd> Focus Search</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${soundEnabled ? 'btn-secondary' : 'btn-outline'}`}
            style={{ fontSize: '0.74rem', padding: '0.2rem 0.55rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            onClick={toggleSound}
            title="Toggle dispensary audio chime when new orders arrive"
          >
            <Icon name="bell" size={12} style={{ color: soundEnabled ? 'var(--primary)' : 'var(--text-muted)' }} />
            Chime: {soundEnabled ? 'ON' : 'MUTED'}
          </button>
          {soundEnabled && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.7rem', padding: '0.2rem 0.45rem' }}
              onClick={testSound}
              title="Test audio chime volume"
            >
              Test
            </button>
          )}
        </div>
      </div>

      {/* Kanban Board Columns Track */}
      <div className={`kanban-board kanban-cols-${visibleColumns.length}`}>
        {visibleColumns.map((col) => (
          <div className="kanban-col" key={col.id}>
            <div className="kanban-col-header">
              <div className="kanban-col-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Icon name={col.icon} size={15} style={{ color: col.color }} />
                <span style={{ fontSize: '0.88rem' }}>{col.title}</span>
              </div>
              <span className="kanban-col-badge">{col.orders.length}</span>
            </div>

            <div className="kanban-col-cards">
              {col.orders.length === 0 ? (
                <div className="kanban-empty-compact">
                  <span className="kanban-empty-icon">
                    <Icon name="sparkles" size={20} style={{ color: 'var(--text-muted)', opacity: 0.6 }} />
                  </span>
                  <span>No orders in this stage</span>
                </div>
              ) : (
                col.orders.map((ord) => {
                  const items = Array.isArray(ord.items)
                    ? ord.items
                    : (typeof ord.items === 'string'
                        ? (() => { try { return JSON.parse(ord.items); } catch { return []; } })()
                        : []);

                  return (
                    <div
                      className={`kanban-card ${isCompact ? 'kanban-card-compact' : ''}`}
                      key={ord.id}
                      style={isCompact ? { padding: '0.6rem 0.75rem', gap: '0.35rem' } : {}}
                    >
                      {/* Top Row: Order ID + Fulfillment Badge + Clinical Rx Badge */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'nowrap', minWidth: 0 }}>
                        <span className="kanban-card-id" style={{ fontSize: isCompact ? '0.78rem' : '0.84rem', letterSpacing: '0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                          {ord.order_number || `#${ord.id.substring(0, 8)}`}
                        </span>
                        <div style={{ display: 'flex', gap: '3px', alignItems: 'center', flexShrink: 0 }}>
                          <span className={`badge ${ord.fulfillment_type === 'PICKUP' ? 'badge-otc' : 'badge-likely'}`} style={{ fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '1px 5px' }}>
                            <Icon name={ord.fulfillment_type === 'PICKUP' ? 'store' : 'truck'} size={10} />
                            {ord.fulfillment_type === 'PICKUP' ? 'Pickup' : 'Delivery'}
                          </span>
                          {/* Option C: Clinical Rx Badge */}
                          {ord.requires_prescription && (
                            <span
                              className={`badge ${ord.prescription_status === 'APPROVED' ? 'badge-verified' : 'badge-out'}`}
                              style={{ fontSize: '0.64rem', display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '1px 4px' }}
                              title={ord.prescription_status === 'APPROVED' ? 'Prescription verified by pharmacist' : 'Prescription review required before dispensing'}
                            >
                              <Icon name={ord.prescription_status === 'APPROVED' ? 'shieldCheck' : 'shieldAlert'} size={10} />
                              {ord.prescription_status === 'APPROVED' ? 'Rx OK' : 'Rx Gate'}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* SLA Response Timer if in pending */}
                      {['PENDING', 'DRAFT'].includes(ord.status) && (
                        <div style={{ margin: '0.05rem 0' }}>
                          {renderSlaBadge(ord.created_at)}
                        </div>
                      )}

                      {/* Customer Row */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0.1rem 0' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                          <Icon name="user" size={11} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ord.customer_name || 'Customer'}</span>
                        </span>
                        {ord.customer_phone && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
                            <Icon name="phone" size={9} />
                            {ord.customer_phone}
                          </span>
                        )}
                      </div>

                      {!isCompact && ord.delivery_address && (
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '0.1rem 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Icon name="pin" size={11} style={{ flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ord.delivery_address}</span>
                        </div>
                      )}

                      {/* Ordered Medicines / Items List */}
                      {items.length > 0 && (
                        isCompact ? (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            <strong style={{ color: 'var(--text-main)' }}>{items.length} item{items.length === 1 ? '' : 's'}:</strong> {items.map((i) => `${i.display_name} (×${i.quantity})`).join(', ')}
                          </div>
                        ) : (
                          <div style={{ background: 'var(--card-alt)', borderRadius: 'var(--radius-sm)', padding: '0.35rem 0.55rem', margin: '0.2rem 0', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '0.66rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '3px', display: 'flex', justifyContent: 'space-between' }}>
                              <span>Ordered Items ({items.reduce((s, i) => s + Number(i.quantity || 1), 0)})</span>
                            </div>
                            {items.map((item, idx) => (
                              <div key={item.id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', padding: '1px 0' }}>
                                <span style={{ fontWeight: 600, color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                                  <Icon name="pill" size={11} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.display_name}</span>
                                </span>
                                <span style={{ color: 'var(--text-muted)', fontWeight: 800, fontSize: '0.74rem', marginLeft: '6px', flexShrink: 0 }}>
                                  ×{item.quantity}
                                </span>
                              </div>
                            ))}
                          </div>
                        )
                      )}

                      {/* Price & Payment Row + Reconcile Cash button */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.15rem 0', flexWrap: 'wrap', gap: '0.25rem' }}>
                        <div className="kanban-card-price" style={{ fontSize: isCompact ? '0.88rem' : '0.98rem' }}>
                          GHS {(Number(ord.total_minor || 0) / 100).toFixed(2)}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span className={`badge ${ord.payment_status === 'SUCCESS' ? 'badge-verified' : 'badge-uncertain'}`} style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            {ord.payment_status === 'SUCCESS' ? (
                              <><Icon name="creditCard" size={10} /> Paid</>
                            ) : (
                              <><Icon name="banknote" size={10} /> Pay at Counter</>
                            )}
                          </span>

                          {/* Option B: Counter Payment Reconcile */}
                          {ord.payment_status !== 'SUCCESS' && !['CANCELLED', 'REJECTED', 'EXPIRED'].includes(ord.status) && (
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem', background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary-subtle)', fontWeight: 700 }}
                              onClick={() => onReconcilePayment && onReconcilePayment(ord.id)}
                              title="Reconcile / Collect cash payment at counter"
                            >
                              Collect Cash
                            </button>
                          )}
                        </div>
                      </div>

                      {/* FEFO Shelf Batch Pick Suggestion */}
                      {!isCompact && ['PENDING', 'DRAFT', 'ACCEPTED', 'PROCESSING'].includes(ord.status) && (
                        <div style={{ fontSize: '0.72rem', background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary-subtle)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-sm)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Icon name="package" size={11} style={{ flexShrink: 0 }} />
                          <span><strong>FEFO Pick:</strong> Shelf Bay A2 · Oldest unexpired batch</span>
                        </div>
                      )}

                      {/* Customer Note if present */}
                      {!isCompact && ord.customer_note && (
                        <div style={{ fontSize: '0.72rem', fontStyle: 'italic', color: 'var(--text-muted)', background: 'var(--card-alt)', padding: '0.25rem 0.45rem', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Icon name="fileText" size={11} style={{ flexShrink: 0 }} />
                          <span>"{ord.customer_note}"</span>
                        </div>
                      )}

                      {/* Rejection/Cancellation reason if applicable */}
                      {['REJECTED', 'CANCELLED', 'EXPIRED'].includes(ord.status) && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--destructive-text)', background: 'var(--destructive-bg)', padding: '0.3rem 0.45rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--destructive-border)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Icon name="xCircle" size={11} style={{ flexShrink: 0 }} />
                          <div>
                            <strong>{ord.status === 'REJECTED' ? 'Declined' : ord.status === 'EXPIRED' ? 'Expired' : 'Cancelled'}:</strong> {ord.rejection_reason || 'Order not fulfilled'}
                          </div>
                        </div>
                      )}

                      {/* Actions row for this card */}
                      <div className="kanban-card-actions" style={{ display: 'flex', gap: '0.3rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                        {/* Option B: Print Pick Slip button */}
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.72rem', padding: '0.25rem 0.5rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                          onClick={() => onPrintPickSlip && onPrintPickSlip(ord)}
                          title="Print Pick Slip / Handover Receipt"
                        >
                          <Icon name="printer" size={11} /> Slip
                        </button>

                        {['PENDING', 'DRAFT'].includes(ord.status) && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1, fontSize: '0.76rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                              onClick={() => onAccept(ord.id)}
                              title="Accept & Reserve (or press 'A')"
                            >
                              <Icon name="check" size={12} /> Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: '0.76rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                              onClick={() => onReject(ord.id)}
                              title="Decline Order"
                            >
                              <Icon name="x" size={12} />
                            </button>
                          </>
                        )}

                        {['ACCEPTED', 'PROCESSING'].includes(ord.status) && ord.fulfillment_type === 'PICKUP' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ flex: 1, fontSize: '0.74rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                              onClick={() => handleSafeStatusTransition(ord, 'READY')}
                              title="Mark Ready (or press 'R')"
                            >
                              <Icon name="package" size={12} /> Ready
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1, fontSize: '0.74rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                              onClick={() => handleSafeStatusTransition(ord, 'COMPLETED')}
                            >
                              <Icon name="check" size={12} /> Dispense
                            </button>
                          </>
                        )}

                        {['ACCEPTED', 'PROCESSING'].includes(ord.status) && ord.fulfillment_type === 'DELIVERY' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1, fontSize: '0.74rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                              onClick={() => handleSafeStatusTransition(ord, 'OUT_FOR_DELIVERY')}
                            >
                              <Icon name="truck" size={12} /> Dispatch
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ fontSize: '0.74rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                              onClick={() => handleSafeStatusTransition(ord, 'COMPLETED')}
                            >
                              <Icon name="check" size={12} /> Done
                            </button>
                          </>
                        )}

                        {ord.status === 'READY' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1, fontSize: '0.76rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                            onClick={() => handleSafeStatusTransition(ord, 'COMPLETED')}
                            title="Confirm Customer Handover (or press 'D')"
                          >
                            <Icon name="checkCircle" size={12} /> Confirm Handover
                          </button>
                        )}

                        {ord.status === 'OUT_FOR_DELIVERY' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1, fontSize: '0.76rem', padding: '0.3rem 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                            onClick={() => handleSafeStatusTransition(ord, 'COMPLETED')}
                            title="Confirm Delivery Received (or press 'D')"
                          >
                            <Icon name="checkCircle" size={12} /> Confirm Delivered
                          </button>
                        )}

                        {ord.status === 'COMPLETED' && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '2px 0' }}>
                            <Icon name="checkCheck" size={13} /> Dispensed & Fulfilled
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Option C: Clinical Safety Gate Intercept Modal */}
      {safetyGateOrder && (
        <div className="modal-backdrop" onClick={() => setSafetyGateOrder(null)} style={{ zIndex: 1200 }}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '480px', padding: '1.75rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#dc2626', marginBottom: '1rem' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name="shieldAlert" size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 900, margin: 0 }}>Clinical Prescription Gate</h3>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>FDA Ghana & Pharmacy Council Safety Protocol</span>
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--text-main)', margin: '0 0 1rem 0' }}>
              Order <strong>{safetyGateOrder.order_number}</strong> contains prescription medications that require verified pharmacist approval before dispensing or marking ready for customer handover.
            </p>

            <div style={{ background: 'var(--card-alt)', borderRadius: 'var(--radius-md)', padding: '0.75rem', marginBottom: '1.25rem', border: '1px solid var(--border)', fontSize: '0.8rem' }}>
              <div><strong>Status: </strong> {safetyGateOrder.prescription_status === 'PENDING' ? 'Prescription uploaded, pending pharmacist review.' : 'No approved prescription found.'}</div>
              <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>Customer: {safetyGateOrder.customer_name} ({safetyGateOrder.customer_phone || 'No phone'})</div>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSafetyGateOrder(null)}
              >
                Cancel
              </button>
              {safetyGateOrder.prescription_id ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  onClick={() => {
                    const rxId = safetyGateOrder.prescription_id;
                    setSafetyGateOrder(null);
                    if (onReviewPrescription) onReviewPrescription(rxId);
                  }}
                >
                  <Icon name="prescription" size={13} /> Open Review Workspace
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    alert(`Please ask customer ${safetyGateOrder.customer_name} to upload their prescription via PharmaLink or present a physical slip at the counter.`);
                    setSafetyGateOrder(null);
                  }}
                >
                  Request Prescription
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default KanbanOrderBoard;
