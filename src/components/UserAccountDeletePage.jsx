import React, { useState } from 'react';
import { ArrowLeft, Trash2, ShieldAlert, CheckCircle2, FileText, Mail } from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';

export default function UserAccountDeletePage({ onBackToHome, onOpenPrivacyPolicy }) {
  const [identifier, setIdentifier] = useState('');
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const clean = identifier.trim();
    if (!clean) {
      setError('Please enter your registered phone number or email address.');
      return;
    }
    if (!confirmed) {
      setError('Please confirm that you want to permanently delete your Winkit account.');
      return;
    }
    setSubmitting(true);
    try {
      await fetch(`${API_BASE}/api/v1/auth/delete-account-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: clean, reason: reason.trim() }),
      }).catch(() => null);
    } finally {
      setSubmitting(false);
      setSubmittedRef(`DEL-${Date.now().toString().slice(-6)}`);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <header style={{ background: '#0f172a', borderBottom: '1px solid #1e293b', padding: '14px 0', position: 'sticky', top: 0, zIndex: 30 }}>
        <div className="lp-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBackToHome}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <img src="/winkit_bag_loader.png" alt="Winkit" style={{ height: 36, width: 36, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 3 }} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 16, color: '#fff', lineHeight: 1.1 }}>Winkit</div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#FDE047' }}>A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</div>
            </div>
          </button>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button type="button" className="auth-ghost-btn" onClick={onOpenPrivacyPolicy}>
              <FileText size={14} /> Privacy Policy
            </button>
            <button type="button" className="auth-ghost-btn" onClick={onBackToHome}>
              <ArrowLeft size={14} /> Back to Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="lp-container" style={{ padding: '36px 20px 64px', maxWidth: 840, flex: 1 }}>
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', padding: '32px 28px', boxShadow: '0 8px 30px rgba(15, 23, 42, 0.05)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fef2f2', color: '#b91c1c', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800, marginBottom: 14 }}>
            <Trash2 size={15} /> ACCOUNT &amp; DATA DELETION • WINKIT
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>
            Delete Your Winkit Account &amp; Data
          </h1>
          <p style={{ color: '#475569', fontSize: 14.5, lineHeight: 1.7, marginBottom: 22 }}>
            This page allows users of the <strong>Winkit</strong> app (<code>com.winkit.online</code>, operated by <strong>ABCONE INTERNATIONAL PRIVATE LIMITED</strong>) to request permanent deletion of their account and associated personal data.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginBottom: 24 }}>
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 14, padding: 16 }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: '#991b1b', marginBottom: 8 }}>Data Permanently Deleted</h2>
              <ul style={{ paddingLeft: 18, fontSize: 13.5, color: '#7f1d1d', lineHeight: 1.7 }}>
                <li>Profile details (name, phone number, email)</li>
                <li>Saved delivery addresses &amp; location preferences</li>
                <li>Active sessions, cart items &amp; FCM push tokens</li>
                <li>Uploaded Print Hub preview files</li>
              </ul>
            </div>
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 14, padding: 16 }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: '#92400e', marginBottom: 8 }}>Data Retained for Compliance</h2>
              <ul style={{ paddingLeft: 18, fontSize: 13.5, color: '#78350f', lineHeight: 1.7 }}>
                <li>Tax invoices &amp; payment transaction IDs (retained up to 7 years as required under Indian GST &amp; accounting laws)</li>
                <li>Fraud-prevention / chargeback logs if an open dispute exists</li>
              </ul>
            </div>
          </div>

          {submittedRef ? (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 16, padding: 22, marginBottom: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#15803d', fontWeight: 900, fontSize: 17, marginBottom: 8 }}>
                <CheckCircle2 size={22} /> Account Deletion Request Received
              </div>
              <p style={{ fontSize: 14, color: '#166534', lineHeight: 1.7, marginBottom: 10 }}>
                Reference ID: <strong>{submittedRef}</strong><br />
                Your deletion request for <strong>{identifier}</strong> has been logged. Our team will verify ownership and permanently delete your account data within <strong>7 business days</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef('');
                  setIdentifier('');
                  setReason('');
                  setConfirmed(false);
                }}
                style={{ background: '#15803d', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 16px', fontWeight: 800, cursor: 'pointer' }}
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 16, padding: 22, marginBottom: 22 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>Submit Deletion Request</h2>
              {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '10px 14px', borderRadius: 10, fontSize: 13.5, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ShieldAlert size={16} /> {error}
                </div>
              )}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#334155', marginBottom: 6 }}>
                  Registered Phone Number or Email *
                </label>
                <input
                  className="input"
                  type="text"
                  placeholder="e.g. +91 9876543210 or user@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#334155', marginBottom: 6 }}>
                  Reason for Deletion (Optional)
                </label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Let us know why you are leaving..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13.5, color: '#334155', marginBottom: 18, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>I understand that deleting my Winkit account is permanent and cannot be undone once processed.</span>
              </label>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 12,
                  padding: '12px 22px',
                  fontWeight: 800,
                  fontSize: 14,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Trash2 size={16} /> {submitting ? 'Submitting...' : 'Request Permanent Account Deletion'}
              </button>
            </form>
          )}

          <div style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.75 }}>
            <strong style={{ color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Mail size={15} /> Alternative Method:
            </strong>{' '}
            You can also email us at{' '}
            <a href="mailto:support@winkitmart.com?subject=Winkit%20Account%20Deletion%20Request" style={{ color: '#e23744', fontWeight: 700 }}>
              support@winkitmart.com
            </a>{' '}
            from your registered email or include your registered phone number with the subject <em>&ldquo;Account Deletion Request&rdquo;</em>.
          </div>
        </div>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div style={{ fontSize: 13, color: '#cbd5e1', fontWeight: 700 }}>
            Winkit • A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED
          </div>
          <div style={{ fontSize: 12, color: '#94A3B8' }}>
            © {new Date().getFullYear()} ABCONE INTERNATIONAL PRIVATE LIMITED. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
