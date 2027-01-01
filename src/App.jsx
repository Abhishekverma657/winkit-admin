import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Palette, ShoppingBag, Store, Bike, Package,
  Sliders, Ticket, Wallet, ShieldCheck, Menu, X, Plus, Search,
  Rocket, UploadCloud, Smartphone, CheckCircle2, Bell, TrendingUp, CalendarDays, LogOut,
  Users, ClipboardCheck, Check, XCircle
} from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import LandingPage from './components/LandingPage';
import CustomerStorefront from './components/CustomerStorefront';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import UserAccountDeletePage from './components/UserAccountDeletePage';
import AddressSharePage from './components/AddressSharePage';
import FoodPartnerDashboard from './components/FoodPartnerDashboard';
import BlinkitSellerDashboard from './components/BlinkitSellerDashboard';
import PrintPartnerDashboard from './components/PrintPartnerDashboard';
import LiveAnalyticsBoard, { LiveSettlementBoard } from './components/AnalyticsCharts';
import ProductUploadModal from './components/ProductUploadModal';
import { ModernToast, SidebarBrand, Spinner, TableToolbar, useSidebarCollapse } from './components/UiFeedback';
import {
  API_BASE,
  subscribeOrderEvents,
  subscribeListingEvents,
  showOrderWebNotification,
  playOrderAlertBeep,
  unlockAlertsAndNotifications,
} from './utils/realtimeOrders';
import {
  FESTIVALS_2027, buildBentoForFestival, DEFAULT_VERTICAL_BENTOS, REVENUE_CHART, INITIAL_ORDERS, INITIAL_STORES,
  INITIAL_RIDERS, INITIAL_CATALOG, INITIAL_COUPONS, INITIAL_TICKETS
} from './data/mockData';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'themes', label: 'Theme Studio', icon: Palette },
  { id: 'orders', label: 'Orders & Dispatch', icon: ShoppingBag },
  { id: 'partners', label: 'Partners & Stores', icon: Store },
  { id: 'approvals', label: 'Listing Approvals', icon: ClipboardCheck },
  { id: 'riders', label: 'Delivery Fleet', icon: Bike },
  { id: 'catalog', label: 'Live Catalog & Print', icon: Package },
  { id: 'pricing', label: 'Fees & Tax', icon: Sliders },
  { id: 'marketing', label: 'Coupons & Push', icon: Ticket },
  { id: 'finance', label: 'Finance & Payouts', icon: Wallet },
  { id: 'support', label: 'Support & Access', icon: ShieldCheck },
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
    if (p === '/address') return 'address_view';
    if (p === '/share-address') return 'address_share';
    return null;
  };
  const getViewFromHash = () => {
    const legal = getPublicLegalPath();
    if (legal) return legal;
    if (isAdminPath()) return 'admin_login';
    const h = window.location.hash.replace('#', '');
    if (h === 'login' || h === 'register') return 'login';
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
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();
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

  const [studioSectionTab, setStudioSectionTab] = useState('mart'); // 'mart' | 'food' | 'print'
  const [previewSurface, setPreviewSurface] = useState('flutter'); // 'flutter' | 'website'
  const [showFullWebPreview, setShowFullWebPreview] = useState(false);
  const flutterIframeRef = React.useRef(null);
  const [tabThemes, setTabThemes] = useState(() => ({
    mart: { name: 'Holi Color Carnival', gradStart: '#9A3412', gradEnd: '#C2410C', cta: '#15803D', surface: '#FFFBEB', bannerText: '24/7 Ultra-Fast Delivery • Holi Carnival Live' },
    food: { name: 'Hot Food Carnival', gradStart: '#991B1B', gradEnd: '#E23744', cta: '#E23744', surface: '#FFF5F5', bannerText: 'GOLD ₹1 • Free Delivery & Extra 50% OFF' },
    print: { name: 'Winkit Print Green', gradStart: '#14532D', gradEnd: '#15803D', cta: '#0C831F', surface: '#F0FDF4', bannerText: 'Safe & Secure Printing • Starting at ₹3/page' },
    browse: { name: 'All Aisles', gradStart: '#1E3A8A', gradEnd: '#0284C7', cta: '#0284C7', surface: '#F0F9FF', bannerText: 'Explore All Categories in 8 mins' },
  }));
  const currentTabTheme = tabThemes[studioSectionTab] || tabThemes.mart;

  const updateCurrentTabTheme = (patch) => {
    setTabThemes((prev) => ({
      ...prev,
      [studioSectionTab]: { ...(prev[studioSectionTab] || prev.mart), ...patch },
    }));
  };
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

  const pushDraftToFlutterPreview = () => {
    const win = flutterIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: 'WINKIT_DRAFT_SDUI',
        tab: studioSectionTab,
        sdui: {
          themes: {
            mart: { key: 'mart', ...tabThemes.mart },
            food: { key: 'food', ...tabThemes.food },
            print: { key: 'print', ...tabThemes.print },
          },
          banners: {
            festive_home: verticalBentos.mart,
            festive_food: verticalBentos.food,
            festive_print: verticalBentos.print,
          },
        },
      },
      '*'
    );
  };

  useEffect(() => {
    if (previewSurface === 'flutter' && studioApp === 'customer') {
      pushDraftToFlutterPreview();
    }
  }, [tabThemes, verticalBentos, studioSectionTab, previewSurface, studioApp]);

  const handleSelectFestival = (festId, customFestObj = null) => {
    setSelectedFestId(festId);
    const targetFest = customFestObj || festivals.find((f) => f.id === festId);
    if (targetFest) {
      setTabThemes((prev) => ({
        ...prev,
        [studioSectionTab]: {
          ...(prev[studioSectionTab] || prev.mart),
          name: targetFest.name,
          gradStart: targetFest.gradStart,
          gradEnd: targetFest.gradEnd,
          cta: targetFest.cta,
          surface: targetFest.surface || '#FFFBEB',
          bannerText: targetFest.bannerText || `${targetFest.emoji} ${targetFest.name}`,
        },
      }));
      setVerticalBentos((prev) => ({
        ...prev,
        [studioSectionTab]: buildBentoForFestival(targetFest, prev[studioSectionTab] || prev.mart),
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
      mart: { key: 'mart', ...tabThemes.mart },
      food: { key: 'food', ...tabThemes.food },
      print: { key: 'print', ...tabThemes.print },
      categories: { key: 'categories', ...tabThemes.browse },
      reorder: { key: 'reorder', ...tabThemes.mart },
      delivery_home: {
        key: 'delivery_home',
        name: activeFest.name,
        gradStart: activeFest.gradStart,
        gradEnd: activeFest.gradEnd,
        cta: activeFest.cta,
        surface: '#F4F6FB',
        bannerText: activeFest.riderText || activeFest.bannerText,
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
  const [partnersList, setPartnersList] = useState([]);
  const [partnerVerticalFilter, setPartnerVerticalFilter] = useState('All');
  const [partnerSearch, setPartnerSearch] = useState('');
  const [listingsQueue, setListingsQueue] = useState([]);
  const [listingStatusFilter, setListingStatusFilter] = useState('pending');
  const [listingVerticalFilter, setListingVerticalFilter] = useState('all');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyListingId, setBusyListingId] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [riderSearch, setRiderSearch] = useState('');
  const [riderStatusFilter, setRiderStatusFilter] = useState('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCatFilter, setCatalogCatFilter] = useState('all');
  const [catalogStockFilter, setCatalogStockFilter] = useState('all');
  const [activeStudioWidget, setActiveStudioWidget] = useState('colors');

  const refreshAdminPartnersAndListings = () => {
    Promise.all([
      fetch(`${API_BASE}/api/v1/admin/partners`).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/admin/listings?status=all`).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/catalog`).then((r) => r.json()).catch(() => null),
    ]).then(([pRes, lRes, cRes]) => {
      if (pRes?.ok && Array.isArray(pRes.partners)) setPartnersList(pRes.partners);
      if (lRes?.ok && Array.isArray(lRes.items)) setListingsQueue(lRes.items);
      if (cRes?.ok && Array.isArray(cRes.items)) {
        setCatalog(cRes.items.map((c) => ({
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
    });
  };
  const [newStore, setNewStore] = useState({ name: '', type: 'Restaurant', category: '', ownerName: '', email: '', password: '', commission: 20 });

  // Module 5: Riders
  const [riders, setRiders] = useState(INITIAL_RIDERS);
  const [showAddRider, setShowAddRider] = useState(false);
  const [newRider, setNewRider] = useState({ name: '', phone: '', city: 'Jaipur', vehicle: 'EV Scooter', kyc: 'Verified' });
  const [appFeedback, setAppFeedback] = useState([]);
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
      fetch(`${API_BASE}/api/v1/sdui`).then((r) => r.json()),
      fetch(`${API_BASE}/api/v1/admin/partners`).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/admin/listings?status=all`).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/admin/riders`).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/admin/app-feedback`).then((r) => r.json()).catch(() => null),
    ])
      .then(([ordRes, stRes, catRes, sduiRes, partnerRes, listingRes, ridersRes, feedbackRes]) => {
        if (partnerRes?.ok && Array.isArray(partnerRes.partners)) setPartnersList(partnerRes.partners);
        if (listingRes?.ok && Array.isArray(listingRes.items)) setListingsQueue(listingRes.items);
        if (ridersRes?.ok && Array.isArray(ridersRes.riders) && ridersRes.riders.length > 0) setRiders(ridersRes.riders);
        if (feedbackRes?.ok && Array.isArray(feedbackRes.feedback)) setAppFeedback(feedbackRes.feedback);
        if (sduiRes?.ok && sduiRes.sdui) {
          const t = sduiRes.sdui.themes || {};
          const b = sduiRes.sdui.banners || {};
          if (sduiRes.sdui.pricing_rules) setFees((prev) => ({ ...prev, ...sduiRes.sdui.pricing_rules }));
          if (sduiRes.sdui.marketing_config) {
            if (Array.isArray(sduiRes.sdui.marketing_config.coupons)) setCoupons(sduiRes.sdui.marketing_config.coupons);
            if (sduiRes.sdui.marketing_config.goldPrice != null) setGoldPrice(Number(sduiRes.sdui.marketing_config.goldPrice));
          }
          if (sduiRes.sdui.rider_incentives) {
            if (sduiRes.sdui.rider_incentives.surgePay != null) setSurgePay(Number(sduiRes.sdui.rider_incentives.surgePay));
            if (sduiRes.sdui.rider_incentives.dailyBonus != null) setDailyBonus(Number(sduiRes.sdui.rider_incentives.dailyBonus));
          }
          setTabThemes((prev) => ({
            mart: t.mart ? { ...prev.mart, ...t.mart } : prev.mart,
            food: t.food ? { ...prev.food, ...t.food } : prev.food,
            print: t.print ? { ...prev.print, ...t.print } : prev.print,
            browse: t.categories ? { ...prev.browse, ...t.categories } : prev.browse,
          }));
          setVerticalBentos((prev) => ({
            mart: b.festive_home ? { ...prev.mart, ...b.festive_home } : prev.mart,
            food: b.festive_food ? { ...prev.food, ...b.festive_food } : prev.food,
            print: b.festive_print ? { ...prev.print, ...b.festive_print } : prev.print,
            browse: b.festive_browse ? { ...prev.browse, ...b.festive_browse } : prev.browse,
          }));
        }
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

    const unsubOrders = subscribeOrderEvents({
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
    const unsubListings = subscribeListingEvents({
      onListingPending: ({ item }) => {
        if (!item) return;
        setListingsQueue((prev) => [item, ...prev.filter((x) => x.itemId !== item.itemId)]);
        logAction(`New listing pending: ${item.name}`, `🆕 ${item.name} submitted for approval!`);
      },
      onListingUpdated: ({ item }) => {
        if (!item) return;
        setListingsQueue((prev) => prev.map((x) => (x.itemId === item.itemId ? item : x)));
      },
      onListingDeleted: ({ itemId }) => {
        if (!itemId) return;
        setListingsQueue((prev) => prev.filter((x) => x.itemId !== itemId));
        setCatalog((prev) => prev.filter((x) => x.id !== itemId));
      },
    });
    return () => {
      unsubOrders();
      unsubListings();
    };
  }, []);

  // Module 7: Fees & Tax
  const [fees, setFees] = useState({ baseDelivery: 25, freeThreshold: 199, smallCartFee: 15, handlingFee: 4, rainSurgeActive: true, foodGst: 5, printGst: 18, merchantUpiId: 'ABCONEINTERNATIONALPRIVATELIMITED.eazypay@icici', merchantUpiName: 'ABCONE INTERNATIONAL PRIVATE LIMITED' });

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

  const publicAddrRoute = getPublicLegalPath();
  if (publicAddrRoute === 'address_view' || publicAddrRoute === 'address_share') {
    return (
      <AddressSharePage
        mode={publicAddrRoute === 'address_share' ? 'share_request' : 'view'}
        onBackToHome={() => navigateAuth('storefront')}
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
    if (authView === 'login' || authView === 'register' || isPartnerPath()) {
      return (
        <LoginScreen
          initialRole={loginRoleHint}
          onLogin={handleLogin}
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
    <div className={`layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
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
      <aside className={`sidebar ${mobileMenu ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <SidebarBrand collapsed={sidebarCollapsed} onToggle={toggleSidebar} badge="ADMIN" badgeBg="rgba(226,55,68,0.2)" badgeColor="#fda4af" />

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const pendingCount = item.id === 'approvals' ? listingsQueue.filter((l) => l.approvalStatus === 'pending').length : 0;
          return (
            <button
              key={item.id}
              title={item.label}
              className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenu(false);
                if (item.id === 'partners' || item.id === 'approvals') {
                  refreshAdminPartnersAndListings();
                }
              }}
            >
              <Icon size={17} style={{ flexShrink: 0 }} />
              <span className="sidebar-hide-collapsed" style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
              {pendingCount > 0 && (
                <span className="sidebar-hide-collapsed" style={{ background: '#f59e0b', color: '#111827', fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 999 }}>
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}

        <div className="sidebar-hide-collapsed" style={{ marginTop: 'auto', padding: 12, background: '#1e293b', borderRadius: 12, border: '1px solid #334155', fontSize: 11.5, color: '#e2e8f0' }}>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>{NAV_ITEMS.find((n) => n.id === activeTab)?.label}</h1>
            <p style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>Mart, Food, Print, and Delivery Fleet operations</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" onClick={async () => { const p = await unlockAlertsAndNotifications(); logAction('Enabled sound & browser notifications', p === 'granted' ? 'Sound & desktop alerts enabled' : `Alert sound unlocked (${p})`); }}>
              Sound &amp; Alerts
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
            {/* Clean Top Bar */}
            <div className="card" style={{ marginBottom: 16, padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: 3, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <button
                      type="button"
                      onClick={() => setStudioApp('customer')}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', fontSize: 12.5, fontWeight: 600,
                        borderRadius: 8, border: 'none', cursor: 'pointer',
                        background: studioApp === 'customer' ? '#0f172a' : 'transparent',
                        color: studioApp === 'customer' ? '#fff' : '#475569',
                      }}
                    >
                      <Smartphone size={14} /> Customer App
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudioApp('delivery')}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', fontSize: 12.5, fontWeight: 600,
                        borderRadius: 8, border: 'none', cursor: 'pointer',
                        background: studioApp === 'delivery' ? '#0f172a' : 'transparent',
                        color: studioApp === 'delivery' ? '#fff' : '#475569',
                      }}
                    >
                      <Bike size={14} /> Rider App
                    </button>
                  </div>

                  {studioApp === 'customer' && (
                    <div style={{ display: 'inline-flex', gap: 4, background: '#f1f5f9', padding: 3, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                      {[
                        { id: 'mart', label: 'Mart' },
                        { id: 'food', label: 'Food' },
                        { id: 'print', label: 'Print' },
                      ].map((t) => {
                        const active = studioSectionTab === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setStudioSectionTab(t.id)}
                            style={{
                              padding: '6px 14px',
                              fontSize: 12.5,
                              fontWeight: 600,
                              borderRadius: 8,
                              border: 'none',
                              cursor: 'pointer',
                              background: active ? '#ffffff' : 'transparent',
                              color: active ? '#0f172a' : '#64748b',
                              boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                            }}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, padding: '6px 10px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', color: '#475569', cursor: 'pointer' }}>
                    <input type="checkbox" checked={syncBoth} onChange={(e) => setSyncBoth(e.target.checked)} />
                    Sync Both
                  </label>
                  <button type="button" className="btn" style={{ fontSize: 12.5 }} onClick={() => setShowCalendar2027(true)}>
                    <CalendarDays size={14} /> Schedule Calendar
                  </button>
                  <button
                    type="button"
                    className="btn btn-green"
                    style={{ fontSize: 12.5 }}
                    onClick={() => publishLiveThemeAndBanners(`Published ${studioSectionTab.toUpperCase()} storefront live`)}
                  >
                    <Rocket size={14} /> Publish Live
                  </button>
                </div>
              </div>
            </div>

            {/* 3-Column Blinkit-Style Widget & Page Builder */}
            <div
              className="studio-3col"
              style={{
                gridTemplateColumns:
                  previewSurface === 'website' && studioApp === 'customer'
                    ? '216px 1fr 480px'
                    : '216px 1fr 330px',
                alignItems: 'start',
              }}
            >
              {/* Column 1: Page Widgets List */}
              <div className="card" style={{ padding: 12 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', padding: '4px 8px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: 8 }}>
                  Page Widgets
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {[
                    { id: 'colors', step: '1', label: 'Header & Colors', sub: currentTabTheme.name || 'Theme', icon: Palette },
                    { id: 'banner', step: '2', label: 'Top Banner & GIF', sub: festiveBento.mediaType === 'video' ? 'MP4 Video' : 'GIF / Image', icon: UploadCloud },
                    { id: 'bento', step: '3', label: '5 Bento Cards', sub: 'Hero, Cards & Tabs', icon: Package },
                    { id: 'festivals', step: '4', label: 'Festival Presets', sub: `${festivals.length} presets`, icon: CalendarDays },
                  ].map((w) => {
                    const Icon = w.icon;
                    const active = activeStudioWidget === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setActiveStudioWidget(w.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 10px',
                          borderRadius: 10,
                          textAlign: 'left',
                          cursor: 'pointer',
                          border: active ? '1px solid #0f172a' : '1px solid transparent',
                          background: active ? '#f8fafc' : 'transparent',
                        }}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 8,
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                            background: active ? '#0f172a' : '#f1f5f9',
                            color: active ? '#fff' : '#475569',
                          }}
                        >
                          <Icon size={14} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, color: '#0f172a' }}>
                            {w.step}. {w.label}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {w.sub}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column 2: Active Widget Editor */}
              <div className="card" style={{ padding: 20 }}>
                {activeStudioWidget === 'colors' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <div>
                        <h3 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>
                          {studioApp === 'delivery' ? `${activeFest.name} (Rider App)` : `${studioSectionTab.toUpperCase()} Header & Colors`}
                        </h3>
                        <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                          Pick a quick color swatch or fine-tune header, button, and background colors.
                        </p>
                      </div>
                      <span className="pill pill-blue">{currentTabTheme.name}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 14px', borderRadius: 12, background: `linear-gradient(135deg, ${studioApp === 'delivery' ? activeFest.gradStart : currentTabTheme.gradStart}, ${studioApp === 'delivery' ? activeFest.gradEnd : currentTabTheme.gradEnd})`, marginBottom: 16 }}>
                      <span style={{ color: '#fff', fontSize: 12.5, fontWeight: 600 }}>
                        Live {studioSectionTab.toUpperCase()} Header Preview
                      </span>
                      <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                        {[
                          { gs: '#DB2777', ge: '#06B6D4', cta: '#BE185D', sf: '#FDF2F8' },
                          { gs: '#7C2D12', ge: '#D97706', cta: '#B45309', sf: '#FFFBEB' },
                          { gs: '#991B1B', ge: '#E23744', cta: '#E23744', sf: '#FFF5F5' },
                          { gs: '#14532D', ge: '#15803D', cta: '#0C831F', sf: '#F0FDF4' },
                          { gs: '#0F172A', ge: '#0284C7', cta: '#0369A1', sf: '#F0F9FF' },
                          { gs: '#4F46E5', ge: '#EC4899', cta: '#4338CA', sf: '#F5F3FF' },
                        ].map((p, i) => (
                          <button
                            key={i}
                            type="button"
                            title="Apply color palette"
                            onClick={() =>
                              studioApp === 'delivery'
                                ? updateActiveFest({ gradStart: p.gs, gradEnd: p.ge, cta: p.cta, surface: p.sf })
                                : updateCurrentTabTheme({ gradStart: p.gs, gradEnd: p.ge, cta: p.cta, surface: p.sf })
                            }
                            style={{
                              width: 22, height: 22, borderRadius: 999,
                              border: (studioApp === 'delivery' ? activeFest.gradStart : currentTabTheme.gradStart) === p.gs ? '2.5px solid #fff' : '1.5px solid rgba(255,255,255,0.65)',
                              background: `linear-gradient(135deg, ${p.gs}, ${p.ge})`,
                              cursor: 'pointer',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Header Start Color', field: 'gradStart', val: studioApp === 'delivery' ? activeFest.gradStart : currentTabTheme.gradStart },
                        { label: 'Header End Color', field: 'gradEnd', val: studioApp === 'delivery' ? activeFest.gradEnd : currentTabTheme.gradEnd },
                        { label: 'Button Color', field: 'cta', val: studioApp === 'delivery' ? activeFest.cta : currentTabTheme.cta },
                        { label: 'Background Tint', field: 'surface', val: studioApp === 'delivery' ? activeFest.surface : currentTabTheme.surface },
                      ].map((c) => (
                        <div key={c.field}>
                          <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 5 }}>{c.label}</label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 8px', border: '1px solid #e2e8f0', borderRadius: 10, background: '#fff' }}>
                            <input
                              type="color"
                              value={c.val}
                              onChange={(e) =>
                                studioApp === 'delivery'
                                  ? updateActiveFest({ [c.field]: e.target.value })
                                  : updateCurrentTabTheme({ [c.field]: e.target.value })
                              }
                              style={{ width: 28, height: 28, border: 'none', borderRadius: 7, padding: 0, cursor: 'pointer', background: 'transparent' }}
                            />
                            <input
                              type="text"
                              value={(c.val || '').toUpperCase()}
                              onChange={(e) =>
                                studioApp === 'delivery'
                                  ? updateActiveFest({ [c.field]: e.target.value })
                                  : updateCurrentTabTheme({ [c.field]: e.target.value })
                              }
                              style={{ border: 'none', outline: 'none', fontSize: 12.5, fontWeight: 600, fontFamily: 'monospace', width: '100%', color: '#0f172a' }}
                            />
                          </div>
                        </div>
                      ))}
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 5 }}>
                          {studioApp === 'delivery' ? 'Rider Surge Text' : 'Top Offer Strip Text'}
                        </label>
                        <input
                          className="input"
                          value={studioApp === 'delivery' ? activeFest.riderText : currentTabTheme.bannerText}
                          onChange={(e) =>
                            studioApp === 'delivery'
                              ? updateActiveFest({ riderText: e.target.value })
                              : updateCurrentTabTheme({ bannerText: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeStudioWidget === 'banner' && (
                  <div>
                    <div style={{ marginBottom: 14 }}>
                      <h3 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>
                        Top Banner &amp; Animated Media ({studioSectionTab.toUpperCase()})
                      </h3>
                      <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                        Choose a festive animated GIF preset or upload your own banner image / MP4 video.
                      </p>
                    </div>

                    <div style={{ marginBottom: 14, padding: 12, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', marginBottom: 8 }}>
                        Animated GIF Presets
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {[
                          { label: 'Holi', file: 'holi.gif' },
                          { label: 'Diwali', file: 'diwali.gif' },
                          { label: 'New Year', file: 'newyear.gif' },
                          { label: 'Winter', file: 'winter.gif' },
                          { label: 'Food Fest', file: 'food_festive.gif' },
                          { label: 'Print Fest', file: 'print_festive.gif' },
                        ].map((g) => {
                          const url = `${API_BASE}/gifs/${g.file}`;
                          const active = festiveBento.mediaUrl === url;
                          return (
                            <button
                              key={g.file}
                              type="button"
                              onClick={() => setFestiveBento((b) => ({ ...b, mediaType: 'gif', mediaUrl: url }))}
                              className="btn"
                              style={{
                                padding: '5px 12px',
                                fontSize: 12,
                                fontWeight: 600,
                                background: active ? '#0f172a' : '#fff',
                                color: active ? '#fff' : '#334155',
                                borderColor: active ? '#0f172a' : '#cbd5e1',
                              }}
                            >
                              {g.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, border: '1.5px dashed #94a3b8', borderRadius: 10, background: '#f8fafc', cursor: 'pointer', marginBottom: 14, fontSize: 12.5, fontWeight: 600, color: '#0f172a' }}>
                      <UploadCloud size={16} /> Upload Banner Image / GIF / MP4
                      <input
                        type="file"
                        accept="image/*,video/mp4,.gif"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const mediaType = file.type.startsWith('video/') ? 'video' : file.name.endsWith('.gif') ? 'gif' : 'image';
                          uploadBentoImage(file, (url) => setFestiveBento((b) => ({ ...b, mediaUrl: url, mediaType })));
                        }}
                      />
                    </label>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 600 }}>Placement Slot</label>
                        <select className="select" value={festiveBento.placement || 'top_hero'} onChange={(e) => setFestiveBento((b) => ({ ...b, placement: e.target.value }))}>
                          <option value="top_hero">Top Hero</option>
                          <option value="mid_campaign">Mid Campaign</option>
                          <option value="bottom_promo">Bottom Promo</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 600 }}>Media Type</label>
                        <select className="select" value={festiveBento.mediaType || 'gif'} onChange={(e) => setFestiveBento((b) => ({ ...b, mediaType: e.target.value }))}>
                          <option value="image">Image</option>
                          <option value="gif">Animated GIF</option>
                          <option value="video">MP4 Video</option>
                        </select>
                      </div>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ fontSize: 12, fontWeight: 600 }}>Banner Headline</label>
                        <input className="input" value={festiveBento.heroTitle || ''} onChange={(e) => setFestiveBento((b) => ({ ...b, heroTitle: e.target.value }))} />
                      </div>
                      <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        {festiveBento.mediaUrl && <img src={festiveBento.mediaUrl} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }} />}
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#334155', flex: 1 }}>{getMediaName(festiveBento.mediaUrl, 'Banner photo / GIF')}</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStudioWidget === 'bento' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      <div>
                        <h3 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>Hero, 5 Bento Cards &amp; Sub-Tabs</h3>
                        <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Edit promo card titles, prices, photos, and tab order.</p>
                      </div>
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
                              fontWeight: 600,
                              border: festiveBento.cardStyle === st.id ? '1.5px solid #0f172a' : '1px solid #e2e8f0',
                              background: festiveBento.cardStyle === st.id ? '#0f172a' : '#fff',
                              color: festiveBento.cardStyle === st.id ? '#fff' : '#475569',
                              cursor: 'pointer',
                            }}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                      <div><label style={{ fontSize: 11.5, fontWeight: 600 }}>Hero Title</label><input className="input" value={festiveBento.heroTitle} onChange={(e) => setFestiveBento((p) => ({ ...p, heroTitle: e.target.value }))} /></div>
                      <div><label style={{ fontSize: 11.5, fontWeight: 600 }}>Hero Subtitle</label><input className="input" value={festiveBento.heroSubtitle} onChange={(e) => setFestiveBento((p) => ({ ...p, heroSubtitle: e.target.value }))} /></div>
                      <div style={{ gridColumn: 'span 2' }}><label style={{ fontSize: 11.5, fontWeight: 600 }}>Free Reward Strip</label><input className="input" value={festiveBento.rewardText} onChange={(e) => setFestiveBento((p) => ({ ...p, rewardText: e.target.value }))} /></div>
                    </div>

                    {festiveBento.cardStyle !== 'banner_only' && (
                      <div style={{ padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 14 }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                          {[
                            ...(festiveBento.cardStyle === 'bento_5' ? [{ id: 'left', label: 'Featured Card' }] : []),
                            { id: '0', label: 'Card 1' },
                            { id: '1', label: 'Card 2' },
                            { id: '2', label: 'Card 3' },
                            { id: '3', label: 'Card 4' },
                          ].map((slot) => (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setSelectedBentoSlot(slot.id)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: 8,
                                fontSize: 11.5,
                                fontWeight: 600,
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
                              <span style={{ fontSize: 11.5, fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getMediaName(festiveBento.leftImageUrl)}</span>
                              <label className="btn" style={{ background: '#f1f5f9', color: '#0f172a', cursor: 'pointer', padding: '4px 9px', fontSize: 11 }}>
                                Upload<input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadBentoImage(e.target.files?.[0], (url) => setFestiveBento((p) => ({ ...p, leftImageUrl: url })))} />
                              </label>
                            </div>
                          </div>
                        ) : (
                          (() => {
                            const idx = Number(selectedBentoSlot === 'left' ? 0 : selectedBentoSlot);
                            const list = festiveBento.miniCards || [];
                            const mc = list[idx] || list[0];
                            if (!mc) return null;
                            return (
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                <input className="input" placeholder="Tag Prefix (Starting at / Up to)" value={mc.prefix} onChange={(e) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, prefix: e.target.value } : x)) }))} />
                                <input className="input" placeholder="Price / Offer (₹99 / 60% OFF)" value={mc.highlight} onChange={(e) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, highlight: e.target.value } : x)) }))} />
                                <input className="input" placeholder="Card Title" value={mc.title} onChange={(e) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)) }))} />
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: '#fff', borderRadius: 9, border: '1px solid #cbd5e1' }}>
                                  {mc.imageUrl && <img src={mc.imageUrl} alt="" style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }} />}
                                  <span style={{ fontSize: 11.5, fontWeight: 600, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getMediaName(mc.imageUrl)}</span>
                                  <label className="btn" style={{ background: '#f1f5f9', color: '#0f172a', cursor: 'pointer', padding: '4px 9px', fontSize: 11 }}>
                                    Upload<input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => uploadBentoImage(e.target.files?.[0], (url) => setFestiveBento((p) => ({ ...p, miniCards: p.miniCards.map((x, i) => (i === idx ? { ...x, imageUrl: url } : x)) })))} />
                                  </label>
                                </div>
                              </div>
                            );
                          })()
                        )}
                      </div>
                    )}

                    {studioSectionTab === 'mart' && (
                      <div style={{ padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <span style={{ fontWeight: 600, fontSize: 12.5 }}>Mart Sub-Tabs &amp; Spotlight Stores</span>
                          <label style={{ fontSize: 11.5, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <input type="checkbox" checked={festiveBento.showSeasonSection} onChange={(e) => setFestiveBento((p) => ({ ...p, showSeasonSection: e.target.checked }))} /> Show Carousel
                          </label>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                          {(festiveBento.martSubTabs || verticalBentos.mart?.martSubTabs || []).map((st, idx) => {
                            const list = festiveBento.martSubTabs || verticalBentos.mart?.martSubTabs || [];
                            return (
                              <div key={st.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 999, background: st.active ? '#fff' : '#fee2e2', border: '1px solid #cbd5e1', fontSize: 11.5, fontWeight: 600 }}>
                                {idx > 0 && (
                                  <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...(p.martSubTabs || list)]; [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; return { ...p, martSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>←</button>
                                )}
                                <span style={{ cursor: 'pointer', opacity: st.active ? 1 : 0.45 }} onClick={() => setFestiveBento((p) => { const base = p.martSubTabs || list; return { ...p, martSubTabs: base.map((x, i) => (i === idx ? { ...x, active: !x.active } : x)) }; })}>
                                  {st.label}
                                </span>
                                {idx < list.length - 1 && (
                                  <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...(p.martSubTabs || list)]; [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]]; return { ...p, martSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>→</button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                          <input className="input" style={{ flex: 1 }} placeholder="Add custom Mart tab (e.g. Holi)" value={newSubTab.label} onChange={(e) => setNewSubTab((p) => ({ ...p, label: e.target.value, target: 'mart' }))} />
                          <button type="button" className="btn btn-green" style={{ fontSize: 12 }} onClick={() => { if (!newSubTab.label.trim()) return; setFestiveBento((p) => ({ ...p, martSubTabs: [...(p.martSubTabs || []), { label: newSubTab.label.trim(), emoji: newSubTab.emoji || '✨', active: true }] })); setNewSubTab((p) => ({ ...p, emoji: '✨', label: '' })); }}>Add Tab</button>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {stores.map((st) => {
                            const ids = festiveBento.spotlightStoreIds || [];
                            const picked = ids.includes(st.id);
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => setFestiveBento((p) => {
                                  const cur = p.spotlightStoreIds || [];
                                  return { ...p, spotlightStoreIds: picked ? cur.filter((x) => x !== st.id) : [...cur, st.id] };
                                })}
                                style={{
                                  padding: '4px 9px', borderRadius: 999, fontSize: 11, fontWeight: 600,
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
                    )}

                    {studioSectionTab === 'food' && (
                      <div style={{ padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 8 }}>Food Sub-Tabs</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                          {(festiveBento.foodSubTabs || verticalBentos.mart?.foodSubTabs || []).map((st, idx) => {
                            const list = festiveBento.foodSubTabs || verticalBentos.mart?.foodSubTabs || [];
                            return (
                              <div key={st.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 999, background: st.active ? '#fff' : '#f1f5f9', border: '1px solid #cbd5e1', fontSize: 11.5, fontWeight: 600 }}>
                                {idx > 0 && (
                                  <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...(p.foodSubTabs || list)]; [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; return { ...p, foodSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>←</button>
                                )}
                                <span style={{ cursor: 'pointer', opacity: st.active ? 1 : 0.45 }} onClick={() => setFestiveBento((p) => { const base = p.foodSubTabs || list; return { ...p, foodSubTabs: base.map((x, i) => (i === idx ? { ...x, active: !x.active } : x)) }; })}>
                                  {st.label}
                                </span>
                                {idx < list.length - 1 && (
                                  <button type="button" onClick={() => setFestiveBento((p) => { const arr = [...(p.foodSubTabs || list)]; [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]]; return { ...p, foodSubTabs: arr }; })} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>→</button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input className="input" style={{ flex: 1 }} placeholder="Add custom Food tab (e.g. Momos)" value={newSubTab.label} onChange={(e) => setNewSubTab((p) => ({ ...p, label: e.target.value, target: 'food' }))} />
                          <button type="button" className="btn btn-green" style={{ fontSize: 12 }} onClick={() => { if (!newSubTab.label.trim()) return; setFestiveBento((p) => ({ ...p, foodSubTabs: [...(p.foodSubTabs || verticalBentos.mart?.foodSubTabs || []), { label: newSubTab.label.trim(), emoji: newSubTab.emoji || '🍽️', active: true }] })); setNewSubTab((p) => ({ ...p, emoji: '🍽️', label: '' })); }}>Add Tab</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeStudioWidget === 'festivals' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <h3 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>Festival &amp; Weather Presets</h3>
                        <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Click any preset to preview instantly, or create a custom theme.</p>
                      </div>
                      <button type="button" className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowCustomFest(true)}>
                        <Plus size={14} /> Custom Festival
                      </button>
                    </div>
                    <input className="input" style={{ marginBottom: 12 }} placeholder="Search Holi, Diwali, Winter..." value={festSearch} onChange={(e) => setFestSearch(e.target.value)} />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 10, maxHeight: 420, overflowY: 'auto' }}>
                      {festivals.filter((f) => f.name.toLowerCase().includes(festSearch.toLowerCase())).map((f) => {
                        const sel = f.id === selectedFestId;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => handleSelectFestival(f.id)}
                            style={{
                              padding: '10px 12px',
                              borderRadius: 10,
                              textAlign: 'left',
                              cursor: 'pointer',
                              border: sel ? '2px solid #0f172a' : '1px solid #e2e8f0',
                              background: sel ? '#f8fafc' : '#fff',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                              <strong style={{ fontSize: 12.5 }}>{f.name}</strong>
                              <span style={{ fontSize: 10.5, color: '#64748b' }}>{f.date}</span>
                            </div>
                            <div style={{ height: 6, borderRadius: 99, marginTop: 8, background: `linear-gradient(90deg, ${f.gradStart}, ${f.gradEnd})` }} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Column 3: Sticky Live Mobile / Website Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', position: 'sticky', top: 18 }}>
                {studioApp === 'customer' && (
                  <div style={{ display: 'flex', gap: 4, background: '#f1f5f9', padding: 4, borderRadius: 10, border: '1px solid #e2e8f0', width: '100%' }}>
                    {[
                      { id: 'flutter', label: 'Mobile App' },
                      { id: 'website', label: 'Website' },
                    ].map((m) => {
                      const active = previewSurface === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPreviewSurface(m.id)}
                          style={{
                            flex: 1,
                            padding: '6px 10px',
                            fontSize: 12,
                            fontWeight: 600,
                            borderRadius: 8,
                            border: 'none',
                            cursor: 'pointer',
                            background: active ? '#0f172a' : 'transparent',
                            color: active ? '#ffffff' : '#475569',
                          }}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                )}
                {studioApp === 'customer' && previewSurface === 'website' ? (
                  <div style={{ width: '100%', background: '#0f172a', borderRadius: 16, padding: 6, boxShadow: '0 18px 36px rgba(15,23,42,0.18)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px 8px', color: '#cbd5e1', fontSize: 11.5, fontWeight: 700 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 9, height: 9, borderRadius: 99, background: '#ef4444', display: 'inline-block' }} />
                        <span style={{ width: 9, height: 9, borderRadius: 99, background: '#facc15', display: 'inline-block' }} />
                        <span style={{ width: 9, height: 9, borderRadius: 99, background: '#22c55e', display: 'inline-block' }} />
                        <span style={{ marginLeft: 8, background: '#1e293b', padding: '3px 10px', borderRadius: 6, color: '#e2e8f0', fontSize: 11 }}>https://winkitmart.com</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFullWebPreview(true)}
                        style={{ background: '#e23744', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                      >
                        Expand Fullscreen ↗
                      </button>
                    </div>
                    <div style={{ height: 610, overflowY: 'auto', overflowX: 'hidden', borderRadius: 11, background: '#fff' }}>
                      <div style={{ width: '192%', transform: 'scale(0.52)', transformOrigin: 'top left' }}>
                        <CustomerStorefront
                          previewMode
                          previewTab={studioSectionTab}
                          previewSdui={{
                            themes: {
                              mart: { key: 'mart', ...tabThemes.mart },
                              food: { key: 'food', ...tabThemes.food },
                              print: { key: 'print', ...tabThemes.print },
                            },
                            banners: {
                              festive_home: verticalBentos.mart,
                              festive_food: verticalBentos.food,
                              festive_print: verticalBentos.print,
                            },
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                <div className="phone-frame" style={{ padding: 8, background: '#0f172a', borderRadius: 34, width: '100%' }}>
                  <div className="phone-screen" style={{ height: 640, overflowY: 'auto', overflowX: 'hidden', borderRadius: 26, background: '#fff' }}>
                    {studioApp === 'customer' ? (
                      <iframe
                        ref={flutterIframeRef}
                        title="Winkit Flutter App Live Preview"
                        src={`${(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') ? 'http://localhost:4000' : API_BASE}/app/?preview=1`}
                        onLoad={pushDraftToFlutterPreview}
                        style={{ width: '100%', height: '100%', border: 'none', display: 'block', background: '#fff' }}
                      />
                    ) : (
                      <div style={{ minHeight: '100%', background: activeFest.gradStart }}>
                        <div style={{ padding: '14px 12px 12px', color: '#fff', background: `linear-gradient(135deg, ${activeFest.gradStart}, ${activeFest.gradEnd})` }}>
                          <div style={{ fontSize: 10, fontWeight: 800, opacity: 0.9, display: 'flex', justifyContent: 'space-between' }}>
                            <span>🛵 Rider Fleet • {activeFest.name}</span>
                            <span>Online</span>
                          </div>
                        </div>
                        <div style={{ padding: 12 }}>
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
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                )}
              </div>
            </div>
            {showFullWebPreview && (
              <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.78)', display: 'flex', flexDirection: 'column', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#fff', padding: '10px 16px', borderRadius: '14px 14px 0 0' }}>
                  <strong style={{ fontSize: 14 }}>🌐 Live Website Preview — https://winkitmart.com ({studioSectionTab.toUpperCase()})</strong>
                  <button type="button" className="btn btn-primary" onClick={() => setShowFullWebPreview(false)}>✕ Close Preview</button>
                </div>
                <div style={{ flex: 1, background: '#fff', overflowY: 'auto', borderRadius: '0 0 14px 14px' }}>
                  <CustomerStorefront
                    previewMode
                    previewTab={studioSectionTab}
                    previewSdui={{
                      themes: {
                        mart: { key: 'mart', ...tabThemes.mart },
                        food: { key: 'food', ...tabThemes.food },
                        print: { key: 'print', ...tabThemes.print },
                      },
                      banners: {
                        festive_home: verticalBentos.mart,
                        festive_food: verticalBentos.food,
                        festive_print: verticalBentos.print,
                      },
                    }}
                  />
                </div>
              </div>
            )}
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

        {/* PARTNERS & STORES (UNIFIED) */}
        {activeTab === 'partners' && (() => {
          const storeById = new Map(stores.map((s) => [s.id, s]));
          const partnerByStoreId = new Map(partnersList.map((p) => [p.storeId, p]));
          const unifiedRows = stores.map((s) => {
            const p = partnerByStoreId.get(s.id);
            const vertical = /food|restaurant/i.test(s.type) ? 'Food' : /print/i.test(s.type) ? 'Print' : 'Mart';
            return {
              storeObj: s,
              storeId: s.id,
              storeName: s.name,
              category: s.category,
              rating: s.rating,
              vertical,
              partnerName: p?.name || s.name,
              email: p?.email || s.owner || '—',
              commissionPct: p?.commissionPct ?? s.commission ?? 20,
              open: s.open,
              createdAt: p?.createdAt || '',
            };
          });
          partnersList.forEach((p) => {
            if (!storeById.has(p.storeId)) {
              unifiedRows.unshift({
                storeObj: { id: p.storeId, name: p.storeName, type: p.vertical, category: p.category, rating: 4.6, open: p.isOpen, commission: p.commissionPct, menu: [] },
                storeId: p.storeId,
                storeName: p.storeName,
                category: p.category,
                rating: 4.6,
                vertical: p.vertical,
                partnerName: p.name,
                email: p.email,
                commissionPct: p.commissionPct,
                open: p.isOpen,
                createdAt: p.createdAt,
              });
            }
          });
          const filteredRows = unifiedRows
            .filter((r) => (partnerVerticalFilter === 'All' ? true : r.vertical === partnerVerticalFilter))
            .filter((r) => {
              const q = partnerSearch.trim().toLowerCase();
              if (!q) return true;
              return (
                (r.partnerName || '').toLowerCase().includes(q) ||
                (r.email || '').toLowerCase().includes(q) ||
                (r.storeName || '').toLowerCase().includes(q)
              );
            });

          return (
            <div>
              <div className="kpi-grid" style={{ marginBottom: 16 }}>
                <div className="card">
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Total Partners &amp; Stores</div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{unifiedRows.length}</div>
                  <div style={{ fontSize: 11.5, color: '#15803d', fontWeight: 600 }}>{unifiedRows.filter((x) => x.open).length} Open Right Now</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Dark Stores (Mart)</div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{unifiedRows.filter((x) => x.vertical === 'Mart').length}</div>
                  <div style={{ fontSize: 11.5, color: '#15803d', fontWeight: 600 }}>8-Min Express Hubs</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Restaurants (Food)</div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{unifiedRows.filter((x) => x.vertical === 'Food').length}</div>
                  <div style={{ fontSize: 11.5, color: '#e23744', fontWeight: 600 }}>Kitchen Partners</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Print Hubs</div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{unifiedRows.filter((x) => x.vertical === 'Print').length}</div>
                  <div style={{ fontSize: 11.5, color: '#1d4ed8', fontWeight: 600 }}>15-Min Doc SLA</div>
                </div>
              </div>

              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: 16 }}>Partners &amp; Stores Directory</h3>
                    <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>Partner login credentials, store open/closed status, commission &amp; live menu inspection.</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#94a3b8' }} />
                      <input
                        className="input"
                        style={{ paddingLeft: 30, width: 210 }}
                        placeholder="Search partner or email..."
                        value={partnerSearch}
                        onChange={(e) => setPartnerSearch(e.target.value)}
                      />
                    </div>
                    {['All', 'Mart', 'Food', 'Print'].map((v) => (
                      <button
                        key={v}
                        className={`btn ${partnerVerticalFilter === v ? 'btn-primary' : ''}`}
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => setPartnerVerticalFilter(v)}
                      >
                        {v}
                      </button>
                    ))}
                    <button className="btn btn-green" onClick={() => setShowAddStore(true)}>
                      <Plus size={15} /> Add Partner
                    </button>
                  </div>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Partner &amp; Login Email</th>
                        <th>Store / Kitchen / Studio</th>
                        <th>Vertical</th>
                        <th>Comm %</th>
                        <th>Store Status</th>
                        <th>Menu &amp; Items</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((r) => (
                        <tr key={r.storeId || r.email}>
                          <td>
                            <strong>{r.partnerName}</strong>
                            <div style={{ fontFamily: 'monospace', fontSize: 11.5, color: '#475569' }}>{r.email}</div>
                          </td>
                          <td>
                            <strong>{r.storeName}</strong>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{r.category || 'General'} • {r.rating}★</div>
                          </td>
                          <td>
                            <span className={`pill ${r.vertical === 'Food' ? 'pill-red' : r.vertical === 'Print' ? 'pill-blue' : 'pill-green'}`}>
                              {r.vertical}
                            </span>
                          </td>
                          <td><strong>{r.commissionPct}%</strong></td>
                          <td>
                            <button
                              className={`pill ${r.open ? 'pill-green' : 'pill-amber'}`}
                              style={{ cursor: 'pointer', border: 'none' }}
                              onClick={async () => {
                                const nextOpen = !r.open;
                                setStores((prev) => prev.map((x) => (x.id === r.storeId ? { ...x, open: nextOpen } : x)));
                                await fetch(`${API_BASE}/api/v1/stores/${encodeURIComponent(r.storeId)}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ isOpen: nextOpen }),
                                }).catch(() => {});
                                logAction(`Toggled ${r.storeName} status`, `${r.storeName} is now ${nextOpen ? 'Open' : 'Closed'}`);
                              }}
                            >
                              {r.open ? 'Open' : 'Closed'}
                            </button>
                          </td>
                          <td>
                            <button className="btn" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => openInspectStore(r.storeObj)}>
                              Inspect Menu
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredRows.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>
                            No matching partners or stores found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

        {/* LISTING APPROVALS QUEUE */}
        {activeTab === 'approvals' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: 16 }}>Partner Listing Approvals</h3>
                <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                  Products &amp; dishes added by partners wait here. Approving publishes them live to the Customer App &amp; Website.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['pending', 'approved', 'rejected', 'all'].map((st) => {
                  const count = st === 'all'
                    ? listingsQueue.length
                    : listingsQueue.filter((l) => (l.approvalStatus || 'approved') === st).length;
                  return (
                    <button
                      key={st}
                      className={`btn ${listingStatusFilter === st ? 'btn-primary' : ''}`}
                      style={{ padding: '6px 12px', fontSize: 12, textTransform: 'capitalize' }}
                      onClick={() => setListingStatusFilter(st)}
                    >
                      {st} ({count})
                    </button>
                  );
                })}
                <select
                  className="select"
                  style={{ width: 130, fontSize: 12 }}
                  value={listingVerticalFilter}
                  onChange={(e) => setListingVerticalFilter(e.target.value)}
                >
                  <option value="all">All Verticals</option>
                  <option value="mart">Mart</option>
                  <option value="food">Food</option>
                  <option value="print">Print</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item / Photo</th>
                    <th>Vertical &amp; Category</th>
                    <th>Price / MRP</th>
                    <th>Added By (Partner &amp; Store)</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {listingsQueue
                    .filter((l) => (listingStatusFilter === 'all' ? true : (l.approvalStatus || 'approved') === listingStatusFilter))
                    .filter((l) => (listingVerticalFilter === 'all' ? true : l.verticalType === listingVerticalFilter))
                    .map((item) => {
                      const st = item.approvalStatus || 'approved';
                      return (
                        <tr key={item.itemId}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {item.imageUrl ? (
                                <img src={item.imageUrl} alt={item.name} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                              ) : (
                                <div style={{ width: 44, height: 44, borderRadius: 8, background: '#f1f5f9', display: 'grid', placeItems: 'center', fontSize: 11, color: '#64748b' }}>No Img</div>
                              )}
                              <div>
                                <strong>{item.name}</strong>
                                <div style={{ fontSize: 11, color: '#64748b' }}>{item.brand || item.itemId}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`pill ${item.verticalType === 'food' ? 'pill-red' : item.verticalType === 'print' ? 'pill-blue' : 'pill-green'}`} style={{ textTransform: 'uppercase' }}>
                              {item.verticalType}
                            </span>
                            <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 3 }}>{item.category || 'General'}</div>
                          </td>
                          <td>
                            <strong>₹{item.price}</strong>
                            {item.mrp > item.price && (
                              <span style={{ textDecoration: 'line-through', color: '#94a3b8', marginLeft: 5, fontSize: 12 }}>₹{item.mrp}</span>
                            )}
                          </td>
                          <td>
                            <strong>{item.submittedBy?.partnerName || 'Partner'}</strong>
                            <div style={{ fontSize: 11.5, color: '#475569' }}>{item.storeName || item.submittedBy?.storeName || item.storeId}</div>
                            {item.submittedBy?.partnerEmail && (
                              <div style={{ fontSize: 11, color: '#64748b' }}>{item.submittedBy.partnerEmail}</div>
                            )}
                            {item.submittedAt && (
                              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{new Date(item.submittedAt).toLocaleString()}</div>
                            )}
                          </td>
                          <td>
                            <span className={`pill ${st === 'pending' ? 'pill-amber' : st === 'rejected' ? 'pill-red' : 'pill-green'}`} style={{ textTransform: 'capitalize' }}>
                              {st}
                            </span>
                            {st === 'rejected' && item.rejectionReason && (
                              <div style={{ fontSize: 11, color: '#dc2626', marginTop: 3 }}>{item.rejectionReason}</div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {st !== 'approved' && (
                                <button
                                  className="btn btn-green"
                                  style={{ padding: '5px 10px', fontSize: 12 }}
                                  disabled={busyListingId === item.itemId}
                                  onClick={async () => {
                                    setBusyListingId(item.itemId);
                                    try {
                                      const res = await fetch(`${API_BASE}/api/v1/admin/listings/${encodeURIComponent(item.itemId)}/approve`, { method: 'PATCH' });
                                      const d = await res.json();
                                      if (d.ok) {
                                        setListingsQueue((prev) => prev.map((x) => (x.itemId === item.itemId ? { ...x, approvalStatus: 'approved', rejectionReason: '' } : x)));
                                        refreshAdminPartnersAndListings();
                                        logAction(`Approved listing ${item.name}`, `${item.name} is now live on App & Website`);
                                      }
                                    } finally {
                                      setBusyListingId('');
                                    }
                                  }}
                                >
                                  {busyListingId === item.itemId ? <Spinner size={13} /> : <Check size={13} />}
                                  {busyListingId === item.itemId ? 'Approving...' : 'Approve'}
                                </button>
                              )}
                              {st !== 'rejected' && (
                                <button
                                  className="btn"
                                  style={{ padding: '5px 10px', fontSize: 12, background: '#fee2e2', color: '#dc2626' }}
                                  onClick={() => {
                                    setRejectTarget(item);
                                    setRejectReason('');
                                  }}
                                >
                                  <XCircle size={13} /> Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  {listingsQueue.filter((l) => (listingStatusFilter === 'all' ? true : (l.approvalStatus || 'approved') === listingStatusFilter)).length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 26, color: '#64748b' }}>
                        No {listingStatusFilter === 'all' ? '' : listingStatusFilter} listings right now.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. DELIVERY FLEET */}
        {activeTab === 'riders' && (
          <div>
            <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>Rain / Peak Surge (₹/order)</label><input type="number" className="input" style={{ width: 140 }} value={surgePay} onChange={(e) => setSurgePay(Number(e.target.value))} /></div>
              <div><label style={{ fontSize: 11.5, fontWeight: 700 }}>Daily 12-Trip Bonus (₹)</label><input type="number" className="input" style={{ width: 140 }} value={dailyBonus} onChange={(e) => setDailyBonus(Number(e.target.value))} /></div>
              <button className="btn btn-green" style={{ marginTop: 18 }} onClick={async () => {
                await fetch(`${API_BASE}/api/v1/sdui/rider_incentives`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ surgePay, dailyBonus }),
                }).catch(() => {});
                logAction(`Updated rider surge ₹${surgePay} & bonus ₹${dailyBonus}`, 'Rider incentives saved to database!');
              }}>Save Rider Incentives</button>
            </div>
            <div className="card table-wrap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ fontWeight: 700 }}>Delivery Fleet &amp; Rider KYC ({riders.length})</h3>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="pill pill-green">Synced with Backend</span>
                  <button className="btn btn-primary" onClick={() => setShowAddRider(true)}>+ Onboard Rider</button>
                </div>
              </div>
              {(() => {
                const filteredRiders = riders.filter((r) => {
                  if (riderStatusFilter === 'online' && r.status !== 'Online') return false;
                  if (riderStatusFilter === 'offline' && r.status === 'Online') return false;
                  if (riderStatusFilter === 'pending_kyc' && r.kyc === 'Verified') return false;
                  const q = riderSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (r.name || '').toLowerCase().includes(q) || (r.id || '').toLowerCase().includes(q) || (r.vehicle || '').toLowerCase().includes(q);
                });
                return (
                  <>
                    <TableToolbar
                      search={riderSearch}
                      onSearch={setRiderSearch}
                      searchPlaceholder="Search rider, ID, vehicle..."
                      totalCount={riders.length}
                      filteredCount={filteredRiders.length}
                      filters={[
                        {
                          value: riderStatusFilter,
                          onChange: setRiderStatusFilter,
                          options: [
                            { value: 'all', label: 'All Riders' },
                            { value: 'online', label: 'Online' },
                            { value: 'offline', label: 'Offline' },
                            { value: 'pending_kyc', label: 'Pending KYC' },
                          ],
                        },
                      ]}
                    />
                    <table>
                      <thead><tr><th>Rider</th><th>Vehicle</th><th>KYC</th><th>Status</th><th>COD Cash</th><th>Payout Due</th></tr></thead>
                      <tbody>
                        {filteredRiders.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.name}</strong> ({r.id})<div style={{ fontSize: 11, color: '#6b7280' }}>{Number(r.rating || 4.8).toFixed(1)}★ ({r.ratingCount || 0} ratings) • {r.tripsToday} trips today</div></td>
                      <td>{r.vehicle}</td>
                      <td>
                        <button className={`pill ${r.kyc === 'Verified' ? 'pill-green' : 'pill-amber'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={async () => {
                          setRiders((prev) => prev.map((x) => (x.id === r.id ? { ...x, kyc: 'Verified' } : x)));
                          await fetch(`${API_BASE}/api/v1/admin/riders/${encodeURIComponent(r.id)}/kyc`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ kyc: 'Verified' }),
                          }).catch(() => {});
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
                  </>
                );
              })()}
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
                <h3 style={{ fontWeight: 600 }}>Master Mart &amp; Print Catalog</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-green" onClick={() => { setProductModalMode('mart'); setShowAddProduct(true); }}><Plus size={15} /> Add Mart Product</button>
                  <button className="btn btn-primary" onClick={() => { setProductModalMode('print'); setShowAddProduct(true); }}><Plus size={15} /> Add Print Template</button>
                </div>
              </div>
              {(() => {
                const cats = Array.from(new Set(catalog.map((c) => c.subTab).filter(Boolean)));
                const filteredCatalog = catalog.filter((p) => {
                  if (catalogCatFilter !== 'all' && p.subTab !== catalogCatFilter) return false;
                  if (catalogStockFilter === 'in_stock' && !p.active) return false;
                  if (catalogStockFilter === 'paused' && p.active) return false;
                  const q = catalogSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (p.title || '').toLowerCase().includes(q) || (p.subTab || '').toLowerCase().includes(q);
                });
                return (
                  <>
                    <TableToolbar
                      search={catalogSearch}
                      onSearch={setCatalogSearch}
                      searchPlaceholder="Search product or category..."
                      totalCount={catalog.length}
                      filteredCount={filteredCatalog.length}
                      filters={[
                        {
                          value: catalogCatFilter,
                          onChange: setCatalogCatFilter,
                          options: [{ value: 'all', label: 'All Categories' }, ...cats.map((c) => ({ value: c, label: c }))],
                        },
                        {
                          value: catalogStockFilter,
                          onChange: setCatalogStockFilter,
                          options: [
                            { value: 'all', label: 'All Status' },
                            { value: 'in_stock', label: 'In Stock' },
                            { value: 'paused', label: 'Paused' },
                          ],
                        },
                      ]}
                    />
                    <table>
                      <thead><tr><th>Product</th><th>Sub-Tab</th><th>Weight</th><th>Price / MRP</th><th>Stock</th><th>Status</th></tr></thead>
                      <tbody>
                        {filteredCatalog.map((p) => (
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
                  </>
                );
              })()}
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
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Merchant UPI ID (VPA)</label><input type="text" className="input" placeholder="e.g. 7380535912@ybl" value={fees.merchantUpiId || ''} onChange={(e) => setFees({ ...fees, merchantUpiId: e.target.value.trim() })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Merchant UPI Display Name</label><input type="text" className="input" placeholder="e.g. Winkit Mart" value={fees.merchantUpiName || ''} onChange={(e) => setFees({ ...fees, merchantUpiName: e.target.value })} /></div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontWeight: 700, fontSize: 13 }}><input type="checkbox" checked={fees.rainSurgeActive} onChange={(e) => setFees({ ...fees, rainSurgeActive: e.target.checked })} /> Enable Rain Surge Fee</label>
              <button className="btn btn-primary" disabled={busyAction === 'pricing'} onClick={async () => {
                setBusyAction('pricing');
                try {
                  await fetch(`${API_BASE}/api/v1/sdui/pricing_rules`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(fees),
                  }).catch(() => {});
                  logAction('Updated Fees & GST rules', 'Pricing rules saved to database');
                } finally {
                  setBusyAction('');
                }
              }}>
                {busyAction === 'pricing' && <Spinner size={14} />}
                {busyAction === 'pricing' ? 'Saving...' : 'Save Pricing Rules'}
              </button>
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
                    <button className={`pill ${c.active ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={async () => {
                      const next = coupons.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x));
                      setCoupons(next);
                      await fetch(`${API_BASE}/api/v1/sdui/marketing_config`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ coupons: next, goldPrice }),
                      }).catch(() => {});
                    }}>{c.active ? 'Active' : 'Paused'}</button>
                    <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => openEditCouponModal(c)}>Edit</button>
                    <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }} onClick={async () => {
                      const next = coupons.filter((x) => x.code !== c.code);
                      setCoupons(next);
                      await fetch(`${API_BASE}/api/v1/sdui/marketing_config`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ coupons: next, goldPrice }),
                      }).catch(() => {});
                      logAction(`Deleted coupon ${c.code}`, `Removed ${c.code}`);
                    }}>✕</button>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>Winkit Gold Price (₹):</span>
                <input type="number" className="input" style={{ width: 90 }} value={goldPrice} onChange={(e) => setGoldPrice(Number(e.target.value))} />
                <button className="btn" style={{ fontSize: 12, padding: '6px 10px' }} onClick={async () => {
                  await fetch(`${API_BASE}/api/v1/sdui/marketing_config`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ coupons, goldPrice }),
                  }).catch(() => {});
                  logAction(`Updated Winkit Gold price to ₹${goldPrice}`, 'Gold price saved!');
                }}>Save</button>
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
                <button className="btn btn-primary" disabled={busyAction === 'push'} onClick={async () => {
                  setBusyAction('push');
                  try {
                    const res = await fetch(`${API_BASE}/api/v1/admin/push`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(pushForm),
                    }).then((r) => r.json()).catch(() => ({ ok: false }));
                    logAction(`Sent push "${pushForm.title}" to ${pushForm.target}`, res.ok ? `Push sent to ${pushForm.target} (${res.fcmDevices || 0} FCM devices)` : 'Push broadcast emitted');
                  } finally {
                    setBusyAction('');
                  }
                }}>
                  {busyAction === 'push' && <Spinner size={14} />}
                  {busyAction === 'push' ? 'Sending...' : 'Send Notification Now'}
                </button>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="grid-2">
              <div className="card">
                <h3 style={{ fontWeight: 800, marginBottom: 12 }}>Customer Support &amp; Wallet Refunds</h3>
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
                <h3 style={{ fontWeight: 800, marginBottom: 12 }}>RBAC Roles &amp; Live Audit Log</h3>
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

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontWeight: 800 }}>App Ratings &amp; Customer Feedback</h3>
                  <p style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>Live Winkit app experience ratings submitted from customer checkout &amp; order history</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="pill pill-amber">
                    Avg {appFeedback.length > 0 ? (appFeedback.reduce((sum, f) => sum + Number(f.appRating || 5), 0) / appFeedback.length).toFixed(1) : '—'}★
                  </span>
                  <span className="pill pill-blue">{appFeedback.length} ratings</span>
                </div>
              </div>
              {appFeedback.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: '#6b7280', fontSize: 13, background: '#f8fafc', borderRadius: 12 }}>
                  No app experience feedback recorded yet. Ratings submitted in the Customer App will appear here live.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
                  {appFeedback.map((fb) => (
                    <div key={fb.id} style={{ padding: 12, border: '1px solid #e5e7eb', borderRadius: 12, background: '#fafafa' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <strong style={{ fontSize: 13 }}>{fb.customer || 'Winkit Customer'}</strong>
                        <span className="pill pill-green">{fb.appRating}★ App</span>
                      </div>
                      {fb.comment && <div style={{ fontSize: 12.5, color: '#374151', marginBottom: 6 }}>{fb.comment}</div>}
                      <div style={{ fontSize: 11, color: '#6b7280' }}>Order #{fb.orderId || '—'} • {fb.createdAt ? new Date(fb.createdAt).toLocaleString() : 'Just now'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Onboard New Rider Modal */}
      {showAddRider && (
        <div className="modal-bg">
          <div className="card" style={{ width: 460, maxWidth: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 800 }}>Onboard Delivery Rider</h3>
              <button className="btn" onClick={() => setShowAddRider(false)}><X size={15} /></button>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              <input className="input" placeholder="Full Name *" value={newRider.name} onChange={(e) => setNewRider({ ...newRider, name: e.target.value })} />
              <input className="input" placeholder="10-digit Mobile Number *" value={newRider.phone} onChange={(e) => setNewRider({ ...newRider, phone: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="input" placeholder="City (e.g. Jaipur)" value={newRider.city} onChange={(e) => setNewRider({ ...newRider, city: e.target.value })} />
                <select className="select" value={newRider.vehicle} onChange={(e) => setNewRider({ ...newRider, vehicle: e.target.value })}>
                  <option value="EV Scooter">EV Scooter</option>
                  <option value="Petrol Bike">Petrol Bike</option>
                  <option value="E-Cycle">E-Cycle</option>
                </select>
              </div>
              <select className="select" value={newRider.kyc} onChange={(e) => setNewRider({ ...newRider, kyc: e.target.value })}>
                <option value="Verified">KYC Verified (Ready to Drive)</option>
                <option value="Pending">KYC Pending</option>
              </select>
            </div>
            <button
              className="btn btn-primary"
              disabled={busyAction === 'onboard_rider'}
              style={{ marginTop: 14, width: '100%' }}
              onClick={async () => {
                if (!newRider.name.trim() || newRider.phone.replace(/\D/g, '').length < 10) {
                  showToast('Enter rider name and valid 10-digit mobile number', 'error');
                  return;
                }
                setBusyAction('onboard_rider');
                try {
                  const res = await fetch(`${API_BASE}/api/v1/admin/riders`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newRider),
                  });
                  const data = await res.json();
                  if (!data.ok) {
                    showToast(data.error || 'Failed to onboard rider', 'error');
                    return;
                  }
                  setRiders((prev) => [data.rider, ...prev]);
                  setNewRider({ name: '', phone: '', city: 'Jaipur', vehicle: 'EV Scooter', kyc: 'Verified' });
                  setShowAddRider(false);
                  logAction(`Onboarded rider ${data.rider.name} (${data.rider.phone})`, `Rider ${data.rider.name} created! They can now login with OTP.`);
                } catch {
                  showToast('Network error while onboarding rider', 'error');
                } finally {
                  setBusyAction('');
                }
              }}
            >
              {busyAction === 'onboard_rider' && <Spinner size={14} />}
              {busyAction === 'onboard_rider' ? 'Onboarding...' : 'Create Rider Account'}
            </button>
          </div>
        </div>
      )}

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
              let nextCoupons;
              if (editingCouponCode) {
                nextCoupons = coupons.map((x) => (x.code === editingCouponCode ? entry : x));
                setCoupons(nextCoupons);
                logAction(`Updated coupon ${cleanCode}`, `Saved ${cleanCode}!`);
              } else {
                nextCoupons = [entry, ...coupons.filter((x) => x.code !== cleanCode)];
                setCoupons(nextCoupons);
                logAction(`Created coupon ${cleanCode}`, `Added ${cleanCode}!`);
              }
              fetch(`${API_BASE}/api/v1/sdui/marketing_config`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ coupons: nextCoupons, goldPrice }),
              }).catch(() => {});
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
          <form className="card" style={{ width: 440, maxWidth: '100%' }} onSubmit={async (e) => {
            e.preventDefault();
            if (!newStore.name.trim() || !newStore.email.trim() || !newStore.password.trim()) return;
            try {
              const res = await fetch(`${API_BASE}/api/v1/admin/partners`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newStore),
              });
              const data = await res.json();
              if (!data.ok) {
                logAction('Failed to add partner', data.error || 'Could not create partner');
                return;
              }
              const created = data.store;
              setStores([
                {
                  id: created.storeId,
                  name: created.name,
                  type: created.type === 'print' ? 'Print Hub' : (created.type === 'mart' ? 'Mart Seller' : 'Restaurant'),
                  category: created.category,
                  owner: newStore.email,
                  rating: created.rating || 4.6,
                  eta: created.eta || '20 mins',
                  commission: created.commission ?? newStore.commission,
                  open: true,
                  approved: true,
                  kyc: 'Verified',
                  menu: [{ name: 'Signature Special', price: 199, veg: true }],
                },
                ...stores,
              ]);
              setNewStore({ name: '', type: 'Restaurant', category: '', ownerName: '', email: '', password: '', commission: 20 });
              setShowAddStore(false);
              refreshAdminPartnersAndListings();
              logAction(`Created partner ${newStore.name} (${newStore.email})`, `Partner ${newStore.name} created! They can now log in at /partner with ${newStore.email}`);
            } catch (err) {
              logAction('Failed to add partner', err.message || 'Network error');
            }
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontWeight: 700 }}>Add Partner &amp; Login Credentials</h3>
              <button type="button" className="btn" onClick={() => setShowAddStore(false)}><X size={15} /></button>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              <input className="input" placeholder="Store / Restaurant Name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required />
              <select className="select" value={newStore.type} onChange={(e) => setNewStore({ ...newStore, type: e.target.value })}>
                <option value="Restaurant">Restaurant (Food)</option>
                <option value="Mart Seller">Dark Store (Mart)</option>
                <option value="Print Hub">Print Hub</option>
              </select>
              <input className="input" placeholder="Cuisine / Category (e.g. North Indian, Groceries)" value={newStore.category} onChange={(e) => setNewStore({ ...newStore, category: e.target.value })} />
              <input className="input" placeholder="Owner / Manager Name" value={newStore.ownerName} onChange={(e) => setNewStore({ ...newStore, ownerName: e.target.value })} />
              <input className="input" type="email" placeholder="Partner Login Email (e.g. partner@winkit.app)" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} required />
              <input className="input" type="password" placeholder="Partner Login Password" value={newStore.password} onChange={(e) => setNewStore({ ...newStore, password: e.target.value })} required />
              <input className="input" type="number" placeholder="Commission %" value={newStore.commission} onChange={(e) => setNewStore({ ...newStore, commission: Number(e.target.value) })} />
              <button className="btn btn-primary">Create Partner Account</button>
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

      {rejectTarget && (
        <div className="modal-bg" onClick={() => setRejectTarget(null)}>
          <form
            className="card"
            style={{ width: 400, maxWidth: '95vw' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const reason = rejectReason.trim() || 'Does not meet catalog guidelines';
              const res = await fetch(`${API_BASE}/api/v1/admin/listings/${encodeURIComponent(rejectTarget.itemId)}/reject`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason }),
              });
              const d = await res.json();
              if (d.ok) {
                setListingsQueue((prev) => prev.map((x) => (x.itemId === rejectTarget.itemId ? { ...x, approvalStatus: 'rejected', rejectionReason: reason } : x)));
                logAction(`Rejected listing ${rejectTarget.name}`, `${rejectTarget.name} rejected`);
              }
              setRejectTarget(null);
              setRejectReason('');
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ fontWeight: 700 }}>Reject Listing</h3>
              <button type="button" className="btn" onClick={() => setRejectTarget(null)}><X size={15} /></button>
            </div>
            <p style={{ fontSize: 12.5, color: '#64748b', marginBottom: 10 }}>
              Rejecting <strong>{rejectTarget.name}</strong> ({rejectTarget.storeName}). Partner will see this reason:
            </p>
            <input
              className="input"
              placeholder="e.g. Low quality photo or wrong price"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              required
              autoFocus
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              <button type="button" className="btn" onClick={() => setRejectTarget(null)}>Cancel</button>
              <button type="submit" className="btn" style={{ background: '#dc2626', color: '#fff' }}>Confirm Reject</button>
            </div>
          </form>
        </div>
      )}

      {showAddProduct && (
        <ProductUploadModal
          mode={productModalMode}
          onClose={() => setShowAddProduct(false)}
          onSave={async (saved) => {
            await fetch(`${API_BASE}/api/v1/catalog`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...saved,
                name: saved.name || saved.title,
                verticalType: productModalMode,
                submittedByRole: 'super_admin',
              }),
            }).catch(() => {});
            setCatalog([saved, ...catalog]);
            setShowAddProduct(false);
            logAction(`Added ${productModalMode} item ${saved.title || saved.name}`, `${saved.title || saved.name} published to Catalog!`);
          }}
        />
      )}

      <ModernToast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
