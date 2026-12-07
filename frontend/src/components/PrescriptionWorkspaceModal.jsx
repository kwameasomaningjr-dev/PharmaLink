import React, { useState, useEffect } from 'react';
import { Icon } from './common/Icon';

export function PrescriptionWorkspaceModal({ prescription, isOpen, onClose, onReview, onViewFile, isLoading = false }) {
  useEffect(() => {
    if (!isOpen || !prescription) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, prescription, onClose, isLoading]);

  if (!isOpen) return null;

  // Skeleton loading state
  if (isLoading) {
    return (
      <div className="modal-overlay">
        <div className="modal-card skeleton-card" role="dialog" aria-modal="true" aria-labelledby="rx-workspace-modal-title" style={{ maxWidth: '960px', width: '95%' }}>
          <div className="modal-header" style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
            <div className="skeleton-title" style={{ width: '50%' }} />
            <div className="skeleton-text" style={{ width: '70%', marginTop: '0.5rem' }} />
          </div>
          <div className="modal-body" style={{ padding: '1rem 1.25rem' }}>
            <div className="rx-workspace-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {/* Left pane skeleton */}
              <div>
                <div className="skeleton skeleton-card" style={{ height: '40px', marginBottom: '0.5rem' }} />
                <div className="skeleton skeleton-card" style={{ height: '400px' }} />
              </div>
              {/* Right pane skeleton */}
              <div>
                <div className="skeleton skeleton-card" style={{ height: '40px', marginBottom: '0.65rem' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div className="skeleton skeleton-text" style={{ width: '80%', height: '24px' }} />
                  <div className="skeleton skeleton-text" style={{ width: '80%', height: '24px' }} />
                  <div className="skeleton skeleton-text" style={{ width: '80%', height: '24px' }} />
                  <div className="skeleton skeleton-text" style={{ width: '80%', height: '24px' }} />
                </div>
                <div className="skeleton skeleton-text" style={{ width: '100%', height: '80px', marginTop: '1rem', marginBottom: '1rem' }} />
                <div className="skeleton skeleton-button" style={{ width: '100%', marginBottom: '0.5rem' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div className="skeleton skeleton-button" style={{ width: '100%' }} />
                  <div className="skeleton skeleton-button" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!prescription) return null;

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [reviewNote, setReviewNote] = useState('');
  const [pharmacistChecks, setPharmacistChecks] = useState({
    nameMatch: true,
    signatureVerified: true,
    dosageValid: true,
    noInteractions: true,
  });

  const allChecksPassed = Object.values(pharmacistChecks).every(Boolean);

  const handleAction = (status) => {
    onReview(prescription.id, status, reviewNote);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rx-workspace-modal-title"
        style={{ maxWidth: '960px', width: '95%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icon name="microscope" size={20} style={{ color: 'var(--primary)' }} />
              <h3 id="rx-workspace-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>
                Pharmacist Prescription Review Workspace
              </h3>
              <span className="badge badge-rx" style={{ fontSize: '0.72rem' }}>Ghana Pharmacy Council Standard</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
              Prescription #{prescription.id.substring(0, 8)} · Patient: <strong>{prescription.customer_first_name || 'Customer'} {prescription.customer_last_name || ''}</strong>
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close prescription review workspace">&times;</button>
        </div>

        <div className="modal-body">
          <div className="rx-workspace-split">
            {/* LEFT PANE: Document / Image Preview & Controls */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>Uploaded Prescription Document</span>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.2rem 0.5rem' }}
                    onClick={() => setZoom(z => Math.max(0.7, z - 0.2))}
                    title="Zoom out"
                  >
                    <Icon name="zoomOut" size={16} />
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.2rem 0.5rem' }}
                    onClick={() => setZoom(z => Math.min(2.5, z + 0.2))}
                    title="Zoom in"
                  >
                    <Icon name="zoomIn" size={16} />
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.2rem 0.5rem' }}
                    onClick={() => setRotation(r => (r + 90) % 360)}
                    title="Rotate 90deg"
                  >
                    <Icon name="rotateCcw" size={16} />
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ padding: '0.2rem 0.5rem' }}
                    onClick={() => onViewFile(prescription.id)}
                    title="Open original file in new tab"
                  >
                    <Icon name="externalLink" size={16} />
                    <span style={{ marginLeft: '0.25rem' }}>Open File</span>
                  </button>
                </div>
              </div>

              <div className="rx-preview-pane">
                <div style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  transition: 'transform 0.2s ease-in-out',
                  textAlign: 'center',
                  padding: '1rem'
                }}>
                  <div style={{ fontSize: '4rem', marginBottom: '0.5rem' }}>
                    <Icon name="fileText" size={64} style={{ color: 'var(--primary)' }} />
                  </div>
                  <div style={{ color: '#f8fafc', fontSize: '0.9rem', fontWeight: 700 }}>
                    Prescription Document Attached
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                    Click "Open File" above to view high-res medical document
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PANE: Clinical Verification Checklist & Actions */}
            <div>
              <div style={{ background: 'var(--card-alt)', padding: '1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginBottom: '1rem' }}>
                <h4 style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Icon name="clipboardCheck" size={18} style={{ color: 'var(--primary)' }} />
                  Dispensing Pharmacist Checklist
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }}>
                  <label className="form-checkbox-label" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={pharmacistChecks.nameMatch}
                      onChange={(e) => setPharmacistChecks({ ...pharmacistChecks, nameMatch: e.target.checked })}
                    />
                    <span>Patient name & details match order</span>
                  </label>
                  <label className="form-checkbox-label" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={pharmacistChecks.signatureVerified}
                      onChange={(e) => setPharmacistChecks({ ...pharmacistChecks, signatureVerified: e.target.checked })}
                    />
                    <span>Registered Doctor stamp & signature verified</span>
                  </label>
                  <label className="form-checkbox-label" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={pharmacistChecks.dosageValid}
                      onChange={(e) => setPharmacistChecks({ ...pharmacistChecks, dosageValid: e.target.checked })}
                    />
                    <span>Prescribed dosage & quantity within safe limits</span>
                  </label>
                  <label className="form-checkbox-label" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={pharmacistChecks.noInteractions}
                      onChange={(e) => setPharmacistChecks({ ...pharmacistChecks, noInteractions: e.target.checked })}
                    />
                    <span>No adverse drug-drug interactions detected</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Pharmacist Clinical Notes / Instructions</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="e.g. Verified by Pharmacist Boateng. Take 1 tablet after meals twice daily for 5 days."
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  style={{ fontSize: '0.85rem' }}
                />
              </div>

              {/* Review Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                <button
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    fontWeight: 800,
                  }}
                  onClick={() => handleAction('APPROVED')}
                  disabled={!allChecksPassed}
                >
                  <Icon name="check" size={18} style={{ marginRight: '0.5rem' }} />
                  Approve & Authorize Dispensing
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '0.65rem' }}
                    onClick={() => handleAction('CLARIFICATION_REQUIRED')}
                  >
                    <Icon name="helpCircle" size={16} style={{ marginRight: '0.35rem' }} />
                    Request Patient Clarification
                  </button>
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ padding: '0.65rem', color: 'var(--destructive)' }}
                    onClick={() => handleAction('REJECTED')}
                  >
                    <Icon name="xCircle" size={16} style={{ marginRight: '0.35rem' }} />
                    Reject Prescription
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
