import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Palette, ShoppingBag, Store, Bike, Package,
  Sliders, Ticket, Wallet, ShieldCheck, Menu, X, Plus, Search,
  Rocket, UploadCloud, Smartphone, CheckCircle2, Bell, TrendingUp, CalendarDays, LogOut
} from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import LandingPage from './components/LandingPage';
import CustomerStorefront from './components/CustomerStorefront';
import PartnerRegisterPage from './components/PartnerRegisterPage';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import UserAccountDeletePage from './components/UserAccountDeletePage';
import FoodPartnerDashboard from './components/FoodPartnerDashboard';
import BlinkitSellerDashboard from './components/BlinkitSellerDashboard';
import PrintPartnerDashboard from './components/PrintPartnerDashboard';
import LiveAnalyticsBoard, { LiveSettlementBoard } from './components/AnalyticsCharts';
import ProductUploadModal from './components/ProductUploadModal';
import {
  API_BASE,
  subscribeOrderEvents,
  showOrderWebNotification,
  playOrderAlertBeep,
  unlockAlertsAndNotifications,
} from './utils/realtimeOrders';
import {
  FESTIVALS_2027, buildBentoForFestival, DEFAULT_VERTICAL_BENTOS, REVENUE_CHART, INITIAL_ORDERS, INITIAL_STORES,
  INITIAL_RIDERS, INITIAL_CATALOG, INITIAL_COUPONS, INITIAL_TICKETS
} from './data/mockData';

const NAV_ITEMS = [
  { id: 'dashboard', label: '1. Dashboard & Graphs', icon: LayoutDashboard },
  { id: 'themes', label: '2. Theme Customization', icon: Palette },
  { id: 'orders', label: '3. Orders & Dispatch', icon: ShoppingBag },
  { id: 'stores', label: '4. Restaurants & Sellers', icon: Store },
  { id: 'riders', label: '5. Delivery Fleet', icon: Bike },
  { id: 'catalog', label: '6. Catalog & Print', icon: Package },
  { id: 'pricing', label: '7. Fees, Surge & Tax', icon: Sliders },
  { id: 'marketing', label: '8. Coupons, Gold & Push', icon: Ticket },
  { id: 'finance', label: '9. Finance & Payouts', icon: Wallet },
  { id: 'support', label: '10. Support & RBAC', icon: ShieldCheck },
];

export default function App() {
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem('winkit_portal_user');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });
  const isAdminPath = () => window.location.pathname.startsWith('/admin');
  const isPartnerPath = () => window.location.pathname.startsWith('/partner');
  const getPublicLegalPath = () => {
    const p = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    if (p === '/privacypolicy') return 'privacy_policy';
    if (p === '/useraccountdelete') return 'user_account_delete';
    return null;
  };
  const getViewFromHash = () => {
    const legal = getPublicLegalPath();
    if (legal) return legal;
    if (isAdminPath()) return 'admin_login';
    const h = window.location.hash.replace('#', '');
    if (h === 'login' || h === 'register') return h;
    if (isPartnerPath() || h === 'partner') return 'login';
    return 'storefront';
  };
  const [authView, setAuthView] = useState(getViewFromHash);
  const [loginRoleHint, setLoginRoleHint] = useState('food_partner');

  const navigateAuth = (view) => {
    if (view === 'privacy_policy') {
      window.history.pushState({ view }, '', '/privacypolicy');
      setAuthView('privacy_policy');
      window.scrollTo(0, 0);
      return;
    }
    if (view === 'user_account_delete') {
      window.history.pushState({ view }, '', '/useraccountdelete');
      setAuthView('user_account_delete');
      window.scrollTo(0, 0);
      return;
    }
    if (view === 'storefront') {
      window.history.pushState({ view: 'storefront' }, '', '/');
      setAuthView('storefront');
      window.scrollTo(0, 0);
      return;
    }
    if (view === 'admin_login') {
      window.history.pushState({ view: 'admin_login' }, '', '/admin');
      setAuthView('admin_login');
      return;
    }
    if (view === 'landing') {
      window.history.pushState({ view: 'landing' }, '', '/partner#home');
      setAuthView('landing');
      return;
    }
    const targetHash = `#${view}`;
    if (window.location.hash !== targetHash || !isPartnerPath()) {
      window.history.pushState({ view }, '', `/partner${targetHash}`);
    }
    setAuthView(view);
  };

  useEffect(() => {
    const onPopOrHash = () => setAuthView(getViewFromHash());
    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);
    return () => {
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, []);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState('');

  // Audit Log
  const [auditLogs, setAuditLogs] = useState([
    { time: '18:10', user: 'Abhishek (Super Admin)', action: 'Initialized Winkit Super Admin Workspace' },
  ]);
  const logAction = (action, msg) => {
    const now = new Date().toTimeString().slice(0, 5);
    setAuditLogs((prev) => [{ time: now, user: 'Abhishek (Super Admin)', action }, ...prev]);
    if (msg) {
      setToast(msg);
      setTimeout(() => setToast(''), 2600);
    }
  };

  // Module 2: Unified Theme Customization State
  const [studioApp, setStudioApp] = useState('customer'); // 'customer' | 'delivery'
  const [syncBoth, setSyncBoth] = useState(true);
  const [festivals, setFestivals] = useState(FESTIVALS_2027);
  const [selectedFestId, setSelectedFestId] = useState('holi_2027');
  const [festSearch, setFestSearch] = useState('');
  const [showCalendar2027, setShowCalendar2027] = useState(false);
  const [calYear, setCalYear] = useState(2027);
  const [calMonth, setCalMonth] = useState(2); // 0=Jan..11=Dec
  const [showFestList, setShowFestList] = useState(false);
  const [showCustomFest, setShowCustomFest] = useState(false);
  const [newFest, setNewFest] = useState({ name: '', emoji: '🎉', date: '2027-06-15', gradStart: '#7C3AED', gradEnd: '#EC4899', cta: '#6D28D9', bannerTitle: 'FLASH FESTIVAL', bannerSub: 'Up to 50% OFF' });

  const [studioSectionTab, setStudioSectionTab] = useState('mart'); // 'mart' | 'food' | 'browse' | 'print'
  const [selectedBentoSlot, setSelectedBentoSlot] = useState('left');
  const [newSubTab, setNewSubTab] = useState({ emoji: '🪔', label: '', target: 'mart' });
  const [verticalBentos, setVerticalBentos] = useState(() => ({
    mart: buildBentoForFestival(FESTIVALS_2027.find((f) => f.id === 'holi_2027') || FESTIVALS_2027[0]),
    food: DEFAULT_VERTICAL_BENTOS.food,
    browse: DEFAULT_VERTICAL_BENTOS.browse,
    print: DEFAULT_VERTICAL_BENTOS.print,
  }));
  const festiveBento = verticalBentos[studioSectionTab] || verticalBentos.mart;
  const setFestiveBento = (updater) => {
    setVerticalBentos((prev) => {
      const cur = prev[studioSectionTab] || prev.mart;
      const next = typeof updater === 'function' ? updater(cur) : updater;
      return { ...prev, [studioSectionTab]: next };
    });
  };

  const handleSelectFestival = (festId, customFestObj = null) => {
    setSelectedFestId(festId);
    const targetFest = customFestObj || festivals.find((f) => f.id === festId);
    if (targetFest) {
      setVerticalBentos((prev) => ({
        ...prev,
        mart: buildBentoForFestival(targetFest, prev.mart),
      }));
    }
  };

  const getMediaName = (url, fallback = 'No image selected') => {
    if (!url) return fallback;
    if (url.startsWith('blob:')) return 'Local uploaded image';
    try {
      const clean = url.split('?')[0].split('/').pop() || fallback;
      return clean.replace(/^\d+_/, '');
    } catch (_) {
      return fallback;
    }
  };

  const uploadBentoImage = async (file, onDone) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const r = await fetch(`${API_BASE}/api/v1/upload`, { method: 'POST', body: fd });
      const d = await r.json();
      if (d.ok && d.url) {
        onDone(d.url);
        logAction('Uploaded Home Card Photo', `Uploaded ${file.name}`);
      }
    } catch (_) {
      onDone(URL.createObjectURL(file));
    }
  };

  const activeFest = festivals.find((f) => f.id === selectedFestId) || festivals[0];
  const updateActiveFest = (patch) => {
    setFestivals((prev) => prev.map((f) => (f.id === selectedFestId ? { ...f, ...patch } : f)));
  };

  const publishLiveThemeAndBanners = async (label) => {
    const themePayload = {
      mart: {
        key: 'mart',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: activeFest.surface || '#FFFBEB',
        bannerText: activeFest.bannerText || `${activeFest.emoji} ${activeFest.name} • Live Deals`,
      },
      food: {
        key: 'food',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: '#FFF5F5',
        bannerText: activeFest.bannerText || `${activeFest.emoji} ${activeFest.name} Food Specials`,
      },
      print: {
        key: 'print',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: '#F0FDF4',
        bannerText: activeFest.bannerText || 'Safe & Secure Printing • 11 mins',
      },
      categories: {
        key: 'categories',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: activeFest.surface || '#FEFCE8',
        bannerText: activeFest.bannerText,
      },
      reorder: {
        key: 'reorder',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: '#FFFBEB',
        bannerText: activeFest.bannerText,
      },
      delivery_home: {
        key: 'delivery_home',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: '#F4F6FB',
        bannerText: activeFest.bannerText,
      },
    };
    const bannerPayload = {
      mart_campaign: {
        slot: 'mart_campaign',
        title: activeFest.bannerTitle || activeFest.name,
        subtitle: activeFest.bannerSub || activeFest.bannerText || '',
        mediaType: activeFest.mediaType || 'image',
        mediaUrl: activeFest.mediaUrl || '',
        bg_gradient: [activeFest.gradStart, activeFest.gradEnd],
      },
      festive_home: verticalBentos.mart,
      festive_food: verticalBentos.food,
      festive_browse: verticalBentos.browse,
      festive_print: verticalBentos.print,
    };
    try {
      await Promise.all([
        fetch(`${API_BASE}/api/v1/sdui/themes`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(themePayload),
        }),
        fetch(`${API_BASE}/api/v1/sdui/banners`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bannerPayload),
        }),
      ]);
      logAction(label, `🚀 ${activeFest.name} pushed live to Customer & Rider Apps!`);
    } catch (_) {
      logAction(label, 'Saved locally (backend unreachable)');
    }
  };

  // Module 3: Orders (Live from MongoDB)
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [inspectOrder, setInspectOrder] = useState(null);

  // Module 4: Stores (Live from MongoDB)
  const [stores, setStores] = useState([]);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editingCouponCode, setEditingCouponCode] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'flat',
    amount: 75,
    maxDiscount: 150,
    minCart: 249,
    vertical: 'All',
    active: true,
  });

  const openNewCouponModal = () => {
    setEditingCouponCode(null);
    setCouponForm({ code: '', type: 'flat', amount: 75, maxDiscount: 150, minCart: 249, vertical: 'All', active: true });
    setShowCouponModal(true);
  };

  const openEditCouponModal = (c) => {
    const isPct = /%/.test(c.discount || '');
    const nums = (c.discount || '').match(/\d+/g) || [];
    setEditingCouponCode(c.code);
    setCouponForm({
      code: c.code,
      type: isPct ? 'percent' : 'flat',
      amount: Number(nums[0] || 50),
      maxDiscount: Number(nums[1] || 100),
      minCart: Number(c.minCart || 199),
      vertical: c.vertical || 'All',
      active: c.active !== false,
    });
    setShowCouponModal(true);
  };

  const [inspectStore, setInspectStore] = useState(null);
  const [inspectStoreMenu, setInspectStoreMenu] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);

  const openInspectStore = async (s) => {
    setInspectStore(s);
    setInspectStoreMenu(s.menu || []);
    setLoadingMenu(true);
    try {
      const r = await fetch(`${API_BASE}/api/v1/catalog?storeId=${encodeURIComponent(s.id)}`);
      const d = await r.json();
      if (d.ok && Array.isArray(d.items) && d.items.length > 0) {
        setInspectStoreMenu(d.items);
      } else {
        const vt = /print/i.test(s.type) ? 'print' : (/dark|mart/i.test(s.type) ? 'mart' : 'food');
        const r2 = await fetch(`${API_BASE}/api/v1/catalog?verticalType=${vt}`);
        const d2 = await r2.json();
        if (d2.ok && Array.isArray(d2.items)) setInspectStoreMenu(d2.items);
      }
    } catch {}
    setLoadingMenu(false);
  };
  const [showAddStore, setShowAddStore] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', type: 'Restaurant', category: '', commission: 20 });

  // Module 5: Riders
  const [riders, setRiders] = useState(INITIAL_RIDERS);
  const [surgePay, setSurgePay] = useState(25);
  const [dailyBonus, setDailyBonus] = useState(450);

  // Module 6: Catalog & Print (Live from MongoDB)
  const [catalog, setCatalog] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productModalMode, setProductModalMode] = useState('mart');
  const [printRates, setPrintRates] = useState({ bwPage: 3, colorPage: 10, passportSet: 39, glossyPhoto: 29 });

  useEffect(() => {
    const mapAdminOrder = (o) => ({
      id: o.orderId,
      vertical: o.vertical,
      store: o.storeName,
      customer: o.customerName,
      drop: o.dropAddress,
      items: o.itemsSummary,
      total: o.total,
      payout: (o.riderPayout || 45) + (o.surgePay || 20),
      status: o.status,
      rider: o.riderName || '',
      pin: o.deliveryPin,
    });

    Promise.all([
      fetch(`${API_BASE}/api/v1/orders`).then((r) => r.json()),
      fetch(`${API_BASE}/api/v1/stores`).then((r) => r.json()),
      fetch(`${API_BASE}/api/v1/catalog`).then((r) => r.json()),
    ])
      .then(([ordRes, stRes, catRes]) => {
        if (ordRes.ok && Array.isArray(ordRes.orders)) {
          setOrders(ordRes.orders.map(mapAdminOrder));
        }
        if (stRes.ok && Array.isArray(stRes.stores)) {
          setStores(stRes.stores.map((s) => ({
            id: s.storeId,
            name: s.name,
            type: s.type === 'food' ? 'Restaurant' : s.type === 'print' ? 'Print Hub' : 'Mart Seller',
            category: s.category,
            owner: s.ownerEmail,
            commission: s.commissionPct,
            rating: s.rating,
            eta: s.eta,
            open: s.isOpen,
            approved: s.isApproved,
            kyc: 'Verified',
            menu: [],
          })));
        }
        if (catRes.ok && Array.isArray(catRes.items)) {
          setCatalog(catRes.items.map((c) => ({
            id: c.itemId,
            title: c.name,
            subTab: c.category,
            weight: c.variants?.[0]?.label || '1 pc',
            price: c.price,
            mrp: c.mrp,
            stock: c.stock,
            active: c.inStock,
          })));
        }
      })
      .catch(() => {});

    return subscribeOrderEvents({
      onNewOrder: (o) => {
        const mapped = mapAdminOrder(o);
        setOrders((prev) => [mapped, ...prev.filter((x) => x.id !== mapped.id)]);
        playOrderAlertBeep();
        showOrderWebNotification({
          title: `🔔 New ${mapped.vertical} Order ${mapped.id}`,
          body: `${mapped.customer} • ${mapped.store} • ₹${mapped.total}`,
          tag: mapped.id,
        });
        logAction(`New order ${mapped.id}`, `🔔 New ${mapped.vertical} Order ${mapped.id} (₹${mapped.total})`);
      },
      onUpdatedOrder: (o) => {
        const mapped = mapAdminOrder(o);
        setOrders((prev) => prev.map((x) => (x.id === mapped.id ? mapped : x)));
      },
    });
  }, []);

  // Module 7: Fees & Tax
  const [fees, setFees] = useState({ baseDelivery: 25, freeThreshold: 199, smallCartFee: 15, handlingFee: 4, rainSurgeActive: true, foodGst: 5, printGst: 18 });

  // Module 8: Coupons, Gold & Push
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [goldPrice, setGoldPrice] = useState(1);
  const [pushForm, setPushForm] = useState({ title: '⚡ 8-Min Festive Flash Sale!', body: 'Use WINKIT50 for 50% OFF on Mart & Food!', target: 'All Customers' });

  // Module 9: Finance
  const [settledStores, setSettledStores] = useState({});

  // Module 10: Support & RBAC
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [roles, setRoles] = useState([
    { role: 'Super Admin', users: 1, perms: 'Full Access (All 10 Modules)' },
    { role: 'Ops Manager', users: 3, perms: 'Orders, Riders, Stores' },
    { role: 'Theme & Content Editor', users: 2, perms: 'Unified Theme Studio & Banners' },
    { role: 'Finance & Payouts', users: 2, perms: 'Settlements, GST, Coupons' },
  ]);

  const maxGmv = Math.max(...REVENUE_CHART.map((d) => d.gmv));
  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== 'ALL' && o.vertical !== orderFilter) return false;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      return o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.store.toLowerCase().includes(q);
    }
    return true;
  });

  const handleLogin = (u) => {
    localStorage.setItem('winkit_portal_user', JSON.stringify(u));
    setAuthUser(u);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setAuthView('landing');
  };

  const handleLogout = () => {
    const wasAdmin = authUser?.role === 'super_admin';
    localStorage.removeItem('winkit_portal_user');
    setAuthUser(null);
    if (wasAdmin) {
      window.history.replaceState(null, '', '/admin');
      setAuthView('admin_login');
    } else {
      navigateAuth('storefront');
    }
  };

  if (authView === 'privacy_policy' || getPublicLegalPath() === 'privacy_policy') {
    return (
      <PrivacyPolicyPage
        onBackToHome={() => navigateAuth('storefront')}
        onOpenDeleteAccount={() => navigateAuth('user_account_delete')}
      />
    );
  }

  if (authView === 'user_account_delete' || getPublicLegalPath() === 'user_account_delete') {
    return (
      <UserAccountDeletePage
        onBackToHome={() => navigateAuth('storefront')}
        onOpenPrivacyPolicy={() => navigateAuth('privacy_policy')}
      />
    );
  }

  if (!authUser) {
    if (authView === 'admin_login' || isAdminPath()) {
      return (
        <LoginScreen
          adminMode
          initialRole="super_admin"
          onLogin={handleLogin}
        />
      );
    }
    if (authView === 'register') {
      return (
        <PartnerRegisterPage
          onBackToLogin={() => navigateAuth('login')}
          onBackToLanding={() => navigateAuth('storefront')}
          onRegistered={handleLogin}
        />
      );
    }
    if (authView === 'login' || isPartnerPath()) {
      return (
        <LoginScreen
          initialRole={loginRoleHint}
          onLogin={handleLogin}
          onOpenRegister={() => navigateAuth('register')}
          onBackToLanding={() => navigateAuth('storefront')}
        />
      );
    }
    return (
      <CustomerStorefront
        onOpenPartnerPortal={() => navigateAuth('login')}
        onPartnerLogin={handleLogin}
      />
    );
  }

  if (authUser.role === 'food_partner') {
    return <FoodPartnerDashboard user={authUser} onLogout={handleLogout} />;
  }

  if (authUser.role === 'blinkit_partner') {
    return <BlinkitSellerDashboard user={authUser} onLogout={handleLogout} />;
  }

  if (authUser.role === 'print_partner') {
    return <PrintPartnerDashboard user={authUser} onLogout={handleLogout} />;
  }

  return (
    <div className="layout">
      {/* Mobile Header */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 28 }} />
          <span className="pill pill-red">SUPER ADMIN</span>
        </div>
        <button className="btn" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px 16px', borderBottom: '1px solid #1e293b', marginBottom: 10 }}>
          <div style={{ background: '#ffffff', padding: '4px 10px', borderRadius: 10, display: 'inline-flex', alignItems: 'center' }}>
            <img src="/winkit_logo.png" alt="Winkit" style={{ height: 26 }} />
          </div>
          <span className="pill" style={{ background: 'rgba(226,55,68,0.2)', color: '#fda4af' }}>ADMIN</span>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenu(false);
              }}
            >
              <Icon size={17} /> {item.label}
            </button>
          );
        })}

        <div style={{ marginTop: 'auto', padding: 12, background: '#1e293b', borderRadius: 12, border: '1px solid #334155', fontSize: 11.5, color: '#e2e8f0' }}>
          <strong>{authUser.name}</strong>
          <div style={{ color: '#94a3b8', marginTop: 2 }}>{authUser.email}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
            <span className="pill" style={{ background: 'rgba(22,163,74,0.25)', color: '#86efac' }}>10/10 Live</span>
            <button onClick={handleLogout} style={{ border: 'none', background: 'transparent', color: '#fda4af', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 11.5 }}>
              <LogOut size={13} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900 }}>{NAV_ITEMS.find((n) => n.id === activeTab)?.label}</h1>
            <p style={{ color: '#6b7280', fontSize: 12.5 }}>Winkit Unified Super Admin • Mart + Food + Print + Delivery Fleet</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' }} onClick={async () => { const p = await unlockAlertsAndNotifications(); logAction('Enabled sound & browser notifications', p === 'granted' ? '🔔 Sound & Desktop Alerts Enabled!' : `Alert sound unlocked (${p})`); }}>
              🔔 Enable Sound &amp; Alerts
            </button>
            <button className="btn btn-primary" onClick={() => publishLiveThemeAndBanners('Published live app theme & layout')}>
              <Rocket size={15} /> Publish Live Changes
            </button>
          </div>
        </div>

        {/* 1. DASHBOARD & ANALYTICS */}
        {activeTab === 'dashboard' && (
          <LiveAnalyticsBoard
            vertical="All"
            accent="#e23744"
            onOpenThemes={() => setActiveTab('themes')}
          />
        )}

        {/* 2. UNIFIED THEME CUSTOMIZATION TAB */}
        {activeTab === 'themes' && (
          <div>
            <div className="card" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className={`btn ${studioApp === 'customer' ? 'btn-primary' : ''}`} onClick={() => setStudioApp('customer')}>
                  <Smartphone size={16} /> Customer App
                </button>
                <button className={`btn ${studioApp === 'delivery' ? 'btn-green' : ''}`} onClick={() => setStudioApp('delivery')}>
                  <Bike size={16} /> Delivery Boy App
                </button>
                {studioApp === 'customer' && (
                  <div style={{ display: 'flex', gap: 4, background: '#f1f5f9', padding: 4, borderRadius: 10 }}>
                    {[
                      { id: 'mart', label: 'Mart' },
                      { id: 'food', label: 'Food' },
                      { id: 'browse', label: 'Browse' },
                      { id: 'print', label: 'Print' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setStudioSectionTab(t.id)}
                        className="btn"
                        style={{
                          padding: '5px 10px',
                          fontSize: 12,
                          background: studioSectionTab === t.id ? '#0f172a' : 'transparent',
                          color: studioSectionTab === t.id ? '#fff' : '#475569',
                          borderColor: 'transparent',
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, padding: '0 8px' }}>
                  <input type="checkbox" checked={syncBoth} onChange={(e) => setSyncBoth(e.target.checked)} />
                  Sync theme to Both Apps
                </label>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className={`btn ${showFestList ? 'btn-primary' : ''}`} onClick={() => setShowFestList(!showFestList)}>
                  {showFestList ? 'Hide Festivals List' : '🎉 Show Festivals & Weather'}
                </button>
                <button className="btn" onClick={() => setShowCalendar2027(true)}><CalendarDays size={15} /> Open Calendar</button>
                <button className="btn btn-primary" onClick={() => setShowCustomFest(true)}><Plus size={15} /> Create Custom Festival</button>
              </div>
            </div>

            <div className="studio-3col" style={{ gridTemplateColumns: showFestList ? '270px 1fr 330px' : '1fr 340px' }}>
              {/* Left: Festivals List (Hidden until clicked) */}
              {showFestList && (
              <div className="card" style={{ padding: 14 }}>
                <h3 style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 8 }}>Festivals & Weather</h3>
                <input className="input" style={{ marginBottom: 10 }} placeholder="Search Holi, Diwali, Eid..." value={festSearch} onChange={(e) => setFestSearch(e.target.value)} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 500, overflowY: 'auto' }}>
                  {festivals.filter((f) => f.name.toLowerCase().includes(festSearch.toLowerCase())).map((f) => {
                    const sel = f.id === selectedFestId;
                    return (
                      <button
                        key={f.id}
                        onClick={() => handleSelectFestival(f.id)}
                        style={{
                          padding: '10px 12px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
                          border: sel ? '2px solid #e23744' : '1px solid #e5e7eb',
                          background: sel ? '#fef2f2' : '#fff',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 13 }}>{f.emoji} {f.name}</strong>
                          <span className="pill pill-blue">{f.date}</span>
                        </div>
                        <div style={{ height: 5, borderRadius: 99, marginTop: 8, background: `linear-gradient(90deg, ${f.gradStart}, ${f.gradEnd})` }} />
                      </button>
                    );
                  })}
                </div>
              </div>
              )}

              {/* Middle: Colors + Banner (Image / GIF / Video) for Selected Festival */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ fontWeight: 800 }}>{activeFest.emoji} {activeFest.name} Editor</h3>
                  <button className="btn btn-primary" onClick={() => publishLiveThemeAndBanners(`Applied ${activeFest.name} to ${syncBoth ? 'Both Apps' : studioApp}`)}>
                    Apply Theme
                  </button>
                </div>

                {/* Clean Live Gradient Strip + Pure Color Swatch Dots */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 14px', borderRadius: 12, background: `linear-gradient(135deg, ${activeFest.gradStart}, ${activeFest.gradEnd})`, marginBottom: 14 }}>
                  <span style={{ color: '#fff', fontSize: 12, fontWeight: 800, letterSpacing: 0.3 }}>
                    Live Header Gradient
                  </span>
                  <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                    {[
                      { gs: '#DB2777', ge: '#06B6D4', cta: '#BE185D', sf: '#FDF2F8' },
                      { gs: '#7C2D12', ge: '#D97706', cta: '#B45309', sf: '#FFFBEB' },
                      { gs: '#7F1D1D', ge: '#B91C1C', cta: '#15803D', sf: '#FFFBEB' },
                      { gs: '#064E3B', ge: '#059669', cta: '#047857', sf: '#ECFDF5' },
                      { gs: '#0F172A', ge: '#0284C7', cta: '#0369A1', sf: '#F0F9FF' },
                      { gs: '#4F46E5', ge: '#EC4899', cta: '#4338CA', sf: '#F5F3FF' },
                    ].map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        title="Apply color palette"
                        onClick={() => updateActiveFest({ gradStart: p.gs, gradEnd: p.ge, cta: p.cta, surface: p.sf })}
                        style={{
                          width: 22, height: 22, borderRadius: 999,
                          border: activeFest.gradStart === p.gs ? '2.5px solid #fff' : '1.5px solid rgba(255,255,255,0.65)',
                          background: `linear-gradient(135deg, ${p.gs}, ${p.ge})`,
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    { label: 'Gradient Start', field: 'gradStart', val: activeFest.gradStart },
                    { label: 'Gradient End', field: 'gradEnd', val: activeFest.gradEnd },
                    { label: 'CTA Button', field: 'cta', val: activeFest.cta },
                    { label: 'Surface Tint', field: 'surface', val: activeFest.surface },
                  ].map((c) => (
                    <div key={c.field}>
                      <label style={{ fontSize: 11.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>{c.label}</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 8px', border: '1px solid #e5e7eb', borderRadius: 10, background: '#fff' }}>
                        <input
                          type="color"
                          value={c.val}
                          onChange={(e) => updateActiveFest({ [c.field]: e.target.value })}
                          style={{ width: 30, height: 30, border: 'none', borderRadius: 8, padding: 0, cursor: 'pointer', background: 'transparent' }}
                        />
                        <input
                          type="text"
                          value={c.val.toUpperCase()}
                          onChange={(e) => updateActiveFest({ [c.field]: e.target.value })}
                          style={{ border: 'none', outline: 'none', fontSize: 12.5, fontWeight: 800, fontFamily: 'monospace', width: '100%', color: '#111827' }}
                        />
                      </div>
                    </div>
                  ))}
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ fontSize: 11.5, fontWeight: 700 }}>{studioApp === 'delivery' ? 'Rider Surge Text' : 'Customer Top Banner Text'}</label>
                    <input className="input" value={studioApp === 'delivery' ? activeFest.riderText : activeFest.bannerText} onChange={(e) => updateActiveFest(studioApp === 'delivery' ? { riderText: e.target.value } : { bannerText: e.target.value })} />
                  </div>
                </div>

                <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
                <h4 style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>Banner for {activeFest.name} (Image / GIF / Video)</h4>

                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, border: '2px dashed #93c5fd', borderRadius: 12, background: '#eff6ff', cursor: 'pointer', marginBottom: 12, fontSize: 12.5, fontWeight: 800, color: '#1d4ed8' }}>
                  <UploadCloud size={18} /> Upload Banner Image / GIF / MP4 (Cloud Media)
                  <input
                    type="file"
                    accept="image/*,video/mp4,.gif"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const mediaType = file.type.startsWith('video/') ? 'video' : file.name.endsWith('.gif') ? 'gif' : 'image';
                      uploadBentoImage(file, (url) => updateActiveFest({ mediaUrl: url, mediaType }));
                    }}
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 700 }}>Placement Slot</label>
                    <select className="select" value={activeFest.placement} onChange={(e) => updateActiveFest({ placement: e.target.value })}>
                      <option value="top_hero">Top Hero</option>
                      <option value="mid_campaign">Mid Campaign</option>
                      <option value="bottom_promo">Bottom Promo</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 700 }}>Media Type</label>
                    <select className="select" value={activeFest.mediaType} onChange={(e) => updateActiveFest({ mediaType: e.target.value })}>
                      <option value="image">Image</option>
                      <option value="gif">Animated GIF</option>
                      <option value="video">MP4 Video</option>
                    </select>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}><label style={{ fontSize: 11.5, fontWeight: 700 }}>Banner Title</label><input className="input" value={activeFest.bannerTitle} onChange={(e) => updateActiveFest({ bannerTitle: e.target.value })} /></div>
                  <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    {activeFest.mediaUrl && <img src={activeFest.mediaUrl} alt="" style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'cover' }} />}
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', flex: 1 }}>📷 {getMediaName(activeFest.mediaUrl, 'Banner photo')}</span>
                  </div>
                </div>

                <hr style={{ margin: '18px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
                <div style={{ marginBottom: 14 }}>
                  <h4 style={{ fontWeight: 800, fontSize: 13.5, marginBottom: 8 }}>📌 Mart &amp; Food Sub-Tabs (Reorder, Hide or Add Custom)</h4>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>Mart Tabs</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    {festiveBento.martSubTabs.map((st, idx) => (
                      <div key={st.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 999, background: st.active ? '#f1f5f9' : '#fee2e2', border: '1px solid #cbd5e1', fontSize: 11.5, fontWeight: 800 }}>
                        {idx > 0 && (
                          <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...p.martSubTabs]; [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; return { ...p, martSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, fontWeight: 900 }}>←</button>
                        )}
                        <span style={{ cursor: 'pointer', opacity: st.active ? 1 : 0.45 }} onClick={() => setFestiveBento((p) => ({ ...p, martSubTabs: p.martSubTabs.map((x, i) => (i === idx ? { ...x, active: !x.active } : x)) }))}>
                          {st.emoji} {st.label}
                        </span>
                        {idx < festiveBento.martSubTabs.length - 1 && (
                          <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...p.martSubTabs]; [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]]; return { ...p, martSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, fontWeight: 900 }}>→</button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>Food Tabs</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    {festiveBento.foodSubTabs.map((st, idx) => (
                      <div key={st.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 999, background: st.active ? '#fff1f2' : '#f1f5f9', border: '1px solid #fecdd3', fontSize: 11.5, fontWeight: 800 }}>
                        {idx > 0 && (
                          <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...p.foodSubTabs]; [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; return { ...p, foodSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, fontWeight: 900 }}>←</button>
                        )}
                        <span style={{ cursor: 'pointer', opacity: st.active ? 1 : 0.45 }} onClick={() => setFestiveBento((p) => ({ ...p, foodSubTabs: p.foodSubTabs.map((x, i) => (i === idx ? { ...x, active: !x.active } : x)) }))}>
                          {st.emoji} {st.label}
                        </span>
                        {idx < festiveBento.foodSubTabs.length - 1 && (
                          <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...p.foodSubTabs]; [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]]; return { ...p, foodSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, fontWeight: 900 }}>→</button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <select className="select" style={{ width: 90 }} value={newSubTab.target} onChange={(e) => setNewSubTab((p) => ({ ...p, target: e.target.value }))}>
                      <option value="mart">Mart</option>
                      <option value="food">Food</option>
                    </select>
                    <input className="input" style={{ width: 52 }} placeholder="🪔" value={newSubTab.emoji} onChange={(e) => setNewSubTab((p) => ({ ...p, emoji: e.target.value }))} />
                    <input className="input" style={{ flex: 1 }} placeholder="Custom tab (e.g. Diwali, Momos)" value={newSubTab.label} onChange={(e) => setNewSubTab((p) => ({ ...p, label: e.target.value }))} />
                    <button type="button" className="btn btn-green" onClick={() => { if (!newSubTab.label.trim()) return; const key = newSubTab.target === 'food' ? 'foodSubTabs' : 'martSubTabs'; setFestiveBento((p) => ({ ...p, [key]: [...p[key], { label: newSubTab.label.trim(), emoji: newSubTab.emoji || '✨', active: true }] })); setNewSubTab((p) => ({ ...p, emoji: '✨', label: '' })); }}>+ Add Tab</button>
                  </div>
                </div>

                <div style={{ marginBottom: 14, padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: 13 }}>⭐ Season&apos;s Best &amp; Spotlight Stores</span>
                    <label style={{ fontSize: 11.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <input type="checkbox" checked={festiveBento.showSeasonSection} onChange={(e) => setFestiveBento((p) => ({ ...p, showSeasonSection: e.target.checked }))} /> Show Carousel
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                    <input className="input" placeholder="Section Title" value={festiveBento.seasonTitle} onChange={(e) => setFestiveBento((p) => ({ ...p, seasonTitle: e.target.value }))} />
                    <select className="select" value={festiveBento.seasonCategory} onChange={(e) => setFestiveBento((p) => ({ ...p, seasonCategory: e.target.value }))}>
                      <option value="All">All Products</option>
                      <option value="Dairy & Bread">Dairy &amp; Bread</option>
                      <option value="Vegetables & Fruits">Vegetables &amp; Fruits</option>
                      <option value="Snacks & Drinks">Snacks &amp; Drinks</option>
                      <option value="Winter Care">Winter Care</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Beauty & Care">Beauty &amp; Care</option>
                      <option value="Gifting">Gifting</option>
                    </select>
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Pick Stores in Spotlight (leave all unchecked = show all open stores)</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {stores.map((st) => {
                      const picked = festiveBento.spotlightStoreIds.includes(st.id);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setFestiveBento((p) => ({
                            ...p,
                            spotlightStoreIds: picked ? p.spotlightStoreIds.filter((x) => x !== st.id) : [...p.spotlightStoreIds, st.id],
                          }))}
                          style={{
                            padding: '4px 9px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 800,
                            border: picked ? '1.5px solid #15803d' : '1px solid #cbd5e1',
                            background: picked ? '#dcfce7' : '#fff',
                            color: picked ? '#15803d' : '#475569',
                            cursor: 'pointer',
                          }}
                        >
                          {picked ? '✓ ' : ''}{st.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <hr style={{ margin: '18px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <h4 style={{ fontWeight: 800, fontSize: 14 }}>🎄 Home Hero, Reward Strip &amp; Cards</h4>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[
                      { id: 'bento_5', label: '5-Card Bento' },
                      { id: 'grid_2x2', label: '2x2 Grid' },
                      { id: 'banner_only', label: 'Hero Only' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setFestiveBento((p) => ({ ...p, cardStyle: st.id }))}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 800,
                          border: festiveBento.cardStyle === st.id ? '1.5px solid #e23744' : '1px solid #e2e8f0',
                          background: festiveBento.cardStyle === st.id ? '#fff1f2' : '#fff',
                          color: festiveBento.cardStyle === st.id ? '#e23744' : '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                  <div><label style={{ fontSize: 11, fontWeight: 700 }}>Top Hero Title</label><input className="input" value={festiveBento.heroTitle} onChange={(e) => setFestiveBento((p) => ({ ...p, heroTitle: e.target.value }))} /></div>
                  <div><label style={{ fontSize: 11, fontWeight: 700 }}>Top Hero Subtitle</label><input className="input" value={festiveBento.heroSubtitle} onChange={(e) => setFestiveBento((p) => ({ ...p, heroSubtitle: e.target.value }))} /></div>
                  <div style={{ gridColumn: 'span 2' }}><label style={{ fontSize: 11, fontWeight: 700 }}>Free Reward Strip</label><input className="input" value={festiveBento.rewardText} onChange={(e) => setFestiveBento((p) => ({ ...p, rewardText: e.target.value }))} /></div>
                </div>

                {festiveBento.cardStyle !== 'banner_only' && (
                  <div style={{ padding: 12, background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      {[
                        ...(festiveBento.cardStyle === 'bento_5' ? [{ id: 'left', label: 'Featured Card' }] : []),
                        { id: '0', label: 'Card #1' },
                        { id: '1', label: 'Card #2' },
                        { id: '2', label: 'Card #3' },
                        { id: '3', label: 'Card #4' },
                      ].map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedBentoSlot(slot.id)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 8,
                            fontSize: 11.5,
                            fontWeight: 800,
                            border: 'none',
                            background: selectedBentoSlot === slot.id ? '#0f172a' : '#e2e8f0',
                            color: selectedBentoSlot === slot.id ? '#fff' : '#334155',
                            cursor: 'pointer',
                          }}
                        >
                          {slot.label}
                        </button>
                      ))}
                    </div>

                    {selectedBentoSlot === 'left' && festiveBento.cardStyle === 'bento_5' ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input className="input" placeholder="Top Headline" value={festiveBento.leftHeadline} onChange={(e) => setFestiveBento((p) => ({ ...p, leftHeadline: e.target.value }))} />
                        <input className="input" placeholder="Price (₹89)" value={festiveBento.leftPrice} onChange={(e) => setFestiveBento((p) => ({ ...p, leftPrice: e.target.value }))} />
                        <input className="input" placeholder="Card Title" value={festiveBento.leftTitle} onChange={(e) => setFestiveBento((p) => ({ ...p, leftTitle: e.target.value }))} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: '#fff', borderRadius: 9, border: '1px solid #cbd5e1' }}>
                          {festiveBento.leftImageUrl && <img src={festiveBento.leftImageUrl} alt="" style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }} />}
                          <span style={{ fontSize: 11.5, fontWeight: 700, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getMediaName(festiveBento.leftImageUrl)}</span>
                          <label className="btn" style={{ background: '#dbeafe', color: '#1d4ed8', cursor: 'pointer', padding: '4px 9px', fontSize: 11 }}>
                            Upload Photo<input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadBentoImage(e.target.files?.[0], (url) => setFestiveBento((p) => ({ ...p, leftImageUrl: url })))} />
                          </label>
                        </div>
                      </div>
                    ) : (
                      (() => {
                        const idx = Number(selectedBentoSlot === 'left' ? 0 : selectedBentoSlot);
                        const mc = festiveBento.miniCards[idx] || festiveBento.miniCards[0];
                        return (
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <input className="input" placeholder="Tag Prefix (Starting at / Up to)" value={mc.prefix} onChange={(e) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, prefix: e.target.value } : x)) }))} />
                            <input className="input" placeholder="Price / Offer (₹99 / 60% OFF)" value={mc.highlight} onChange={(e) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, highlight: e.target.value } : x)) }))} />
                            <input className="input" placeholder="Card Title" value={mc.title} onChange={(e) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)) }))} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: '#fff', borderRadius: 9, border: '1px solid #cbd5e1' }}>
                              {mc.imageUrl && <img src={mc.imageUrl} alt="" style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }} />}
                              <span style={{ fontSize: 11.5, fontWeight: 700, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getMediaName(mc.imageUrl)}</span>
                              <label className="btn" style={{ background: '#dbeafe', color: '#1d4ed8', cursor: 'pointer', padding: '4px 9px', fontSize: 11 }}>
                                Upload Photo<input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadBentoImage(e.target.files?.[0], (url) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, imageUrl: url } : x)) })))} />
                              </label>
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </div>
                )}
              </div>

              {/* Right: Exact Real App Live Phone Preview */}
              <div className="phone-frame">
                <div className="phone-screen" style={{ background: activeFest.gradStart }}>
                  <div style={{ padding: '12px 12px 10px', color: '#fff', background: `linear-gradient(135deg, ${activeFest.gradStart}, ${activeFest.gradEnd})` }}>
                    <div style={{ fontSize: 9.5, fontWeight: 800, opacity: 0.9, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{activeFest.emoji} {activeFest.name}</span>
                      <span>8 mins</span>
                    </div>
                    <div style={{ marginTop: 8, background: '#fff', color: '#6b7280', padding: '6px 9px', borderRadius: 9, fontSize: 10.5, fontWeight: 600 }}>
                      🔍 Search deals, groceries, food...
                    </div>
                    {studioApp === 'customer' && (
                      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: 8, paddingBottom: 2 }}>
                        {festiveBento.martSubTabs.filter((s) => s.active).map((s, idx) => (
                          <div key={s.label} style={{ fontSize: 9.5, fontWeight: 800, whiteSpace: 'nowrap', borderBottom: idx === 0 ? '2px solid #fff' : 'none', paddingBottom: 2, opacity: idx === 0 ? 1 : 0.8 }}>
                            {s.emoji} {s.label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: 10 }}>
                    {studioApp === 'customer' ? (
                      <>
                        {/* Exact Hero Banner (themed colors) */}
                        <div style={{ padding: '10px 12px', borderRadius: 12, background: `linear-gradient(135deg, ${activeFest.gradStart}, ${activeFest.gradEnd})`, border: '1px solid rgba(255,255,255,0.28)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <span style={{ fontSize: 20 }}>{festiveBento.heroLeftEmoji}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ color: '#FDE047', fontWeight: 900, fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{festiveBento.heroTitle}</div>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: 9.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{festiveBento.heroSubtitle}</div>
                          </div>
                          <span style={{ fontSize: 18 }}>{festiveBento.heroRightEmoji}</span>
                        </div>

                        {/* Exact Free Reward Pill */}
                        <div style={{ padding: '7px 10px', borderRadius: 10, background: `linear-gradient(90deg, #1E293B, ${activeFest.cta})`, color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span>{festiveBento.rewardEmoji} {festiveBento.rewardText}</span>
                          <span>›</span>
                        </div>

                        {/* Exact 5-Card Bento or 2x2 Grid (themed card inner colors) */}
                        {festiveBento.cardStyle !== 'banner_only' && (
                          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                            {festiveBento.cardStyle === 'bento_5' && (
                              <div style={{ flex: 4, borderRadius: 12, padding: 7, background: `linear-gradient(180deg, ${activeFest.gradStart}ee, #0f172a)`, border: '1px solid rgba(255,255,255,0.18)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                                <div style={{ color: '#FEF08A', fontSize: 8.5, fontWeight: 900, lineHeight: 1.15 }}>{festiveBento.leftHeadline}</div>
                                <div style={{ background: activeFest.cta, color: '#fff', fontSize: 9.5, fontWeight: 900, padding: '2px 7px', borderRadius: 6, margin: '4px 0' }}>{festiveBento.leftPrice}</div>
                                <div style={{ color: '#fff', fontSize: 9, fontWeight: 800, marginBottom: 5 }}>{festiveBento.leftTitle}</div>
                                <img src={festiveBento.leftImageUrl} alt="" style={{ width: '100%', height: 68, objectFit: 'cover', borderRadius: 8 }} />
                              </div>
                            )}
                            <div style={{ flex: 6, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                              {festiveBento.miniCards.map((mc, i) => (
                                <div key={i} style={{ background: `linear-gradient(180deg, ${activeFest.gradEnd}dd, #0f172a)`, borderRadius: 10, padding: 5, border: '1px solid rgba(255,255,255,0.16)', textAlign: 'center' }}>
                                  <div style={{ fontSize: 7.5, color: '#e2e8f0', fontWeight: 700 }}>{mc.prefix} <span style={{ background: activeFest.cta, color: '#fff', padding: '1px 4px', borderRadius: 4 }}>{mc.highlight}</span></div>
                                  <div style={{ fontSize: 8.5, color: '#fff', fontWeight: 800, margin: '3px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mc.title}</div>
                                  <img src={mc.imageUrl} alt="" style={{ width: '100%', height: 42, objectFit: 'cover', borderRadius: 6 }} />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Bottom Campaign Strip */}
                        <div style={{ padding: '8px 10px', borderRadius: 12, background: 'linear-gradient(90deg, #065F46, #047857)', border: '1px solid rgba(250,204,21,0.5)', display: 'flex', alignItems: 'center', gap: 8 }}>
                          {activeFest.mediaUrl && <img src={activeFest.mediaUrl} alt="" style={{ width: 30, height: 30, borderRadius: 7, objectFit: 'cover' }} />}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ color: '#fff', fontWeight: 900, fontSize: 10, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeFest.bannerTitle}</div>
                            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 8.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeFest.bannerSub}</div>
                          </div>
                          <span style={{ background: '#991B1B', color: '#FEF08A', padding: '4px 8px', borderRadius: 7, fontSize: 9, fontWeight: 900 }}>Explore</span>
                        </div>
                      </>
                    ) : (
                      <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #e5e7eb' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 13 }}>
                          <span>WK-9048 • Mart</span>
                          <span style={{ color: activeFest.cta }}>₹{42 + surgePay}</span>
                        </div>
                        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>Pickup: Dark Store #12 → Tilak Nagar</div>
                        <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 9, background: activeFest.cta, color: '#fff', textAlign: 'center', fontWeight: 900, fontSize: 11.5 }}>
                          ACCEPT ORDER (+₹{surgePay} SURGE)
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. ORDERS & DISPATCH */}
        {activeTab === 'orders' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['ALL', 'Mart', 'Food', 'Print'].map((v) => (
                  <button key={v} className={`btn ${orderFilter === v ? 'btn-primary' : ''}`} onClick={() => setOrderFilter(v)}>{v}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative' }}>
                  <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#6b7280' }} />
                  <input className="input" style={{ paddingLeft: 30, width: 200 }} placeholder="Search order..." value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} />
                </div>
                <button className="btn btn-green" onClick={() => {
                  const id = `WK-${Math.floor(1000 + Math.random() * 9000)}`;
                  setOrders([{ id, vertical: 'Mart', store: 'Winkit Dark Store #12', customer: 'Priya S.', drop: 'C-Scheme, Jaipur', items: 'Fresh Milk + Fruits', total: 185, payout: 52, status: 'Ready', rider: '', pin: '3912' }, ...orders]);
                  logAction(`Created order ${id}`, `Created ${id}`);
                }}><Plus size={14} /> New Order</button>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Order</th><th>Store</th><th>Customer</th><th>Total</th><th>Status</th><th>Rider</th><th>Action</th></tr></thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.id}</strong> ({o.vertical})</td>
                      <td>{o.store}</td>
                      <td>{o.customer}<div style={{ fontSize: 11, color: '#6b7280' }}>{o.drop}</div></td>
                      <td><strong>₹{o.total}</strong></td>
                      <td><span className="pill pill-blue">{o.status}</span></td>
                      <td>{o.rider || 'Unassigned'}</td>
                      <td><button className="btn" onClick={() => setInspectOrder(o)}>Inspect / Dispatch</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. RESTAURANTS & SELLERS */}
        {activeTab === 'stores' && (
          <div>
            <div className="kpi-grid" style={{ marginBottom: 16 }}>
              <div className="card" style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #fff 100%)', border: '1.5px solid #fecdd3' }}>
                <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Total Partners</div>
                <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{stores.length}</div>
                <div style={{ fontSize: 11.5, color: '#15803d', fontWeight: 700 }}>{stores.filter((s) => s.open).length} Open Right Now</div>
              </div>
              <div className="card" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #fff 100%)', border: '1.5px solid #a7f3d0' }}>
                <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Dark Stores (Mart)</div>
                <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{stores.filter((s) => /dark|mart/i.test(s.type)).length}</div>
                <div style={{ fontSize: 11.5, color: '#15803d', fontWeight: 700 }}>8-Min Express Hubs</div>
              </div>
              <div className="card" style={{ background: 'linear-gradient(135deg, #fef2f2 0%, #fff 100%)', border: '1.5px solid #fecaca' }}>
                <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Restaurants (Food)</div>
                <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{stores.filter((s) => /restaurant|food/i.test(s.type)).length}</div>
                <div style={{ fontSize: 11.5, color: '#e23744', fontWeight: 700 }}>Zomato-style Kitchens</div>
              </div>
              <div className="card" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #fff 100%)', border: '1.5px solid #bfdbfe' }}>
                <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Print Hubs</div>
                <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{stores.filter((s) => /print/i.test(s.type)).length}</div>
                <div style={{ fontSize: 11.5, color: '#1d4ed8', fontWeight: 700 }}>15-Min Doc SLA</div>
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontWeight: 800 }}>Restaurants, Dark Stores &amp; Print Hubs</h3>
                <button className="btn btn-primary" onClick={() => setShowAddStore(true)}><Plus size={15} /> Add Partner</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Vertical</th><th>KYC</th><th>Comm %</th><th>Status</th><th>Menu &amp; Items</th></tr></thead>
                  <tbody>
                    {stores.map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.name}</strong><div style={{ fontSize: 11, color: '#6b7280' }}>{s.category} • {s.rating}★</div></td>
                        <td><span className="pill pill-blue">{s.type}</span></td>
                        <td><span className="pill pill-green">{s.kyc}</span></td>
                        <td>{s.commission}%</td>
                        <td>
                          <button className={`pill ${s.open ? 'pill-green' : 'pill-amber'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={async () => {
                            const nextOpen = !s.open;
                            setStores((prev) => prev.map((x) => (x.id === s.id ? { ...x, open: nextOpen } : x)));
                            await fetch(`${API_BASE}/api/v1/stores/${encodeURIComponent(s.id)}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isOpen: nextOpen }),
                            }).catch(() => {});
                            logAction(`Toggled ${s.name} status`, `${s.name} is now ${nextOpen ? 'Open' : 'Closed'}`);
                          }}>{s.open ? '🟢 Open' : '🔴 Closed'}</button>
                        </td>
                        <td><button className="btn" onClick={() => openInspectStore(s)}>Inspect Menu ({s.menu?.length || 'Live'})</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. DELIVERY FLEET */}
        {activeTab === 'riders' && (
          <div>
            <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>Rain / Peak Surge (₹/order)</label><input type="number" className="input" style={{ width: 140 }} value={surgePay} onChange={(e) => setSurgePay(Number(e.target.value))} /></div>
              <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>Daily 12-Trip Bonus (₹)</label><input type="number" className="input" style={{ width: 140 }} value={dailyBonus} onChange={(e) => setDailyBonus(Number(e.target.value))} /></div>
              <button className="btn btn-green" style={{ marginTop: 18 }} onClick={() => logAction(`Updated rider surge ₹${surgePay} & bonus ₹${dailyBonus}`, 'Rider incentives updated!')}>Save Rider Incentives</button>
            </div>
            <div className="card table-wrap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ fontWeight: 800 }}>Master Mart & Print Catalog</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-green" onClick={() => { setProductModalMode('mart'); setShowAddProduct(true); }}><Plus size={15} /> Add Mart Product</button>
                  <button className="btn btn-primary" onClick={() => { setProductModalMode('print'); setShowAddProduct(true); }}><Plus size={15} /> Add Print Template</button>
                </div>
              </div>
              <table>
                <thead><tr><th>Rider</th><th>Vehicle</th><th>KYC</th><th>Status</th><th>COD Cash</th><th>Payout Due</th></tr></thead>
                <tbody>
                  {riders.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.name}</strong> ({r.id})<div style={{ fontSize: 11, color: '#6b7280' }}>{r.rating}★ • {r.tripsToday} trips today</div></td>
                      <td>{r.vehicle}</td>
                      <td>
                        <button className={`pill ${r.kyc === 'Verified' ? 'pill-green' : 'pill-amber'}`} style={{ cursor: 'pointer' }} onClick={() => {
                          setRiders((prev) => prev.map((x) => (x.id === r.id ? { ...x, kyc: 'Verified' } : x)));
                          logAction(`Approved KYC for ${r.name}`, `${r.name} KYC Verified!`);
                        }}>{r.kyc}</button>
                      </td>
                      <td><span className={`pill ${r.status === 'Online' ? 'pill-green' : 'pill-blue'}`}>{r.status}</span></td>
                      <td>₹{r.codCash} / ₹{r.codLimit}</td>
                      <td><strong>₹{r.payoutDue}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. CATALOG & PRINT */}
        {activeTab === 'catalog' && (
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ fontWeight: 800, marginBottom: 12 }}>Winkit Print Store Rates (₹)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>A4 B&W / page</label><input type="number" className="input" value={printRates.bwPage} onChange={(e) => setPrintRates({ ...printRates, bwPage: Number(e.target.value) })} /></div>
                <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>A4 Color / page</label><input type="number" className="input" value={printRates.colorPage} onChange={(e) => setPrintRates({ ...printRates, colorPage: Number(e.target.value) })} /></div>
                <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>Passport (8 pcs)</label><input type="number" className="input" value={printRates.passportSet} onChange={(e) => setPrintRates({ ...printRates, passportSet: Number(e.target.value) })} /></div>
                <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>Glossy Photo</label><input type="number" className="input" value={printRates.glossyPhoto} onChange={(e) => setPrintRates({ ...printRates, glossyPhoto: Number(e.target.value) })} /></div>
              </div>
            </div>
            <div className="card table-wrap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ fontWeight: 800 }}>Master Mart & Print Catalog</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-green" onClick={() => { setProductModalMode('mart'); setShowAddProduct(true); }}><Plus size={15} /> Add Mart Product</button>
                  <button className="btn btn-primary" onClick={() => { setProductModalMode('print'); setShowAddProduct(true); }}><Plus size={15} /> Add Print Template</button>
                </div>
              </div>
              <table>
                <thead><tr><th>Product</th><th>Sub-Tab</th><th>Weight</th><th>Price / MRP</th><th>Stock</th><th>Status</th></tr></thead>
                <tbody>
                  {catalog.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.title}</strong></td>
                      <td><span className="pill pill-blue">{p.subTab}</span></td>
                      <td>{p.weight}</td>
                      <td><strong>₹{p.price}</strong> <span style={{ textDecoration: 'line-through', color: '#9ca3af' }}>₹{p.mrp}</span></td>
                      <td>{p.stock}</td>
                      <td>
                        <button className={`pill ${p.active ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer' }} onClick={() => setCatalog((prev) => prev.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x)))}>
                          {p.active ? 'In Stock' : 'Paused'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. FEES, SURGE & TAX */}
        {activeTab === 'pricing' && (
          <div className="card" style={{ maxWidth: 720 }}>
            <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Delivery Fees, Rain Surge & GST Engine</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Base Delivery Fee (₹)</label><input type="number" className="input" value={fees.baseDelivery} onChange={(e) => setFees({ ...fees, baseDelivery: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Free Delivery Above (₹)</label><input type="number" className="input" value={fees.freeThreshold} onChange={(e) => setFees({ ...fees, freeThreshold: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Small Cart Fee (₹)</label><input type="number" className="input" value={fees.smallCartFee} onChange={(e) => setFees({ ...fees, smallCartFee: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Handling Charge (₹)</label><input type="number" className="input" value={fees.handlingFee} onChange={(e) => setFees({ ...fees, handlingFee: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Food GST (%)</label><input type="number" className="input" value={fees.foodGst} onChange={(e) => setFees({ ...fees, foodGst: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Print / Tech GST (%)</label><input type="number" className="input" value={fees.printGst} onChange={(e) => setFees({ ...fees, printGst: Number(e.target.value) })} /></div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontWeight: 700, fontSize: 13 }}><input type="checkbox" checked={fees.rainSurgeActive} onChange={(e) => setFees({ ...fees, rainSurgeActive: e.target.checked })} /> Enable Rain Surge Fee</label>
              <button className="btn btn-primary" onClick={() => logAction('Updated Fees & GST rules', 'Pricing rules saved!')}>Save Pricing Rules</button>
            </div>
          </div>
        )}

        {/* 8. COUPONS, GOLD & PUSH */}
        {activeTab === 'marketing' && (
          <div className="grid-2">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontWeight: 800 }}>Promo Codes &amp; Winkit Gold (₹{goldPrice})</h3>
                <button className="btn btn-primary" onClick={openNewCouponModal}><Plus size={14} /> Add Coupon</button>
              </div>
              {coupons.map((c) => (
                <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong>{c.code}</strong>
                      <span className="pill pill-blue" style={{ fontSize: 10 }}>{c.vertical || 'All'}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#6b7280' }}>{c.discount} • Min ₹{c.minCart}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button className={`pill ${c.active ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={() => setCoupons((prev) => prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x)))}>{c.active ? 'Active' : 'Paused'}</button>
                    <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => openEditCouponModal(c)}>Edit</button>
                    <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }} onClick={() => { setCoupons((prev) => prev.filter((x) => x.code !== c.code)); logAction(`Deleted coupon ${c.code}`, `Removed ${c.code}`); }}>✕</button>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>Winkit Gold Price (₹):</span>
                <input type="number" className="input" style={{ width: 90 }} value={goldPrice} onChange={(e) => setGoldPrice(Number(e.target.value))} />
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 800, marginBottom: 12 }}><Bell size={16} /> Send Push Notification</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                <input className="input" value={pushForm.title} onChange={(e) => setPushForm({ ...pushForm, title: e.target.value })} />
                <input className="input" value={pushForm.body} onChange={(e) => setPushForm({ ...pushForm, body: e.target.value })} />
                <select className="select" value={pushForm.target} onChange={(e) => setPushForm({ ...pushForm, target: e.target.value })}>
                  <option>All Customers</option><option>Winkit Gold Members</option><option>All Online Riders</option>
                </select>
                <button className="btn btn-primary" onClick={() => logAction(`Sent push "${pushForm.title}" to ${pushForm.target}`, `Push sent to ${pushForm.target}!`)}>Send Notification Now</button>
              </div>
            </div>
          </div>
        )}

        {/* 9. FINANCE & PAYOUTS */}
        {activeTab === 'finance' && (
          <LiveSettlementBoard
            vertical="All"
            isAdmin
            onNotify={(msg) => logAction(msg, msg)}
          />
        )}

        {/* 10. SUPPORT, REFUNDS & RBAC */}
        {activeTab === 'support' && (
          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontWeight: 800, marginBottom: 12 }}>Customer Support & Wallet Refunds</h3>
              {tickets.map((t) => (
                <div key={t.id} style={{ padding: 12, border: '1px solid #e5e7eb', borderRadius: 12, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>{t.id} • {t.customer}</strong><span className={`pill ${t.status === 'Resolved' ? 'pill-green' : 'pill-amber'}`}>{t.status}</span></div>
                  <div style={{ fontSize: 12.5, color: '#6b7280', margin: '6px 0' }}>{t.issue} ({t.orderId})</div>
                  {t.status === 'Open' && (
                    <button className="btn btn-green" onClick={() => {
                      setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: 'Resolved' } : x)));
                      logAction(`Refunded ₹${t.amount} to ${t.customer} Winkit Money`, `Credited ₹${t.amount} to Winkit Money!`);
                    }}>Credit ₹{t.amount} to Winkit Money</button>
                  )}
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontWeight: 800, marginBottom: 12 }}>RBAC Roles & Live Audit Log</h3>
              {roles.map((r) => (
                <div key={r.role} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: 12.5 }}>
                  <div><strong>{r.role}</strong><div style={{ color: '#6b7280', fontSize: 11 }}>{r.perms}</div></div>
                  <span className="pill pill-blue">{r.users} users</span>
                </div>
              ))}
              <h4 style={{ fontWeight: 800, marginTop: 14, marginBottom: 8 }}>Recent Admin Audit Trail</h4>
              <div style={{ maxHeight: 160, overflowY: 'auto', fontSize: 12 }}>
                {auditLogs.map((l, i) => (
                  <div key={i} style={{ padding: '5px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <strong>[{l.time}]</strong> {l.action}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {inspectOrder && (
        <div className="modal-bg">
          <div className="card" style={{ width: 460, maxWidth: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ fontWeight: 800 }}>Order {inspectOrder.id} ({inspectOrder.vertical})</h3>
              <button className="btn" onClick={() => setInspectOrder(null)}><X size={15} /></button>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6 }}>
              <strong>Store:</strong> {inspectOrder.store}<br />
              <strong>Customer:</strong> {inspectOrder.customer} ({inspectOrder.drop})<br />
              <strong>Items:</strong> {inspectOrder.items}<br />
              <strong>Total:</strong> ₹{inspectOrder.total} • <strong>PIN:</strong> <code>{inspectOrder.pin}</code>
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
              <select className="select" value={inspectOrder.status} onChange={async (e) => {
                const st = e.target.value;
                setOrders((prev) => prev.map((x) => (x.id === inspectOrder.id ? { ...x, status: st } : x)));
                setInspectOrder({ ...inspectOrder, status: st });
                await fetch(`${API_BASE}/api/v1/orders/${inspectOrder.id}`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ status: st }),
                }).catch(() => {});
                logAction(`Order ${inspectOrder.id} → ${st}`, `Order ${inspectOrder.id} marked ${st}`);
              }}>
                {['Placed', 'Preparing', 'Ready', 'PickedUp', 'Delivered'].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn-primary" onClick={async () => {
                setOrders((prev) => prev.map((x) => (x.id === inspectOrder.id ? { ...x, rider: 'Vikram Singh', status: 'PickedUp' } : x)));
                setInspectOrder({ ...inspectOrder, rider: 'Vikram Singh', status: 'PickedUp' });
                await fetch(`${API_BASE}/api/v1/orders/${inspectOrder.id}`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ riderName: 'Vikram Singh', status: 'PickedUp' }),
                }).catch(() => {});
                logAction(`Assigned Vikram Singh to ${inspectOrder.id}`, 'Rider assigned!');
              }}><CheckCircle2 size={14} /> Assign Vikram</button>
            </div>
          </div>
        </div>
      )}

      {showCouponModal && (
        <div className="modal-bg" onClick={() => setShowCouponModal(false)}>
          <form
            className="card"
            style={{ width: 440, maxWidth: '95vw' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const cleanCode = couponForm.code.trim().toUpperCase().replace(/\s+/g, '');
              if (!cleanCode) return;
              const discountText =
                couponForm.type === 'percent'
                  ? `${couponForm.amount}% OFF up to ₹${couponForm.maxDiscount}`
                  : `Flat ₹${couponForm.amount} OFF`;
              const entry = {
                code: cleanCode,
                discount: discountText,
                vertical: couponForm.vertical,
                minCart: Number(couponForm.minCart || 0),
                active: couponForm.active,
              };
              if (editingCouponCode) {
                setCoupons((prev) => prev.map((x) => (x.code === editingCouponCode ? entry : x)));
                logAction(`Updated coupon ${cleanCode}`, `Saved ${cleanCode}!`);
              } else {
                setCoupons((prev) => [entry, ...prev.filter((x) => x.code !== cleanCode)]);
                logAction(`Created coupon ${cleanCode}`, `Added ${cleanCode}!`);
              }
              setShowCouponModal(false);
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 900 }}>{editingCouponCode ? `Edit Coupon (${editingCouponCode})` : 'Create Custom Coupon'}</h3>
              <button type="button" className="btn" onClick={() => setShowCouponModal(false)}><X size={15} /></button>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Coupon Code *</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. DIWALI100, NEWUSER50"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Discount Type</label>
                  <select className="select" value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}>
                    <option value="flat">Flat ₹ OFF</option>
                    <option value="percent">% Percentage OFF</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>{couponForm.type === 'percent' ? 'Discount (%)' : 'Discount (₹)'}</label>
                  <input type="number" className="input" min={1} value={couponForm.amount} onChange={(e) => setCouponForm({ ...couponForm, amount: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {couponForm.type === 'percent' && (
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Max Cap (₹)</label>
                    <input type="number" className="input" min={1} value={couponForm.maxDiscount} onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: Number(e.target.value) })} />
                  </div>
                )}
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Min Cart Value (₹)</label>
                  <input type="number" className="input" min={0} value={couponForm.minCart} onChange={(e) => setCouponForm({ ...couponForm, minCart: Number(e.target.value) })} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Vertical</label>
                  <select className="select" value={couponForm.vertical} onChange={(e) => setCouponForm({ ...couponForm, vertical: e.target.value })}>
                    <option value="All">All Verticals</option>
                    <option value="Mart">Winkit Mart</option>
                    <option value="Food">Winkit Food</option>
                    <option value="Print">Winkit Print</option>
                  </select>
                </div>
              </div>
              <label style={{ fontSize: 12.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={couponForm.active} onChange={(e) => setCouponForm({ ...couponForm, active: e.target.checked })} />
                Coupon is Active immediately
              </label>
              <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
                {editingCouponCode ? 'Save Coupon Changes' : 'Create Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}

      {inspectStore && (
        <div className="modal-bg" onClick={() => setInspectStore(null)}>
          <div className="card" style={{ width: 580, maxWidth: '95vw', maxHeight: '84vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderBottom: '1px solid #e5e7eb', paddingBottom: 10 }}>
              <div>
                <h3 style={{ fontWeight: 900, fontSize: 17 }}>{inspectStore.name} — Live Menu &amp; Catalog</h3>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                  {inspectStore.type} • {inspectStore.category} • {inspectStore.rating}★ • Comm: {inspectStore.commission}%
                </div>
              </div>
              <button className="btn" onClick={() => setInspectStore(null)}><X size={15} /></button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {loadingMenu ? (
                <div style={{ padding: 28, textAlign: 'center', color: '#6b7280', fontWeight: 700 }}>Loading live items from MongoDB...</div>
              ) : inspectStoreMenu.length === 0 ? (
                <div style={{ padding: 28, textAlign: 'center', color: '#6b7280' }}>No catalog items found for this partner yet.</div>
              ) : (
                inspectStoreMenu.map((m, i) => (
                  <div key={m.itemId || i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 4px', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      {m.imageUrl ? (
                        <img src={m.imageUrl} alt={m.name} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                      ) : (
                        <div style={{ width: 42, height: 42, borderRadius: 10, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🍽️</div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {m.veg !== false ? '🟢' : '🔺'} {m.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#6b7280' }}>
                          {m.category || inspectStore.type} • Stock: {m.stock ?? 100} {m.inStock === false ? '• Out of Stock' : ''}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <strong style={{ fontSize: 14 }}>₹{m.price}</strong>
                      {m.mrp > m.price && (
                        <div style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>₹{m.mrp}</div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showAddStore && (
        <div className="modal-bg">
          <form className="card" style={{ width: 420, maxWidth: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            if (!newStore.name.trim()) return;
            setStores([{ id: `st_${Date.now()}`, ...newStore, owner: 'new@winkit.app', rating: 4.5, eta: '20 mins', open: true, approved: true, kyc: 'Verified', menu: [{ name: 'Signature Special', price: 199, veg: true }] }, ...stores]);
            setShowAddStore(false);
            logAction(`Added partner ${newStore.name}`, `${newStore.name} added!`);
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><h3 style={{ fontWeight: 800 }}>Add Partner Store</h3><button type="button" className="btn" onClick={() => setShowAddStore(false)}><X size={15} /></button></div>
            <div style={{ display: 'grid', gap: 10 }}>
              <input className="input" placeholder="Store / Restaurant Name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required />
              <select className="select" value={newStore.type} onChange={(e) => setNewStore({ ...newStore, type: e.target.value })}><option>Restaurant</option><option>Mart Seller</option><option>Print Hub</option></select>
              <input className="input" placeholder="Cuisine / Category" value={newStore.category} onChange={(e) => setNewStore({ ...newStore, category: e.target.value })} />
              <button className="btn btn-primary">Save Partner</button>
            </div>
          </form>
        </div>
      )}

      {showCalendar2027 && (() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
        const firstDay = new Date(calYear, calMonth, 1).getDay();
        const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) => (i < firstDay ? null : i - firstDay + 1));
        return (
          <div className="modal-bg">
            <div className="card" style={{ width: 680, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ fontWeight: 900 }}>{calYear} Festivals & Custom Theme Calendar</h3>
                  <p style={{ fontSize: 12, color: '#6b7280' }}>Select any year & click any date to apply or create a festive theme</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select className="select" style={{ width: 105, fontWeight: 800 }} value={calYear} onChange={(e) => setCalYear(Number(e.target.value))}>
                    {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                  <button className="btn" onClick={() => setShowCalendar2027(false)}><X size={15} /></button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {months.map((m, idx) => (
                  <button key={m} className={`btn ${calMonth === idx ? 'btn-primary' : ''}`} style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setCalMonth(idx)}>{m}</button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, textAlign: 'center', fontSize: 11, fontWeight: 800, color: '#6b7280', marginBottom: 6 }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
                {cells.map((day, idx) => {
                  if (!day) return <div key={idx} />;
                  const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const mmdd = `-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const fest = festivals.find((f) => f.date === iso) || (calYear !== 2027 ? festivals.find((f) => f.date.endsWith(mmdd)) : null);
                  return (
                    <button
                      key={iso}
                      onClick={() => {
                        if (fest) {
                          handleSelectFestival(fest.id, fest);
                          setShowCalendar2027(false);
                          logAction(`Selected ${fest.name} (${iso})`, `Loaded ${fest.name}!`);
                        } else {
                          setNewFest({ ...newFest, date: iso, name: '' });
                          setShowCalendar2027(false);
                          setShowCustomFest(true);
                        }
                      }}
                      style={{
                        minHeight: 56, padding: 6, borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                        border: fest ? `2px solid ${fest.gradStart}` : '1px solid #e5e7eb',
                        background: fest ? fest.surface : '#fff',
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: 12 }}>{day}</div>
                      {fest ? (
                        <div style={{ fontSize: 10, fontWeight: 800, color: fest.cta, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {fest.emoji} {fest.name}
                        </div>
                      ) : (
                        <div style={{ fontSize: 9.5, color: '#9ca3af', marginTop: 4 }}>+ Add</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {showCustomFest && (
        <div className="modal-bg">
          <form className="card" style={{ width: 420, maxWidth: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            const id = `custom_${Date.now()}`;
            const createdFest = { id, ...newFest, type: 'Festival', surface: '#FFFBEB', bannerText: `${newFest.name} Specials in 8 mins!`, riderText: `${newFest.name} Surge +₹25/order`, mediaType: 'image', mediaUrl: festivals[0].mediaUrl, placement: 'mid_campaign', pattern: 'sparkle_dots' };
            setFestivals([createdFest, ...festivals]);
            handleSelectFestival(id, createdFest);
            setShowCustomFest(false);
            logAction(`Created custom festival ${newFest.name}`, `Created ${newFest.name}!`);
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><h3 style={{ fontWeight: 800 }}>Create Custom Theme</h3><button type="button" className="btn" onClick={() => setShowCustomFest(false)}><X size={15} /></button></div>
            <div style={{ display: 'grid', gap: 10 }}>
              <input className="input" placeholder="Festival / Theme Name" value={newFest.name} onChange={(e) => setNewFest({ ...newFest, name: e.target.value })} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input" placeholder="Emoji (e.g. 🎉)" value={newFest.emoji} onChange={(e) => setNewFest({ ...newFest, emoji: e.target.value })} />
                <input className="input" type="date" value={newFest.date} onChange={(e) => setNewFest({ ...newFest, date: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <input type="color" className="input" style={{ height: 38 }} value={newFest.gradStart} onChange={(e) => setNewFest({ ...newFest, gradStart: e.target.value })} />
                <input type="color" className="input" style={{ height: 38 }} value={newFest.gradEnd} onChange={(e) => setNewFest({ ...newFest, gradEnd: e.target.value })} />
                <input type="color" className="input" style={{ height: 38 }} value={newFest.cta} onChange={(e) => setNewFest({ ...newFest, cta: e.target.value })} />
              </div>
              <button className="btn btn-primary">Add to Festivals List</button>
            </div>
          </form>
        </div>
      )}

      {showAddProduct && (
        <ProductUploadModal
          mode={productModalMode}
          onClose={() => setShowAddProduct(false)}
          onSave={(saved) => {
            setCatalog([saved, ...catalog]);
            setShowAddProduct(false);
            logAction(`Added ${productModalMode} item ${saved.title}`, `${saved.title} added to Catalog!`);
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
