import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  UtensilsCrossed,
  Store,
  Printer,
  ArrowRight,
  UserPlus,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  KeyRound,
  Mail,
} from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';

export default function LoginScreen({ onLogin, onOpenRegister, onBackToLanding, initialRole, adminMode = false }) {
  const roleCredentials = {
    super_admin: ['admin@winkit.app', 'Winkit@2026'],
    food_partner: ['biryani@winkit.app', 'Partner@2026'],
    blinkit_partner: ['mart@winkit.app', 'Partner@2026'],
    print_partner: ['print@winkit.app', 'Partner@2026'],
  };
  const effectiveRole = adminMode
    ? 'super_admin'
    : (initialRole && initialRole !== 'super_admin' ? initialRole : 'food_partner');
  const initCreds = roleCredentials[effectiveRole];
  const [email, setEmail] = useState(initCreds[0]);
  const [password, setPassword] = useState(initCreds[1]);
  const [showPass, setShowPass] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const clean = email.trim().toLowerCase();
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Invalid email or password');
        setLoading(false);
        return;
      }
      localStorage.setItem('winkit_jwt', data.token || '');
      onLogin(data.user);
    } catch (_) {
      setError(`Cannot reach backend_api on ${API_BASE}`);
      setLoading(false);
    }
  };

  const quickFill = (role) => {
    setError('');
    const pair = roleCredentials[role] || roleCredentials.super_admin;
    setEmail(pair[0]);
    setPassword(pair[1]);
  };

  const roles = [
    { id: 'food_partner', label: 'Food', email: 'biryani@winkit.app', icon: UtensilsCrossed, color: '#ea580c', bg: '#fff7ed' },
    { id: 'blinkit_partner', label: 'Mart', email: 'mart@winkit.app', icon: Store, color: '#15803d', bg: '#f0fdf4' },
    { id: 'print_partner', label: 'Print', email: 'print@winkit.app', icon: Printer, color: '#1d4ed8', bg: '#eff6ff' },
  ];

  return (
    <div className="auth-shell">
      <div className="auth-topbar">
        <div className="lp-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <button
            type="button"
            onClick={adminMode ? undefined : onBackToLanding}
            style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'transparent', border: 'none', cursor: adminMode ? 'default' : 'pointer', textAlign: 'left' }}
          >
            <img src="/winkit_logo_horizontal.png" alt="Winkit" style={{ height: 34, width: 'auto', objectFit: 'contain', background: '#fff', borderRadius: 9, padding: '4px 10px' }} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, color: '#fff', lineHeight: 1.1 }}>
                {adminMode ? 'Winkit Command Center' : 'Winkit Partner Portal'}
              </div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#FDE047' }}>A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</div>
            </div>
          </button>
          {adminMode ? (
            <div className="auth-ghost-btn" style={{ cursor: 'default', borderColor: 'rgba(248,113,113,0.4)', color: '#fecaca', background: 'rgba(220,38,38,0.16)' }}>
              <ShieldCheck size={14} /> Restricted Admin Access
            </div>
          ) : (
            onBackToLanding && (
              <button type="button" className="auth-ghost-btn" onClick={onBackToLanding}>
                <ArrowLeft size={14} /> Back to Home
              </button>
            )
          )}
        </div>
      </div>

      <div className="lp-container auth-grid">
        {/* Left Showcase Panel */}
        <div className="auth-side-panel">
          <div className="lp-unit-pill" style={{ marginBottom: 14 }}>
            <Sparkles size={14} color="#FDE047" />
            <span>{adminMode ? 'Executive Operations & Command Portal' : 'NIMS Campus & Jaipur Command Portal'}</span>
          </div>
          <h1 style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.14, color: '#fff', marginBottom: 12 }}>
            {adminMode
              ? 'Winkit Command Center — Full Platform Control.'
              : 'One Unified Portal for Partners & Operations.'}
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: 14.5, lineHeight: 1.65, marginBottom: 22 }}>
            {adminMode
              ? 'Monitor live Mart, Food & Print orders, configure Festival Themes, manage rider fleet & verify partner settlements in real time.'
              : 'Manage live Mart inventory, Restaurant KOT orders, Print Hub files, and delivery fleet dispatch in real time.'}
          </p>

          <div style={{ display: 'grid', gap: 10 }}>
            {(adminMode
              ? [
                  'Live Order Dispatch & Fleet GPS Telemetry',
                  'Dynamic Festival Theme Studio & Storefront Control',
                  'Partner Settlements, Payouts & GST Ledger',
                  'Role-Based Access & Instant WebSocket Alerts',
                ]
              : [
                  'Real-time WebSocket order alerts with instant sound',
                  'Dynamic Festival Theme Studio & Bento customization',
                  'UPI QR / Intent + COD QR verification & settlements',
                  'Turn-by-turn Google Maps fleet tracking',
                ]
            ).map((item) => (
              <div key={item} className="auth-feature-row">
                <CheckCircle2 size={16} color="#4ade80" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.12)', fontSize: 12, color: '#94a3b8' }}>
            Operated by <strong style={{ color: '#fff' }}>ABCONE INTERNATIONAL PRIVATE LIMITED</strong>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="auth-card">
          {!adminMode ? (
            <div className="auth-switcher">
              <button type="button" className="auth-switch-tab active">
                <Lock size={14} /> Partner Sign In
              </button>
              <button type="button" className="auth-switch-tab" onClick={onOpenRegister}>
                <UserPlus size={14} /> Register Partner
              </button>
            </div>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 14 }} className="pill pill-red">
              <ShieldCheck size={14} /> SUPER ADMIN RESTRICTED PORTAL (/admin)
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <img src="/winkit_bag_loader.png" alt="Winkit" style={{ height: 38, width: 38, objectFit: 'contain', background: '#fef2f2', borderRadius: 10, padding: 4 }} />
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.1 }}>
                {adminMode ? 'Super Admin Sign In' : 'Partner Sign In'}
              </h2>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#b91c1c', marginTop: 2 }}>
                Unit of ABCONE INTERNATIONAL PRIVATE LIMITED
              </div>
            </div>
          </div>

          {!adminMode && (
            <>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', marginBottom: 7, letterSpacing: 0.4 }}>
                SELECT PARTNER VERTICAL
              </div>
              <div className="auth-role-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {roles.map((r) => {
                  const Icon = r.icon;
                  const active = email.trim().toLowerCase() === r.email;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`auth-role-btn ${active ? 'active' : ''}`}
                      onClick={() => quickFill(r.id)}
                      style={{
                        background: active ? r.bg : '#f8fafc',
                        borderColor: active ? r.color : '#e2e8f0',
                        color: active ? r.color : '#334155',
                      }}
                    >
                      <Icon size={15} color={r.color} />
                      <span>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {error && (
            <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 10, borderRadius: 10, fontSize: 12.5, fontWeight: 700, marginBottom: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 13 }}>
            <div>
              <label className="auth-label">Email ID</label>
              <div className="auth-input-wrap">
                <Mail size={15} className="auth-input-icon" />
                <input
                  className="input auth-input-padded"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className="auth-label">Password</label>
              <div className="auth-input-wrap">
                <Lock size={15} className="auth-input-icon" />
                <input
                  className="input auth-input-padded"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: 40 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="auth-eye-btn"
                  aria-label="Toggle password"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px 16px', fontSize: 14, justifyContent: 'center', marginTop: 2 }}>
              <Lock size={15} /> {loading ? 'Signing in...' : (adminMode ? 'Sign In to Command Center' : 'Sign In to Dashboard')} {!loading && <ArrowRight size={15} />}
            </button>
          </form>

          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #e2e8f0', display: 'grid', gap: 8 }}>
            <button
              type="button"
              onClick={() => setShowDemo((v) => !v)}
              style={{ border: 'none', background: 'transparent', color: '#475569', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            >
              <KeyRound size={13} /> {showDemo ? 'Hide Quick Demo Credentials' : 'Show Quick Demo Credentials'}
            </button>

            {showDemo && (
              <div style={{ padding: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 11.5, color: '#475569', lineHeight: 1.6 }}>
                {adminMode ? (
                  <>
                    <strong>Super Admin:</strong> <code>admin@winkit.app</code> / <code>Winkit@2026</code>
                  </>
                ) : (
                  <>
                    <strong>Food Resto:</strong> <code>biryani@winkit.app</code> / <code>Partner@2026</code><br />
                    <strong>Mart Seller:</strong> <code>mart@winkit.app</code> / <code>Partner@2026</code><br />
                    <strong>Print Hub:</strong> <code>print@winkit.app</code> / <code>Partner@2026</code>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
