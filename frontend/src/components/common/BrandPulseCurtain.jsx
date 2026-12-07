import React, { useEffect, useState } from 'react';

export function BrandPulseCurtain() {
  const [phase, setPhase] = useState(() => {
    try {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return 'done';
      }
      return sessionStorage.getItem('pharmalink_curtain_played') ? 'done' : 'pulse';
    } catch {
      return 'done';
    }
  });

  useEffect(() => {
    if (phase === 'done') return;

    const liftTimer = setTimeout(() => setPhase('lift'), 1750);
    const doneTimer = setTimeout(() => {
      setPhase('done');
      try {
        sessionStorage.setItem('pharmalink_curtain_played', 'true');
      } catch {}
    }, 2200);

    return () => {
      clearTimeout(liftTimer);
      clearTimeout(doneTimer);
    };
  }, [phase === 'done']);

  if (phase === 'done') return null;

  return (
    <div
      className={`brand-curtain ${phase === 'lift' ? 'is-lifting' : ''}`}
      aria-hidden="true"
    >
      <div className="brand-curtain-inner">
        <div className="brand-curtain-logo">
          <img src="/logo.png" alt="GH PharmaLink" />
        </div>
        <span className="brand-curtain-name">GH PharmaLink</span>
      </div>
    </div>
  );
}
