import React, { useState } from 'react';
import {
  ArrowLeft,
  UtensilsCrossed,
  Store,
  Printer,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Lock,
  UserPlus,
  Building2,
  User,
  Mail,
  Phone,
  FileBadge,
} from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';

export default function PartnerRegisterPage({ onBackToLogin, onBackToLanding, onRegistered }) {
  const [bizType, setBizType] = useState('food'); // 'food' | 'mart' | 'print'
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    city: 'NIMS Campus, Jaipur',
    gstOrFssai: '',
    upi: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.email.trim()) return;
    setSubmitting(true);
    try {
      await fetch(`${API_BASE}/api/v1/partners/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, vertical: bizType }),
      });
    } catch (_) {
      // Fallback to instant sandbox onboarding if offline
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="auth-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="auth-card" style={{ width: 500, maxWidth: '100%', textAlign: 'center' }}>
          <CheckCircle2 size={56} color="#15803d" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ fontSize: 23, fontWeight: 900 }}>Partner Account Created!</h2>
          <p style={{ color: '#475569', fontSize: 13.5, marginTop: 8, lineHeight: 1.6 }}>
            <strong>{form.businessName}</strong> ({bizType === 'food' ? 'Food Restaurant' : bizType === 'mart' ? 'Mart Dark Store' : 'Print Hub'}) has been onboarded for <strong>{form.city}</strong>.
          </p>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: 14, borderRadius: 12, marginTop: 16, fontSize: 12.5, textAlign: 'left', lineHeight: 1.65 }}>
            <strong>Partner Email:</strong> {form.email}<br />
            <strong>Operating Unit:</strong> ABCONE INTERNATIONAL PRIVATE LIMITED<br />
            <strong>Status:</strong> <span className="pill pill-green">Instant Sandbox Approved</span>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() =>
                onRegistered({
                  role: bizType === 'food' ? 'food_partner' : bizType === 'print' ? 'print_partner' : 'blinkit_partner',
                  name: form.businessName,
                  email: form.email,
                })
              }
            >
              Open My Dashboard <ArrowRight size={15} />
            </button>
            <button className="btn" onClick={onBackToLogin}>Back to Login</button>
          </div>
        </div>
      </div>
    );
  }

  const bizOptions = [
    { id: 'food', title: 'Restaurant / Cloud Kitchen', sub: 'Live KOT & menu', icon: UtensilsCrossed, color: '#e23744', bg: '#fff1f2' },
    { id: 'mart', title: 'Grocery / Mart Store', sub: '8-min dark store', icon: Store, color: '#15803d', bg: '#ecfdf5' },
    { id: 'print', title: 'Print & Photo Hub', sub: 'Docs & photos', icon: Printer, color: '#1d4ed8', bg: '#eff6ff' },
  ];

  return (
    <div className="auth-shell">
      <div className="auth-topbar">
        <div className="lp-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBackToLanding}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <img src="/nims_icon.png" alt="NIMS University" style={{ height: 34, width: 34, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 2 }} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, color: '#fff', lineHeight: 1.1 }}>NIMS Winkit</div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#FDE047' }}>A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</div>
            </div>
          </button>
          {onBackToLanding && (
            <button type="button" className="auth-ghost-btn" onClick={onBackToLanding}>
              <ArrowLeft size={14} /> Back to Home
            </button>
          )}
        </div>
      </div>

      <div className="lp-container auth-reg-grid">
        {/* Left Benefits Panel */}
        <div className="auth-side-panel">
          <div className="lp-unit-pill" style={{ marginBottom: 14 }}>
            <Sparkles size={14} color="#FDE047" />
            <span>0% Onboarding Fee • Instant Activation</span>
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.15, color: '#fff', marginBottom: 12 }}>
            Grow Your Store or Kitchen on NIMS Winkit.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 1.65, marginBottom: 20 }}>
            Reach thousands of students, faculty, and nearby residents across NIMS Campus &amp; Jaipur with automated rider dispatch.
          </p>
          <div style={{ display: 'grid', gap: 10 }}>
            {[
              'Dedicated partner panel with live KOT & sound alerts',
              'Automated weekly bank & UPI payouts',
              'Built-in offers, coupons & stock management',
            ].map((pt) => (
              <div key={pt} className="auth-feature-row">
                <CheckCircle2 size={16} color="#4ade80" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 22, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.12)', fontSize: 12, color: '#94a3b8' }}>
            A Unit of <strong style={{ color: '#fff' }}>ABCONE INTERNATIONAL PRIVATE LIMITED</strong>
          </div>
        </div>

        {/* Right Register Card */}
        <div className="auth-card" style={{ padding: 24 }}>
          <div className="auth-switcher">
            <button type="button" className="auth-switch-tab" onClick={onBackToLogin}>
              <Lock size={14} /> Partner &amp; Admin Sign In
            </button>
            <button type="button" className="auth-switch-tab active">
              <UserPlus size={14} /> Register Partner
            </button>
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 4 }}>Create Partner Account</h2>
          <p style={{ color: '#64748b', fontSize: 12.5, marginBottom: 14 }}>
            Choose your vertical and enter store details to launch.
          </p>

          <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', marginBottom: 7, letterSpacing: 0.4 }}>
            1. CHOOSE VERTICAL
          </div>
          <div className="auth-biz-grid">
            {bizOptions.map((b) => {
              const Icon = b.icon;
              const active = bizType === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBizType(b.id)}
                  className="auth-biz-card"
                  style={{
                    padding: 12,
                    borderColor: active ? b.color : '#e2e8f0',
                    background: active ? b.bg : '#f8fafc',
                    boxShadow: active ? `0 8px 18px ${b.color}1a` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Icon size={19} color={b.color} />
                    {active && <CheckCircle2 size={15} color={b.color} />}
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 12.5, marginTop: 8, color: '#0f172a' }}>{b.title}</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{b.sub}</div>
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', margin: '14px 0 8px', letterSpacing: 0.4 }}>
            2. BUSINESS DETAILS
          </div>
          <form onSubmit={handleSubmit} className="auth-reg-form">
            <div>
              <label className="auth-label">Business / Store Name *</label>
              <div className="auth-input-wrap">
                <Building2 size={15} className="auth-input-icon" />
                <input className="input auth-input-padded" placeholder="e.g. NIMS Campus Cafe" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="auth-label">Owner Full Name *</label>
              <div className="auth-input-wrap">
                <User size={15} className="auth-input-icon" />
                <input className="input auth-input-padded" placeholder="e.g. Rajesh Verma" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="auth-label">Login Email *</label>
              <div className="auth-input-wrap">
                <Mail size={15} className="auth-input-icon" />
                <input type="email" className="input auth-input-padded" placeholder="owner@business.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="auth-label">Mobile Number (+91) *</label>
              <div className="auth-input-wrap">
                <Phone size={15} className="auth-input-icon" />
                <input type="tel" className="input auth-input-padded" placeholder="9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="auth-label">Campus / City Zone</label>
              <select className="select" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                <option>NIMS Campus, Jaipur</option>
                <option>Jaipur City</option>
                <option>Delhi NCR</option>
                <option>Bengaluru</option>
              </select>
            </div>
            <div>
              <label className="auth-label">{bizType === 'food' ? 'FSSAI License No.' : 'GSTIN / Shop Reg No.'}</label>
              <div className="auth-input-wrap">
                <FileBadge size={15} className="auth-input-icon" />
                <input className="input auth-input-padded" placeholder="e.g. 10018022007980" value={form.gstOrFssai} onChange={(e) => setForm({ ...form, gstOrFssai: e.target.value })} />
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, paddingTop: 12, borderTop: '1px solid #e2e8f0', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <ShieldCheck size={15} color="#15803d" /> Instant Sandbox Verification
              </span>
              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '11px 20px', fontSize: 13.5 }}>
                {submitting ? 'Submitting...' : 'Submit & Open Dashboard'} <ArrowRight size={15} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
