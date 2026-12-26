import React, { useState } from 'react';
import { ArrowLeft, UtensilsCrossed, Store, Printer, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function PartnerRegisterPage({ onBackToLogin, onRegistered }) {
  const [bizType, setBizType] = useState('food'); // 'food' | 'mart' | 'print'
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    city: 'Jaipur',
    gstOrFssai: '',
    upi: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.email.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6fb', padding: 20 }}>
        <div className="card" style={{ width: 480, maxWidth: '100%', padding: 30, textAlign: 'center' }}>
          <CheckCircle2 size={56} color="#15803d" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ fontSize: 22, fontWeight: 900 }}>Registration Submitted!</h2>
          <p style={{ color: '#6b7280', fontSize: 13.5, marginTop: 8, lineHeight: 1.55 }}>
            <strong>{form.businessName}</strong> ({bizType === 'food' ? 'Food Restaurant' : bizType === 'mart' ? 'Blinkit Mart Seller' : 'Winkit Print Hub'}) has been registered for <strong>{form.city}</strong>.
          </p>
          <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, marginTop: 16, fontSize: 12.5, textAlign: 'left' }}>
            <strong>Your Partner Login:</strong> {form.email}<br />
            <strong>Status:</strong> <span className="pill pill-green">Instant Sandbox Approved</span>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() =>
                onRegistered({
                  role: bizType === 'food' ? 'food_partner' : bizType === 'print' ? 'print_partner' : 'blinkit_partner',
                  name: form.businessName,
                  email: form.email,
                })
              }
            >
              Open My Dashboard →
            </button>
            <button className="btn" onClick={onBackToLogin}>Back to Login</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #fef2f2 100%)', padding: '28px 20px' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 42 }} />
          <button className="btn" onClick={onBackToLogin}><ArrowLeft size={15} /> Back to Login</button>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <span className="pill pill-red">PARTNER WITH WINKIT</span>
          <h1 style={{ fontSize: 26, fontWeight: 900, marginTop: 8 }}>Register Your Business on Winkit</h1>
          <p style={{ color: '#6b7280', fontSize: 13.5, marginTop: 4, marginBottom: 20 }}>
            Grow your sales with 8-minute quick commerce, hot food delivery, or instant document printing.
          </p>

          {/* Choose Business Type */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 22 }}>
            {[
              { id: 'food', title: 'Restaurant / Cloud Kitchen', sub: 'Zomato-style Food Panel', icon: UtensilsCrossed, color: '#e23744' },
              { id: 'mart', title: 'Grocery / Mart Seller', sub: 'Blinkit-style Inventory Panel', icon: Store, color: '#15803d' },
              { id: 'print', title: 'Print & Photo Hub', sub: 'Docs, Photos & Templates', icon: Printer, color: '#1d4ed8' },
            ].map((b) => {
              const Icon = b.icon;
              const active = bizType === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBizType(b.id)}
                  style={{
                    padding: 16, borderRadius: 14, textAlign: 'left', cursor: 'pointer',
                    border: active ? `2px solid ${b.color}` : '1px solid #e5e7eb',
                    background: active ? '#fff' : '#f8fafc',
                  }}
                >
                  <Icon size={24} color={b.color} />
                  <div style={{ fontWeight: 900, fontSize: 14.5, marginTop: 8 }}>{b.title}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{b.sub}</div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Business / Store Name *</label>
              <input className="input" placeholder="e.g. Spice Route Kitchen" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Owner Full Name *</label>
              <input className="input" placeholder="e.g. Rajesh Verma" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Login Email *</label>
              <input type="email" className="input" placeholder="owner@business.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Mobile Number (+91) *</label>
              <input type="tel" className="input" placeholder="9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>City</label>
              <select className="select" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                <option>Jaipur</option><option>Delhi NCR</option><option>Bengaluru</option><option>Mumbai</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>{bizType === 'food' ? 'FSSAI License Number' : 'GSTIN / Shop Reg No.'}</label>
              <input className="input" placeholder="e.g. 10018022007980" value={form.gstOrFssai} onChange={(e) => setForm({ ...form, gstOrFssai: e.target.value })} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, flexWrap: 'wrap', gap: 12 }}>
              <span style={{ fontSize: 12, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={16} color="#15803d" /> 0% Onboarding Fee • Weekly Bank Payouts
              </span>
              <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', fontSize: 14 }}>
                Submit & Create Partner Account →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
