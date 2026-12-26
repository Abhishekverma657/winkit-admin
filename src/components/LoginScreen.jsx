import React, { useState } from 'react';
import { Lock, ShieldCheck, UtensilsCrossed, Store, Printer, ArrowRight, UserPlus } from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';

export default function LoginScreen({ onLogin, onOpenRegister }) {
  const [email, setEmail] = useState('admin@winkit.app');
  const [password, setPassword] = useState('Winkit@2026');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
        return;
      }
      localStorage.setItem('winkit_jwt', data.token || '');
      onLogin(data.user);
    } catch (_) {
      setError(`Cannot reach backend_api on ${API_BASE}`);
    }
  };

  const quickFill = (role) => {
    setError('');
    if (role === 'super_admin') {
      setEmail('admin@winkit.app');
      setPassword('Winkit@2026');
    } else if (role === 'food_partner') {
      setEmail('biryani@winkit.app');
      setPassword('Partner@2026');
    } else if (role === 'blinkit_partner') {
      setEmail('mart@winkit.app');
      setPassword('Partner@2026');
    } else {
      setEmail('print@winkit.app');
      setPassword('Partner@2026');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #311022 100%)', padding: 20 }}>
      <div className="card" style={{ width: 470, maxWidth: '100%', padding: 30, borderRadius: 22, boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 42 }} />
          <span className="pill pill-red">PARTNER & ADMIN</span>
        </div>

        <h1 style={{ fontSize: 23, fontWeight: 900, marginBottom: 6 }}>Sign in to Winkit</h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
          Separate dashboards for <strong>Super Admin</strong>, <strong>Food Restaurant (Zomato)</strong>, and <strong>Mart & Print (Blinkit)</strong>.
        </p>

        {/* 4 Separate Role Quick-Select Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 18 }}>
          <button type="button" className="btn" onClick={() => quickFill('super_admin')} style={{ fontSize: 11, padding: '8px 4px', background: email === 'admin@winkit.app' ? '#fef2f2' : '#fff', borderColor: email === 'admin@winkit.app' ? '#e23744' : '#e5e7eb' }}>
            <ShieldCheck size={13} color="#e23744" /> Admin
          </button>
          <button type="button" className="btn" onClick={() => quickFill('food_partner')} style={{ fontSize: 11, padding: '8px 4px', background: email === 'biryani@winkit.app' ? '#fff1f2' : '#fff', borderColor: email === 'biryani@winkit.app' ? '#e23744' : '#e5e7eb' }}>
            <UtensilsCrossed size={13} color="#e23744" /> Food
          </button>
          <button type="button" className="btn" onClick={() => quickFill('blinkit_partner')} style={{ fontSize: 11, padding: '8px 4px', background: email === 'mart@winkit.app' ? '#f0fdf4' : '#fff', borderColor: email === 'mart@winkit.app' ? '#15803d' : '#e5e7eb' }}>
            <Store size={13} color="#15803d" /> Mart
          </button>
          <button type="button" className="btn" onClick={() => quickFill('print_partner')} style={{ fontSize: 11, padding: '8px 4px', background: email === 'print@winkit.app' ? '#eff6ff' : '#fff', borderColor: email === 'print@winkit.app' ? '#1d4ed8' : '#e5e7eb' }}>
            <Printer size={13} color="#1d4ed8" /> Print
          </button>
        </div>

        {error && (
          <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 10, borderRadius: 10, fontSize: 12.5, fontWeight: 700, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Email ID</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 16px', fontSize: 14, marginTop: 4 }}>
            <Lock size={15} /> Sign In <ArrowRight size={15} />
          </button>
        </form>

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #e5e7eb', textAlign: 'center' }}>
          <button type="button" className="btn btn-green" style={{ width: '100%' }} onClick={onOpenRegister}>
            <UserPlus size={15} /> New Partner? Register Restaurant / Mart / Print Hub
          </button>
        </div>

        <div style={{ marginTop: 14, padding: 10, background: '#f8fafc', borderRadius: 10, fontSize: 11, color: '#475569', lineHeight: 1.55 }}>
          <strong>Super Admin:</strong> <code>admin@winkit.app</code> / <code>Winkit@2026</code><br />
          <strong>Food Resto:</strong> <code>biryani@winkit.app</code> / <code>Partner@2026</code><br />
          <strong>Mart Seller:</strong> <code>mart@winkit.app</code> / <code>Partner@2026</code><br />
          <strong>Print Hub:</strong> <code>print@winkit.app</code> / <code>Partner@2026</code>
        </div>
      </div>
    </div>
  );
}
