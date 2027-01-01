import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';
import { Spinner } from './UiFeedback';

/**
 * Shared Customer Reviews & Ratings panel for Food, Mart, and Print partner portals.
 * Displays who rated, which order & products were rated, average rating, and custom reply.
 */
export default function PartnerReviewsPanel({ storeId = '', vertical = '', onNotify }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingId, setReplyingId] = useState('');

  useEffect(() => {
    setLoading(true);
    const qs = storeId
      ? `storeId=${encodeURIComponent(storeId)}`
      : `vertical=${encodeURIComponent(vertical)}`;
    fetch(`${API_BASE}/api/v1/reviews?${qs}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.reviews)) setReviews(d.reviews);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [storeId, vertical]);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
    : '—';

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ fontWeight: 600, margin: 0 }}>Customer Ratings &amp; Reviews ({reviews.length})</h3>
          <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
            Verified ratings by order, customer &amp; items ordered
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            className="pill pill-green"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5 }}
          >
            <Star size={12} fill="currentColor" /> {avgRating} Avg
          </span>
          <span className="pill pill-blue">Live MongoDB</span>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 20, color: '#64748b', fontSize: 13 }}>Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13, border: '1px dashed #cbd5e1', borderRadius: 12 }}>
          No customer reviews yet. Ratings submitted from the customer app will appear here with order &amp; product details.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {reviews.map((r) => (
            <div key={r.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 12, background: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 13.5 }}>{r.customer || 'Customer'}</strong>
                    {r.customerPhone && (
                      <span style={{ fontSize: 11.5, color: '#64748b', fontFamily: 'monospace' }}>
                        {r.customerPhone}
                      </span>
                    )}
                    {r.orderId && (
                      <span className="pill pill-blue" style={{ fontSize: 10.5 }}>
                        Order #{r.orderId}
                      </span>
                    )}
                  </div>
                  {r.itemsSummary && (
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                      <strong>Items:</strong> {r.itemsSummary}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                  <span className="pill pill-green" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {r.rating} ★
                  </span>
                  {r.createdAt && (
                    <span style={{ fontSize: 10.5, color: '#94a3b8' }}>
                      {new Date(r.createdAt).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              <p style={{ fontSize: 13, margin: '8px 0 0', color: '#0f172a', lineHeight: 1.45 }}>
                {r.comment}
              </p>

              {r.reply ? (
                <div style={{ fontSize: 12, color: '#15803d', fontWeight: 600, background: '#f0fdf4', padding: '7px 10px', borderRadius: 8, marginTop: 10 }}>
                  Your Reply: {r.reply}
                </div>
              ) : (
                <form
                  style={{ display: 'flex', gap: 8, marginTop: 10 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const msg = (replyDrafts[r.id] || '').trim();
                    if (!msg || replyingId) return;
                    setReplyingId(r.id);
                    try {
                      const res = await fetch(`${API_BASE}/api/v1/reviews/${encodeURIComponent(r.id)}/reply`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ reply: msg }),
                      }).then((x) => x.json()).catch(() => null);
                      if (res?.ok && res.review) {
                        setReviews((p) => p.map((x) => (x.id === r.id ? res.review : x)));
                        setReplyDrafts((d) => ({ ...d, [r.id]: '' }));
                        onNotify?.('Custom reply posted');
                      }
                    } finally {
                      setReplyingId('');
                    }
                  }}
                >
                  <input
                    className="input"
                    style={{ flex: 1, fontSize: 12.5 }}
                    placeholder="Write custom reply to customer..."
                    value={replyDrafts[r.id] || ''}
                    onChange={(e) => setReplyDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                    required
                  />
                  <button type="submit" className="btn btn-primary" disabled={replyingId === r.id}>
                    {replyingId === r.id && <Spinner size={13} />}
                    {replyingId === r.id ? 'Sending...' : 'Send Reply'}
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
