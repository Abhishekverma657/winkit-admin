import React, { useState } from 'react';
import {
  Lock,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  ShoppingBag,
  ClipboardCheck,
  Palette,
  Wallet,
} from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';
import { Spinner } from './UiFeedback';

export default function LoginScreen({ onLogin, onBackToLanding, adminMode = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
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

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f4f4f5',
        backgroundImage:
          'linear-gradient(to right, rgba(24,24,27,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.035) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Minimal Top Bar */}
      <header
        style={{
          borderBottom: '1px solid #e4e4e7',
          background: 'rgba(255,255,255,0.86)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          className="lp-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 60,
          }}
        >
          <button
            type="button"
            onClick={adminMode ? undefined : onBackToLanding}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'transparent',
              border: 'none',
              cursor: adminMode ? 'default' : 'pointer',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <img src="/winkit_logo_horizontal.png" alt="Winkit" style={{ height: 32, width: 'auto', objectFit: 'contain' }} />
            <span style={{ color: '#d4d4d8' }}>/</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#52525b' }}>
              {adminMode ? 'Command Center' : 'Partner Portal'}
            </span>
          </button>

          {adminMode ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 11px',
                borderRadius: 999,
                border: '1px solid #e4e4e7',
                background: '#ffffff',
                color: '#3f3f46',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 999, background: '#16a34a' }} />
              System operational
            </div>
          ) : (
            onBackToLanding && (
              <button
                type="button"
                className="btn"
                style={{ fontSize: 12.5, padding: '6px 12px', background: '#fff' }}
                onClick={onBackToLanding}
              >
                <ArrowLeft size={14} /> Back to store
              </button>
            )
          )}
        </div>
      </header>

      {/* Centered Architectural Split Frame */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '28px 16px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 960,
            background: '#ffffff',
            border: '1px solid #e4e4e7',
            borderRadius: 16,
            boxShadow: '0 12px 36px rgba(9, 9, 11, 0.06)',
            overflow: 'hidden',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          }}
        >
          {/* Left Operations Blueprint Pane */}
          <div
            style={{
              background: '#fafafa',
              borderRight: '1px solid #e4e4e7',
              padding: 32,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.5,
                  fontWeight: 500,
                  color: '#52525b',
                  background: '#ffffff',
                  border: '1px solid #e4e4e7',
                  padding: '4px 10px',
                  borderRadius: 999,
                  marginBottom: 16,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: 999, background: '#e11d48' }} />
                {adminMode ? 'Operations & Catalog Control' : 'Store, Kitchen & Print Hub'}
              </div>

              <h1
                style={{
                  fontSize: 26,
                  fontWeight: 600,
                  lineHeight: 1.22,
                  letterSpacing: '-0.025em',
                  color: '#09090b',
                  margin: '0 0 10px',
                }}
              >
                {adminMode
                  ? 'Command center for live orders, approvals & payouts.'
                  : 'Manage live orders, menu items & settlements.'}
              </h1>

              <p style={{ fontSize: 13.5, lineHeight: 1.6, color: '#52525b', margin: 0 }}>
                {adminMode
                  ? 'One console to dispatch Mart, Food, and Print orders, approve partner listings, and configure storefront themes.'
                  : 'Accept incoming orders in real time, submit new catalog items for review, and track your store payouts.'}
              </p>
            </div>

            {/* Clean Operations Strip */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e4e4e7',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              {(adminMode
                ? [
                    { icon: ShoppingBag, title: 'Orders & Dispatch', meta: 'Mart • Food • Print', dot: '#16a34a' },
                    { icon: ClipboardCheck, title: 'Listing Approvals', meta: 'Partner review queue', dot: '#f59e0b' },
                    { icon: Palette, title: 'Theme Studio', meta: 'Festival SDUI themes', dot: '#2563eb' },
                    { icon: Wallet, title: 'Finance & Payouts', meta: 'GST & settlements', dot: '#16a34a' },
                  ]
                : [
                    { icon: ShoppingBag, title: 'Live Order Alerts', meta: 'Instant Socket.IO ring', dot: '#16a34a' },
                    { icon: ClipboardCheck, title: 'Catalog & Offers', meta: 'Product & category offers', dot: '#2563eb' },
                    { icon: Wallet, title: 'Payouts & GST', meta: 'Real-time ledger', dot: '#16a34a' },
                  ]
              ).map((item, idx, arr) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 14px',
                      borderBottom: idx < arr.length - 1 ? '1px solid #f4f4f5' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Icon size={15} strokeWidth={1.6} color="#52525b" />
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#18181b' }}>{item.title}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11.5, color: '#71717a' }}>{item.meta}</span>
                      <span style={{ width: 6, height: 6, borderRadius: 999, background: item.dot }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sign-In Pane */}
          <div style={{ padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#09090b', margin: 0, letterSpacing: '-0.02em' }}>
                {adminMode ? 'Admin sign in' : 'Partner sign in'}
              </h2>
              <p style={{ fontSize: 13, color: '#71717a', margin: '4px 0 0' }}>
                {adminMode ? 'Enter your administrator credentials to continue' : 'Enter your partner credentials to continue'}
              </p>
            </div>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '9px 12px', borderRadius: 10, fontSize: 12.5, fontWeight: 500, marginBottom: 14 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
              <div>
                <label className="auth-label">Email</label>
                <div className="auth-input-wrap">
                  <Mail size={15} className="auth-input-icon" />
                  <input
                    className="input auth-input-padded"
                    type="email"
                    placeholder="name@winkit.app"
                    autoComplete="email"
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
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
              <button
                type="submit"
                disabled={loading}
                className="btn"
                style={{
                  padding: '11px 16px',
                  fontSize: 13.5,
                  fontWeight: 600,
                  justifyContent: 'center',
                  marginTop: 2,
                  background: '#09090b',
                  color: '#ffffff',
                }}
              >
                {loading ? <Spinner size={15} /> : <Lock size={14} />}
                {loading ? 'Signing in...' : (adminMode ? 'Sign in to Command Center' : 'Sign in to Dashboard')}
                {!loading && <ArrowRight size={14} />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
