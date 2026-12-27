import React, { useState } from 'react';
import {
  ShoppingBag,
  UtensilsCrossed,
  Printer,
  Bike,
  ShieldCheck,
  Store,
  ArrowRight,
  Zap,
  MapPin,
  Clock,
  CreditCard,
  Sparkles,
  CheckCircle2,
  UserPlus,
  Lock,
  Menu,
  X,
  Building2,
} from 'lucide-react';

export default function LandingPage({ onOpenLogin, onOpenRegister }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const verticals = [
    {
      icon: <ShoppingBag size={24} color="#15803D" />,
      bg: '#ECFDF5',
      badge: '8-MIN MART',
      badgeColor: '#15803D',
      title: 'Quick Grocery & Daily Essentials',
      desc: 'Dark-store powered 8-minute delivery for groceries, snacks, dairy, electronics, beauty & seasonal essentials.',
      points: ['Live stock & expiry control', 'Dynamic festive bento store', 'PIN-verified doorstep handover'],
    },
    {
      icon: <UtensilsCrossed size={24} color="#E23744" />,
      bg: '#FFF1F2',
      badge: 'HOT FOOD',
      badgeColor: '#E23744',
      title: 'Campus & City Restaurant Delivery',
      desc: 'Live Kitchen Order Tickets (KOT), variants & add-ons, pure-veg filters, and instant rider dispatch.',
      points: ['Real-time KOT sound alerts', 'Accept / Preparing / Ready flow', 'Restaurant offers & GST payouts'],
    },
    {
      icon: <Printer size={24} color="#1D4ED8" />,
      bg: '#EFF6FF',
      badge: '15-MIN PRINT',
      badgeColor: '#1D4ED8',
      title: 'Instant Document & Photo Print Hub',
      desc: 'Upload PDFs, assignments, passport photos & custom templates directly in-app and get prints delivered fast.',
      points: ['In-app document preview & print', 'B&W, Color & Passport sizing', 'Automated paper & rate rules'],
    },
  ];

  const portals = [
    {
      role: 'food_partner',
      title: 'Restaurant Partner',
      sub: 'Manage live KOT orders, menu variants, kitchen status & weekly settlements.',
      icon: <UtensilsCrossed size={22} color="#EA580C" />,
      tint: '#FFF7ED',
      accent: '#EA580C',
    },
    {
      role: 'blinkit_partner',
      title: 'Mart Dark Store',
      sub: 'Track inventory, pack 8-minute orders, manage stock counts & dispatch riders.',
      icon: <Store size={22} color="#15803D" />,
      tint: '#ECFDF5',
      accent: '#15803D',
    },
    {
      role: 'print_partner',
      title: 'Print Hub Partner',
      sub: 'View uploaded print files, process print jobs & hand off to nearby riders.',
      icon: <Printer size={22} color="#1D4ED8" />,
      tint: '#EFF6FF',
      accent: '#1D4ED8',
    },
  ];

  const steps = [
    { num: '01', title: 'Customer Places Order', desc: 'Orders via Mart, Food, or Print with Razorpay UPI or COD.' },
    { num: '02', title: 'Partner Accepts & Prepares', desc: 'Instant WebSocket + sound alert triggers store/kitchen/print hub.' },
    { num: '03', title: 'Rider Live Navigation', desc: 'Top-screen popup dispatch with turn-by-turn Google Maps & PIN drop.' },
    { num: '04', title: 'Instant Settlement', desc: 'Real-time analytics, COD tracking & automated partner payouts.' },
  ];

  return (
    <div className="lp-root">
      {/* Top Corporate Unit Strip */}
      <div className="lp-topbar">
        <div className="lp-container lp-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Building2 size={14} color="#FDE047" />
            <span>
              <strong>NIMS University Campus &amp; Jaipur Hyperlocal Platform</strong> • A Unit of{' '}
              <strong>ABCONE INTERNATIONAL PRIVATE LIMITED</strong>
            </span>
          </div>
          <span className="lp-topbar-tag">24/7 Live Operations • Mart • Food • Print</span>
        </div>
      </div>

      {/* Sticky Glass Navbar */}
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <a href="#top" className="lp-brand">
            <img src="/nims_icon.png" alt="NIMS University" className="lp-nims-logo" />
            <div>
              <div className="lp-brand-title">NIMS Winkit</div>
              <div className="lp-brand-sub">Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</div>
            </div>
          </a>

          <nav className="lp-links">
            <a href="#verticals">Verticals</a>
            <a href="#portals">Portals</a>
            <a href="#workflow">How It Works</a>
            <a href="#tech">Platform</a>
          </nav>

          <div className="lp-nav-actions">
            <button type="button" className="btn" onClick={onOpenRegister}>
              <UserPlus size={15} /> Register Partner
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onOpenLogin('food_partner')}>
              <Lock size={15} /> Partner Login
            </button>
          </div>

          <button
            type="button"
            className="btn lp-mobile-toggle"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="lp-mobile-drawer">
            <a href="#verticals" onClick={() => setMobileNavOpen(false)}>Verticals</a>
            <a href="#portals" onClick={() => setMobileNavOpen(false)}>Portals</a>
            <a href="#workflow" onClick={() => setMobileNavOpen(false)}>How It Works</a>
            <a href="#tech" onClick={() => setMobileNavOpen(false)}>Platform</a>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
              <button type="button" className="btn" onClick={() => { setMobileNavOpen(false); onOpenRegister(); }}>
                <UserPlus size={14} /> Register
              </button>
              <button type="button" className="btn btn-primary" onClick={() => { setMobileNavOpen(false); onOpenLogin('food_partner'); }}>
                <Lock size={14} /> Partner Login
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="lp-hero">
        <div className="lp-container lp-hero-grid">
          <div className="lp-hero-left">
            <div className="lp-unit-pill">
              <Sparkles size={14} color="#FDE047" />
              <span>A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</span>
            </div>

            <h1 className="lp-hero-h1">
              Ultra-Fast <span>8-Min Mart</span>, Hot Food &amp; Instant Print — Unified.
            </h1>

            <p className="lp-hero-p">
              Powering campus and citywide quick-commerce for <strong>NIMS University Rajasthan, Jaipur</strong> and
              surrounding zones. Built end-to-end with real-time order dispatch, turn-by-turn rider navigation, dynamic
              festival storefronts, and unified partner settlements.
            </p>

            <div className="lp-hero-ctas">
              <button type="button" className="lp-cta-primary" onClick={() => onOpenLogin('food_partner')}>
                Partner Portal Login <ArrowRight size={17} />
              </button>
              <button type="button" className="lp-cta-secondary" onClick={onOpenRegister}>
                <UserPlus size={16} /> Onboard Store / Restaurant
              </button>
            </div>

            <div className="lp-metrics-row">
              <div className="lp-metric">
                <strong>8 Mins</strong>
                <span>Mart Delivery SLA</span>
              </div>
              <div className="lp-metric">
                <strong>3 Verticals</strong>
                <span>Mart • Food • Print</span>
              </div>
              <div className="lp-metric">
                <strong>Live GPS</strong>
                <span>Rider Turn-by-Turn</span>
              </div>
              <div className="lp-metric">
                <strong>Razorpay + COD</strong>
                <span>UPI &amp; Dynamic QR</span>
              </div>
            </div>
          </div>

          {/* Right Live Showcase Card */}
          <div className="lp-hero-card">
            <div className="lp-hero-card-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src="/nims_icon.png" alt="NIMS University" style={{ height: 42, width: 42, objectFit: 'contain', background: '#fff', padding: 4, borderRadius: 10 }} />
                <div>
                  <div style={{ fontWeight: 900, fontSize: 14, color: '#fff' }}>NIMS Campus &amp; Jaipur Hub</div>
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>ABCONE INTERNATIONAL PRIVATE LIMITED</div>
                </div>
              </div>
              <span className="lp-live-dot">● LIVE</span>
            </div>

            <div className="lp-mini-cards">
              <div className="lp-mini-card">
                <div className="lp-mini-icon" style={{ background: '#ECFDF5' }}><ShoppingBag size={18} color="#15803D" /></div>
                <div>
                  <div className="lp-mini-title">10-Min Dark Store Mart</div>
                  <div className="lp-mini-sub">Groceries, Snacks, Winter &amp; Gifting</div>
                </div>
                <span className="pill pill-green">8m</span>
              </div>
              <div className="lp-mini-card">
                <div className="lp-mini-icon" style={{ background: '#FFF1F2' }}><UtensilsCrossed size={18} color="#E23744" /></div>
                <div>
                  <div className="lp-mini-title">Live Kitchen &amp; Food KOT</div>
                  <div className="lp-mini-sub">Biryani, Pizza, Burgers &amp; Combos</div>
                </div>
                <span className="pill pill-red">20m</span>
              </div>
              <div className="lp-mini-card">
                <div className="lp-mini-icon" style={{ background: '#EFF6FF' }}><Printer size={18} color="#1D4ED8" /></div>
                <div>
                  <div className="lp-mini-title">Document &amp; Photo Print Hub</div>
                  <div className="lp-mini-sub">PDFs, Notes, Passport &amp; Sheets</div>
                </div>
                <span className="pill pill-blue">15m</span>
              </div>
              <div className="lp-mini-card">
                <div className="lp-mini-icon" style={{ background: '#FEFCE8' }}><Bike size={18} color="#B45309" /></div>
                <div>
                  <div className="lp-mini-title">Dedicated Rider Fleet App</div>
                  <div className="lp-mini-sub">Top Request Popup + PIN Delivery</div>
                </div>
                <span className="pill pill-amber">GPS</span>
              </div>
            </div>

            <div className="lp-hero-card-footer">
              <img src="/nims_icon.png" alt="NIMS" style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'contain', background: '#fff', padding: 2 }} />
              <span>Operated by <strong>ABCONE INTERNATIONAL PRIVATE LIMITED</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Verticals Section */}
      <section id="verticals" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <span className="pill pill-red">UNIFIED ECOSYSTEM</span>
            <h2>Three High-Frequency Verticals in One Platform</h2>
            <p>Everything students, families, and local neighborhoods need — delivered in minutes.</p>
          </div>

          <div className="lp-grid-3">
            {verticals.map((v) => (
              <div key={v.title} className="lp-feature-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div className="lp-icon-box" style={{ background: v.bg }}>{v.icon}</div>
                  <span style={{ fontSize: 11, fontWeight: 900, color: v.badgeColor, background: v.bg, padding: '4px 10px', borderRadius: 999 }}>
                    {v.badge}
                  </span>
                </div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
                <ul>
                  {v.points.map((pt) => (
                    <li key={pt}>
                      <CheckCircle2 size={14} color={v.badgeColor} /> {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Portals Section */}
      <section id="portals" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <span className="pill pill-blue">DEDICATED DASHBOARDS</span>
            <h2>Choose Your Partner Portal to Sign In</h2>
            <p>Role-based workspaces for Restaurants, Dark Stores, and Print Hubs.</p>
          </div>

          <div className="lp-grid-3">
            {portals.map((p) => (
              <div key={p.role} className="lp-portal-card">
                <div className="lp-icon-box" style={{ background: p.tint, marginBottom: 12 }}>
                  {p.icon}
                </div>
                <h3>{p.title}</h3>
                <p>{p.sub}</p>
                <button
                  type="button"
                  className="btn"
                  style={{ width: '100%', justifyContent: 'space-between', marginTop: 'auto', borderColor: p.accent, color: p.accent }}
                  onClick={() => onOpenLogin(p.role)}
                >
                  <span>Sign In</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <span className="pill pill-green">END-TO-END FLOW</span>
            <h2>How Every Order Moves in Real Time</h2>
            <p>Zero manual handoffs — Socket.IO, Google Routes API, and FCM notifications keep everyone synced.</p>
          </div>

          <div className="lp-grid-4">
            {steps.map((s) => (
              <div key={s.num} className="lp-step-card">
                <div className="lp-step-num">{s.num}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech & Operations Highlights */}
      <section id="tech" className="lp-section lp-section-dark">
        <div className="lp-container lp-tech-grid">
          <div>
            <span className="lp-unit-pill" style={{ marginBottom: 12 }}>
              <Zap size={14} color="#FDE047" /> BUILT FOR SCALE &amp; SPEED
            </span>
            <h2 style={{ fontSize: 30, fontWeight: 900, color: '#fff', marginBottom: 12 }}>
              Enterprise Control with Dynamic Festival Storefronts
            </h2>
            <p style={{ color: '#CBD5E1', fontSize: 14.5, lineHeight: 1.65, marginBottom: 20 }}>
              Switch entire app themes, hero banners, offer cards, and rider surge incentives in one click from the
              Super Admin Theme Studio — from Holi and Diwali to NIMS Campus fests.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="lp-cta-primary" onClick={() => onOpenLogin('food_partner')}>
                Partner Sign In <ArrowRight size={16} />
              </button>
              <button type="button" className="lp-cta-secondary" onClick={onOpenRegister}>
                Register as Partner
              </button>
            </div>
          </div>

          <div className="lp-tech-cards">
            <div className="lp-tech-item">
              <MapPin size={20} color="#34D399" />
              <div>
                <strong>Google Maps &amp; Routes v2</strong>
                <span>Turn-by-turn two-wheeler routing &amp; live customer rider tracking.</span>
              </div>
            </div>
            <div className="lp-tech-item">
              <CreditCard size={20} color="#60A5FA" />
              <div>
                <strong>Razorpay UPI + Dynamic COD QR</strong>
                <span>Instant online checkout plus doorstep QR verification for riders.</span>
              </div>
            </div>
            <div className="lp-tech-item">
              <Clock size={20} color="#FBBF24" />
              <div>
                <strong>Real-Time Sound &amp; Push Alerts</strong>
                <span>Web audio alerts for partners + Firebase FCM push for mobile apps.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <img src="/nims_icon.png" alt="NIMS University" style={{ height: 42, width: 42, objectFit: 'contain', background: '#fff', padding: 4, borderRadius: 10 }} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, color: '#fff' }}>
                NIMS Winkit • Campus &amp; Hyperlocal Commerce
              </div>
              <div style={{ fontSize: 12.5, color: '#FDE047', fontWeight: 800 }}>
                A Unit of ABCONE INTERNATIONAL PRIVATE LIMITED
              </div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: '#94A3B8', textAlign: 'right' }}>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'flex-end', flexWrap: 'wrap', marginBottom: 4 }}>
              <a href="/privacypolicy" style={{ color: '#cbd5e1', textDecoration: 'none', fontWeight: 700 }}>
                Privacy Policy
              </a>
              <span>•</span>
              <a href="/useraccountdelete" style={{ color: '#fca5a5', textDecoration: 'none', fontWeight: 700 }}>
                Delete Account
              </a>
            </div>
            <div>NIMS University Rajasthan, Jaipur • 24/7 Dispatch</div>
            <div>© {new Date().getFullYear()} ABCONE INTERNATIONAL PRIVATE LIMITED. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
