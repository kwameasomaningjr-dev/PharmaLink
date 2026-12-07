import React, { useState } from 'react';
import { Icon } from './common/Icon';

export function SearchAssistantWidget({ onSelectMedicine, onViewAllResults }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Akwaaba! I\'m Ama, your GH PharmaLink Medicine Finder. Tell me what you need and your area — e.g. "Paracetamol in Tema" or "Amoxicillin in East Legon".',
      results: [],
    },
  ]);

  const sendQuery = async (text) => {
    const clean = text.trim();
    if (!clean || isLoading) return;

    setMessages((prev) => [...prev, { role: 'user', text: clean, results: [] }]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/v1/assistant/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data.data) {
        throw new Error(data.error?.message || 'Could not search right now.');
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.data.reply,
          query: data.data.query,
          results: data.data.results || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.message || 'Search assistant is unavailable right now.',
          results: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="assistant-widget-root">
      {isOpen && (
        <div className="assistant-panel" role="dialog" aria-label="Medicine Search Assistant">
          <div className="assistant-panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Icon name="search" size={16} />
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block', lineHeight: 1.2 }}>Ama • Medicine Finder</strong>
                <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>Stock & pharmacy search (not medical advice)</span>
              </div>
            </div>
            <button
              type="button"
              className="modal-close"
              style={{ width: '28px', height: '28px', fontSize: '1.1rem' }}
              onClick={() => setIsOpen(false)}
              aria-label="Close Medicine Finder"
            >
              &times;
            </button>
          </div>

          <div className="assistant-panel-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`assistant-msg ${msg.role}`}>
                <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.45 }}>{msg.text}</p>
                {msg.results && msg.results.length > 0 && (
                  <div className="assistant-results-list">
                    {msg.results.map((item) => (
                      <button
                        key={`${item.medicine.id}-${item.pharmacy.id}`}
                        type="button"
                        className="assistant-result-card"
                        onClick={() => {
                          setIsOpen(false);
                          if (onSelectMedicine) onSelectMedicine(item);
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                          <strong style={{ fontSize: '0.8rem' }}>{item.medicine.generic_name}</strong>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)' }}>
                            {item.price?.formatted || `GHS ${((item.price?.unit_price_minor || 0) / 100).toFixed(2)}`}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '2px', textAlign: 'left' }}>
                          {item.pharmacy.display_name} • {item.pharmacy.city} ({item.customer_status})
                        </div>
                      </button>
                    ))}
                    {msg.query && onViewAllResults && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ width: '100%', marginTop: '0.25rem' }}
                        onClick={() => {
                          setIsOpen(false);
                          onViewAllResults(msg.query);
                        }}
                      >
                        View all results for &ldquo;{msg.query}&rdquo;
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="assistant-msg assistant">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Checking pharmacy stock…</span>
              </div>
            )}
          </div>

          <div className="assistant-quick-chips">
            {['Paracetamol in Tema', 'Coartem in Accra', 'ORS delivery'].map((q) => (
              <button key={q} type="button" className="query-chip" onClick={() => sendQuery(q)}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="assistant-panel-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Paracetamol in Tema..."
              aria-label="Ask Medicine Finder"
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={isLoading}>
              Find
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="assistant-fab"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Open Medicine Finder Assistant"
        title="Find medicine stock"
      >
        <Icon name="search" size={18} />
        <span>Ask Ama</span>
      </button>
    </div>
  );
}
