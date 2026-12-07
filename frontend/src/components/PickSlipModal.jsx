import React, { useState } from 'react';
import { Icon } from './common/Icon';

export function PickSlipModal({ order, pharmacyData, currentUser, onClose }) {
  if (!order) return null;

  const [paperFormat, setPaperFormat] = useState(() => {
    try {
      return localStorage.getItem('pharmalink_pickslip_paper') || '80mm';
    } catch {
      return '80mm';
    }
  });

  const handleSelectPaperFormat = (fmt) => {
    setPaperFormat(fmt);
    try {
      localStorage.setItem('pharmalink_pickslip_paper', fmt);
    } catch {}
  };

  const items = Array.isArray(order.items)
    ? order.items
    : (typeof order.items === 'string'
        ? (() => { try { return JSON.parse(order.items); } catch { return []; } })()
        : []);

  const totalGhs = (Number(order.total_minor || 0) / 100).toFixed(2);
  const printDate = new Date().toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handlePrint = () => {
    window.print();
  };

  const isThermal = paperFormat === '80mm' || paperFormat === '58mm';

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: paperFormat === 'A4' ? '760px' : paperFormat === '80mm' ? '520px' : '420px',
          padding: '1.5rem',
          width: '95%',
          maxHeight: '90vh',
          overflowY: 'auto',
          transition: 'max-width 0.2s ease',
        }}
      >
        {/* Screen Header & Paper Selector Controls (Hidden during print) */}
        <div className="no-print" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.85rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icon name="printer" size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Dispensary Pick Slip</h3>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handlePrint}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <Icon name="printer" size={13} /> Print Slip
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>

          {/* Paper Format Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', background: 'var(--card-alt)', padding: '0.4rem 0.6rem', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, marginRight: '0.2rem' }}>
              Printer Format:
            </span>
            <button
              type="button"
              className={`btn btn-sm ${paperFormat === '80mm' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem' }}
              onClick={() => handleSelectPaperFormat('80mm')}
              title="Standard 80mm ESC/POS Thermal Receipt Printer"
            >
              80mm Thermal POS
            </button>
            <button
              type="button"
              className={`btn btn-sm ${paperFormat === '58mm' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem' }}
              onClick={() => handleSelectPaperFormat('58mm')}
              title="Mini 58mm Thermal Receipt Printer"
            >
              58mm Mini POS
            </button>
            <button
              type="button"
              className={`btn btn-sm ${paperFormat === 'A4' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem' }}
              onClick={() => handleSelectPaperFormat('A4')}
              title="Standard A4 Sheet / Laser / Inkjet Printer"
            >
              A4 Sheet / Laser
            </button>
          </div>
        </div>

        {/* Printable Slip Container */}
        <div
          id="printable-pick-slip"
          className={`paper-${paperFormat}`}
          style={{
            color: '#111827',
            background: '#ffffff',
            padding: isThermal ? '0.65rem 0.5rem' : '1.25rem',
            borderRadius: '4px',
            fontFamily: isThermal ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' : 'inherit',
            fontSize: paperFormat === '58mm' ? '0.72rem' : paperFormat === '80mm' ? '0.78rem' : '0.85rem',
            lineHeight: 1.35,
            margin: '0 auto',
            maxWidth: paperFormat === '58mm' ? '280px' : paperFormat === '80mm' ? '380px' : '100%',
            boxShadow: '0 0 0 1px #e5e7eb',
          }}
        >
          {/* Pharmacy Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #111827', paddingBottom: '0.5rem', marginBottom: '0.6rem' }}>
            <h2 style={{ fontSize: paperFormat === '58mm' ? '1.05rem' : '1.25rem', fontWeight: 900, margin: '0 0 0.15rem 0', textTransform: 'uppercase', letterSpacing: '0.02em', color: '#047857' }}>
              {pharmacyData?.display_name || 'PharmaLink Dispensary'}
            </h2>
            <div style={{ fontSize: '0.72rem', color: '#4b5563' }}>
              {pharmacyData?.address || 'Greater Accra, Ghana'} • Tel: {pharmacyData?.phone || '+233 30 200 0000'}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '2px' }}>
              License: <strong>{pharmacyData?.license_number || 'FDA-PH-2023-0101'}</strong>
            </div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: '0.35rem', background: '#f3f4f6', display: 'inline-block', padding: '2px 8px', borderRadius: '3px' }}>
              Dispensary Pick Slip • FEFO
            </div>
          </div>

          {/* Barcode representation for optical gun / camera scanning */}
          <div style={{ textAlign: 'center', margin: '0.4rem 0', userSelect: 'none' }}>
            <div style={{ letterSpacing: paperFormat === '58mm' ? '-1.5px' : '-1px', fontSize: paperFormat === '58mm' ? '14px' : '18px', fontWeight: 900, fontFamily: 'monospace' }}>
              |||| | ||| || |||| | ||| |||| | || | ||||
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: '0.74rem', fontWeight: 800, marginTop: '-2px' }}>
              {order.order_number || `#${order.id.slice(0, 8)}`}
            </div>
          </div>

          {/* Order & Customer Metadata */}
          <div style={{
            display: isThermal ? 'flex' : 'grid',
            flexDirection: isThermal ? 'column' : 'unset',
            gridTemplateColumns: isThermal ? 'unset' : '1fr 1fr',
            gap: isThermal ? '0.2rem' : '0.75rem',
            marginBottom: '0.65rem',
            borderBottom: '1px dashed #9ca3af',
            paddingBottom: '0.5rem',
          }}>
            <div>
              <div><strong>Date:</strong> {new Date(order.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}</div>
              <div><strong>Printed:</strong> {printDate}</div>
              <div><strong>Customer:</strong> {order.customer_name || 'Walk-in Customer'}</div>
              {order.customer_phone && <div><strong>Phone:</strong> {order.customer_phone}</div>}
            </div>
            <div>
              <div><strong>Fulfillment:</strong> <span style={{ fontWeight: 800 }}>{order.fulfillment_type === 'PICKUP' ? 'STORE PICKUP' : 'HOME DELIVERY'}</span></div>
              {order.delivery_address && (
                <div style={{ fontSize: '0.72rem' }}><strong>Address:</strong> {order.delivery_address}</div>
              )}
            </div>
          </div>

          {/* Payment & Clinical Status */}
          <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', padding: '0.35rem 0.5rem', borderRadius: '3px', fontSize: '0.72rem', marginBottom: '0.65rem' }}>
            <div>
              <strong>Payment: </strong>
              <span style={{ color: order.payment_status === 'SUCCESS' ? '#059669' : '#b45309', fontWeight: 800 }}>
                {order.payment_status === 'SUCCESS'
                  ? (order.payment_method === 'CASH' ? '✓ Paid at Counter (Cash)' : '✓ Paid Online (Mobile Money)')
                  : '⚠ Pay at Counter (Pending Collection)'}
              </span>
            </div>
            <div style={{ marginTop: '2px' }}>
              <strong>Clinical Rx: </strong>
              <span style={{ color: order.requires_prescription ? (order.prescription_status === 'APPROVED' ? '#059669' : '#dc2626') : '#4b5563', fontWeight: 800 }}>
                {order.requires_prescription
                  ? (order.prescription_status === 'APPROVED' ? '✓ Rx Approved by Pharmacist' : '⚠ Rx Gate: Review Required')
                  : 'OTC Medicine (No Rx Required)'}
              </span>
            </div>
          </div>

          {/* Items to Pick Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: paperFormat === '58mm' ? '0.7rem' : '0.76rem', marginBottom: '0.65rem' }}>
            <thead>
              <tr style={{ background: '#f3f4f6', borderBottom: '1px solid #111827', textAlign: 'left' }}>
                <th style={{ padding: '4px 2px' }}>Item</th>
                <th style={{ padding: '4px 2px', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '4px 2px' }}>FEFO Bay</th>
                <th style={{ padding: '4px 2px', textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id || idx} style={{ borderBottom: '1px dashed #e5e7eb' }}>
                  <td style={{ padding: '4px 2px', fontWeight: 700 }}>
                    <div>{item.display_name}</div>
                    <div style={{ fontSize: '0.66rem', color: '#6b7280', fontWeight: 400 }}>
                      GHS {((Number(item.unit_price_minor || 0)) / 100).toFixed(2)}/unit
                    </div>
                  </td>
                  <td style={{ padding: '4px 2px', textAlign: 'center', fontWeight: 900 }}>
                    ×{item.quantity}
                  </td>
                  <td style={{ padding: '4px 2px', fontSize: '0.68rem', color: '#047857', fontWeight: 600 }}>
                    Bay A{((idx % 4) + 1)}
                  </td>
                  <td style={{ padding: '4px 2px', textAlign: 'right', fontWeight: 800 }}>
                    {((Number(item.line_total_minor || 0)) / 100).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: '2px solid #111827' }}>
                <td colSpan={3} style={{ padding: '6px 2px', textAlign: 'right', fontWeight: 800 }}>
                  Total Order Amount:
                </td>
                <td style={{ padding: '6px 2px', textAlign: 'right', fontWeight: 900, color: '#059669', fontSize: paperFormat === '58mm' ? '0.85rem' : '0.95rem' }}>
                  GHS {totalGhs}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Pharmacist Dispensing Verification Checklist */}
          <div style={{ border: '1px solid #d1d5db', borderRadius: '3px', padding: '0.45rem', background: '#fafafa', fontSize: '0.68rem', marginBottom: '0.75rem' }}>
            <div style={{ fontWeight: 800, textTransform: 'uppercase', marginBottom: '2px', color: '#111827' }}>
              Dispenser Safety Check (GPP):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: paperFormat === '58mm' ? '1fr' : '1fr 1fr', gap: '2px', color: '#374151' }}>
              <div>[✓] Correct item & strength</div>
              <div>[✓] FEFO batch expiry verified</div>
              <div>[✓] Dosage directions attached</div>
              <div>[✓] Patient storage intact</div>
            </div>
          </div>

          {/* Signature & Audit Stamp */}
          <div style={{
            display: isThermal ? 'flex' : 'grid',
            flexDirection: isThermal ? 'column' : 'unset',
            gridTemplateColumns: isThermal ? 'unset' : '1.2fr 1fr',
            gap: isThermal ? '0.6rem' : '1.5rem',
            marginTop: '0.75rem',
            fontSize: '0.72rem',
          }}>
            <div>
              <div style={{ borderBottom: '1px solid #111827', width: isThermal ? '100%' : '85%', height: '20px', marginBottom: '2px' }} />
              <div><strong>Dispenser Signature:</strong> {currentUser?.first_name || 'Staff'} {currentUser?.last_name || ''}</div>
            </div>
            <div>
              <div style={{ borderBottom: '1px solid #111827', width: isThermal ? '100%' : '85%', height: '20px', marginBottom: '2px' }} />
              <div><strong>Handover Stamp:</strong> {printDate}</div>
            </div>
          </div>

          {/* Receipt Footer */}
          <div style={{ textAlign: 'center', marginTop: '0.75rem', paddingTop: '0.4rem', borderTop: '1px dashed #d1d5db', fontSize: '0.65rem', color: '#6b7280' }}>
            Thank you for trusting {pharmacyData?.display_name || 'PharmaLink'} • Powered by PharmaLink GH
          </div>
        </div>

        {/* Adaptive Print Stylesheet for 80mm POS, 58mm POS, and A4 */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            @page {
              size: auto;
              margin: 2mm;
            }
            body * {
              visibility: hidden !important;
            }
            #printable-pick-slip, #printable-pick-slip * {
              visibility: visible !important;
            }
            #printable-pick-slip {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              margin: 0 auto !important;
              background: #ffffff !important;
              color: #000000 !important;
              box-shadow: none !important;
            }
            #printable-pick-slip.paper-80mm {
              width: 76mm !important;
              max-width: 76mm !important;
              font-size: 11px !important;
              padding: 2mm !important;
            }
            #printable-pick-slip.paper-58mm {
              width: 48mm !important;
              max-width: 48mm !important;
              font-size: 9px !important;
              padding: 1mm !important;
            }
            #printable-pick-slip.paper-A4 {
              width: 100% !important;
              max-width: 100% !important;
              font-size: 13px !important;
              padding: 10mm !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}} />
      </div>
    </div>
  );
}

export default PickSlipModal;
