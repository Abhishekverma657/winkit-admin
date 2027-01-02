import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  ShoppingCart,
  User,
  Zap,
  UtensilsCrossed,
  LayoutGrid,
  RotateCcw,
  Printer,
  Plus,
  Minus,
  X,
  Star,
  Clock,
  CheckCircle2,
  UploadCloud,
  Ticket,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Package,
  Store,
  Leaf,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { io } from 'socket.io-client';
import { QRCodeSVG } from 'qrcode.react';
import { API_BASE } from '../utils/realtimeOrders';
import { ModernToast } from './UiFeedback';
import { DEFAULT_VERTICAL_BENTOS } from '../data/mockData';
import BlinkitProductDetailPage from './BlinkitProductDetailPage';
import BlinkitCategoryListingPage from './BlinkitCategoryListingPage';

export default function CustomerStorefront({
  onOpenPartnerPortal,
  onPartnerLogin,
  previewMode = false,
  previewTab,
  previewSubTab,
  previewSdui,
}) {
  const [activeTab, setActiveTab] = useState(previewTab || 'mart'); // 'mart' | 'food' | 'browse' | 'reorder' | 'print'
  useEffect(() => {
    if (previewMode && previewTab) setActiveTab(previewTab);
  }, [previewMode, previewTab]);
  const [martSubTab, setMartSubTab] = useState('All');
  const [foodSubTab, setFoodSubTab] = useState('All');
  useEffect(() => {
    if (!previewMode || !previewSubTab) return;
    if ((previewTab || activeTab) === 'food') setFoodSubTab(previewSubTab);
    else setMartSubTab(previewSubTab);
  }, [previewMode, previewTab, previewSubTab]);
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Live backend data
  const [catalog, setCatalog] = useState([]);
  const [stores, setStores] = useState([]);
  const [sdui, setSdui] = useState(() => {
    try {
      const cached = localStorage.getItem('winkit_sdui_cache');
      return cached ? JSON.parse(cached) : null;
    } catch (_) {
      return null;
    }
  });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bentoTick, setBentoTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setBentoTick((t) => t + 1), 2800);
    return () => clearInterval(id);
  }, []);

  // Customer session & address
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('winkit_customer_user');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });
  const [address, setAddress] = useState(() => {
    return localStorage.getItem('winkit_customer_addr') || 'NIMS University Campus, Jaipur 303121';
  });
  const [locationReady, setLocationReady] = useState(() => {
    return previewMode || localStorage.getItem('winkit_customer_loc_granted') === '1';
  });
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [locError, setLocError] = useState('');
  const [showAddrModal, setShowAddrModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLocMenu, setShowLocMenu] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState(() => {
    try {
      const raw = localStorage.getItem('winkit_saved_addresses');
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  });
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrFlat, setAddrFlat] = useState('');
  const [addrArea, setAddrArea] = useState('');

  // Auth modal state
  const [authPhone, setAuthPhone] = useState('');
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [partnerModalTab, setPartnerModalTab] = useState('login'); // 'login' | 'register'
  const [partnerRole, setPartnerRole] = useState('food_partner');
  const [partnerEmail, setPartnerEmail] = useState('biryani@winkit.app');
  const [partnerPassword, setPartnerPassword] = useState('Partner@2026');
  const [partnerLoginErr, setPartnerLoginErr] = useState('');
  const [partnerLoginBusy, setPartnerLoginBusy] = useState(false);
  const [partnerRegBizType, setPartnerRegBizType] = useState('food');
  const [partnerRegDone, setPartnerRegDone] = useState(false);
  const [partnerRegBusy, setPartnerRegBusy] = useState(false);
  const [partnerRegForm, setPartnerRegForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    city: 'NIMS Campus, Jaipur',
    gstOrFssai: '',
    upi: '',
  });
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authCity, setAuthCity] = useState('Jaipur');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authBusy, setAuthBusy] = useState(false);
  const [authOtp, setAuthOtp] = useState('1234');
  const [otpSent, setOtpSent] = useState(false);
  const [authErr, setAuthErr] = useState('');
  const [authInfo, setAuthInfo] = useState('');

  // Cart & Checkout Drawer
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('winkit_web_cart');
      return saved ? JSON.parse(saved) : {};
    } catch (_) {
      return {};
    }
  });
  const [showCart, setShowCart] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI QR / App Pay');
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [upiRefInput, setUpiRefInput] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [userCoords, setUserCoords] = useState(() => {
    try {
      const saved = localStorage.getItem('winkit_web_coords');
      return saved ? JSON.parse(saved) : { lat: 26.8950, lng: 75.8150 };
    } catch (_) {
      return { lat: 26.8950, lng: 75.8150 };
    }
  });
  const [martEtaText, setMartEtaText] = useState('8 mins');
  const [printEtaText, setPrintEtaText] = useState('15 mins');
  const [toastMsg, setToastMsg] = useState('');
  const [cartToastItem, setCartToastItem] = useState('');
  const cartToastTimerRef = React.useRef(null);

  // Restaurant Menu Modal & Product Detail Modal
  const [selectedResto, setSelectedResto] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [seeAllCategory, setSeeAllCategory] = useState(null);
  const [menuSearch, setMenuSearch] = useState('');

  // Print upload state
  const [printMode, setPrintMode] = useState('bw'); // 'bw' | 'color'
  const [printCopies, setPrintCopies] = useState(1);
  const [uploadedPrint, setUploadedPrint] = useState(null);
  const [uploadingPrint, setUploadingPrint] = useState(false);

  const detectBrowserLocation = () => {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError('Geolocation not supported by your browser. Please select an area below.');
      return;
    }
    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let resolved = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        try {
          const res = await fetch(`${API_BASE}/api/v1/maps/geocode?lat=${latitude}&lng=${longitude}`);
          const data = await res.json();
          if (data.ok && data.address) {
            resolved = data.address;
          }
        } catch (_) {}
        setAddress(resolved);
        const nextCoords = { lat: latitude, lng: longitude };
        setUserCoords(nextCoords);
        try {
          localStorage.setItem('winkit_customer_addr', resolved);
          localStorage.setItem('winkit_customer_loc_granted', '1');
          localStorage.setItem('winkit_web_coords', JSON.stringify(nextCoords));
        } catch (_) {}
        setLocationReady(true);
        setShowAddrModal(false);
        setDetectingLoc(false);
        loadDynamicEta(latitude, longitude);
        showToast('Delivery location updated!');
      },
      () => {
        setDetectingLoc(false);
        setLocError('Location permission denied. Please allow location or pick an area below.');
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const confirmManualLocation = (addr) => {
    const clean = (addr || address).trim();
    if (!clean) return;
    setAddress(clean);
    localStorage.setItem('winkit_customer_addr', clean);
    localStorage.setItem('winkit_customer_loc_granted', '1');
    setLocationReady(true);
    setShowAddrModal(false);
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

  useEffect(() => {
    try {
      localStorage.setItem('winkit_web_cart', JSON.stringify(cart));
    } catch (_) {}
  }, [cart]);

  const loadDynamicEta = async (lat = userCoords.lat, lng = userCoords.lng) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/eta?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      if (data.ok) {
        if (data.martEtaText) setMartEtaText(data.martEtaText);
        if (data.printEtaText) setPrintEtaText(data.printEtaText);
        if (Array.isArray(data.stores) && data.stores.length > 0) {
          setStores(data.stores);
        }
      }
    } catch (_) {}
  };

  const loadAllData = async () => {
    try {
      const [catRes, stRes, sduiRes, ordRes, etaRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/catalog`),
        fetch(`${API_BASE}/api/v1/stores?lat=${userCoords.lat}&lng=${userCoords.lng}`),
        fetch(`${API_BASE}/api/v1/sdui`),
        fetch(`${API_BASE}/api/v1/orders`),
        fetch(`${API_BASE}/api/v1/eta?lat=${userCoords.lat}&lng=${userCoords.lng}`),
      ]);
      const [catData, stData, sduiData, ordData, etaData] = await Promise.all([
        catRes.json(),
        stRes.json(),
        sduiRes.json(),
        ordRes.json(),
        etaRes.json(),
      ]);
      if (catData.ok) setCatalog(catData.items || []);
      if (stData.ok) setStores(stData.stores || []);
      if (sduiData.ok && sduiData.sdui) {
        setSdui(sduiData.sdui);
        try {
          localStorage.setItem('winkit_sdui_cache', JSON.stringify(sduiData.sdui));
        } catch (_) {}
      }
      if (ordData.ok) setOrders(ordData.orders || []);
      if (etaData?.ok) {
        if (etaData.martEtaText) setMartEtaText(etaData.martEtaText);
        if (etaData.printEtaText) setPrintEtaText(etaData.printEtaText);
      }
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const socket = io(API_BASE, { transports: ['websocket', 'polling'] });
    socket.on('sdui:updated', () => loadAllData());
    socket.on('catalog:updated', () => loadAllData());
    socket.on('order:new', () => loadAllData());
    socket.on('order:updated', () => loadAllData());
    return () => socket.disconnect();
  }, []);

  // Admin SDUI configs (No hardcoded Christmas red fallback — uses live/cached Admin theme)
  const effectiveSdui = previewMode && previewSdui
    ? {
        ...(sdui || {}),
        ...previewSdui,
        themes: { ...(sdui?.themes || {}), ...(previewSdui.themes || {}) },
        banners: { ...(sdui?.banners || {}), ...(previewSdui.banners || {}) },
      }
    : sdui;
  const themes = effectiveSdui?.themes || {};
  const activeTheme =
    activeTab === 'food'
      ? themes.food || { gradStart: '#1E293B', gradEnd: '#0F172A', cta: '#E23744', bannerText: '' }
      : activeTab === 'print'
        ? themes.print || { gradStart: '#1E293B', gradEnd: '#0F172A', cta: '#1D4ED8', bannerText: '' }
        : activeTab === 'browse'
          ? themes.browse || themes.mart || { gradStart: '#1E293B', gradEnd: '#0F172A', cta: '#7C3AED', bannerText: '' }
          : themes.mart || { gradStart: '#1E293B', gradEnd: '#0F172A', cta: '#15803D', bannerText: '' };

  const bannerKey =
    activeTab === 'food'
      ? 'festive_food'
      : activeTab === 'browse'
        ? 'festive_browse'
        : activeTab === 'print'
          ? 'festive_print'
          : 'festive_home';
  const defaultTabBento =
    activeTab === 'food'
      ? DEFAULT_VERTICAL_BENTOS.food
      : activeTab === 'browse'
        ? DEFAULT_VERTICAL_BENTOS.browse
        : activeTab === 'print'
          ? DEFAULT_VERTICAL_BENTOS.print
          : {};
  const festive = { ...defaultTabBento, ...(effectiveSdui?.banners?.[bannerKey] || {}) };
  const remoteMartSubTabs = effectiveSdui?.sub_tabs?.mart;
  const martSubTabs = (
    Array.isArray(remoteMartSubTabs) && remoteMartSubTabs.length > 0
      ? remoteMartSubTabs
      : festive.martSubTabs || [
          { label: 'All', emoji: '🛍️', active: true },
          { label: 'Winter', emoji: '❄️', active: true },
          { label: 'Electronics', emoji: '🎧', active: true },
          { label: 'Beauty', emoji: '💄', active: true },
          { label: 'Gifting', emoji: '🎁', active: true },
          { label: 'Fresh', emoji: '🥬', active: true },
        ]
  ).filter((t) => t.active !== false);

  const remoteFoodSubTabs = effectiveSdui?.sub_tabs?.food;
  const foodSubTabs = (
    Array.isArray(remoteFoodSubTabs) && remoteFoodSubTabs.length > 0
      ? remoteFoodSubTabs
      : festive.foodSubTabs || [
    { label: 'All', emoji: '🍽️', active: true },
    { label: 'Offers', emoji: '🏷️', active: true },
    { label: 'Pizza', emoji: '🍕', active: true },
    { label: 'Burger', emoji: '🍔', active: true },
    { label: 'Biryani', emoji: '🍛', active: true },
    { label: 'Desserts', emoji: '🍨', active: true },
  ]).filter((t) => t.active !== false);

  const fees = effectiveSdui?.fees || { deliveryFee: 25, freeDeliveryAbove: 199, platformFee: 5, surgeFee: 0 };
  const coupons = effectiveSdui?.coupons || [];

  // Partition catalog into Mart, Food, Print (same mapping as customer_app sdui_models.dart)
  const martItems = useMemo(() => {
    return catalog.filter((it) => {
      const vt = String(it.verticalType || '').toLowerCase();
      return vt === 'mart' || (!vt && !String(it.storeId || '').startsWith('st_print'));
    });
  }, [catalog]);

  const printTemplates = useMemo(() => {
    return catalog.filter((it) => String(it.verticalType || '').toLowerCase() === 'print');
  }, [catalog]);

  const restaurants = useMemo(() => {
    const foodStores = stores.filter((s) => s.type === 'food');
    const foodItems = catalog.filter((it) => String(it.verticalType || '').toLowerCase() === 'food');
    return foodStores.map((st) => {
      const dishes = foodItems.filter((d) => d.storeId === st.storeId);
      const fallbackDishes = dishes.length > 0 ? dishes : foodItems;
      return {
        ...st,
        dishes: fallbackDishes,
        imageUrl: fallbackDishes[0]?.imageUrl || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
        isPureVeg: fallbackDishes.length > 0 && fallbackDishes.every((d) => d.veg !== false),
      };
    });
  }, [stores, catalog]);

  // Search filtering
  const q = searchQuery.trim().toLowerCase();

  const filteredMart = useMemo(() => {
    return martItems.filter((p) => {
      const matchesTab =
        martSubTab === 'All' ||
        String(p.subCategory || '').toLowerCase().includes(martSubTab.toLowerCase()) ||
        String(p.category || '').toLowerCase().includes(martSubTab.toLowerCase()) ||
        String(p.name || '').toLowerCase().includes(martSubTab.toLowerCase());
      const matchesQuery =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.subCategory || '').toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [martItems, martSubTab, q]);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      if (pureVegOnly && !r.isPureVeg) return false;
      const matchesTab =
        foodSubTab === 'All' ||
        foodSubTab === 'Offers' ||
        String(r.category || '').toLowerCase().includes(foodSubTab.toLowerCase()) ||
        r.dishes.some((d) => String(d.name || '').toLowerCase().includes(foodSubTab.toLowerCase()));
      const matchesQuery =
        !q ||
        String(r.name || '').toLowerCase().includes(q) ||
        String(r.category || '').toLowerCase().includes(q) ||
        r.dishes.some((d) => String(d.name || '').toLowerCase().includes(q));
      return matchesTab && matchesQuery;
    });
  }, [restaurants, pureVegOnly, foodSubTab, q]);

  // Group mart items by category for Blinkit aisles
  const martByCategory = useMemo(() => {
    const map = {};
    for (const item of filteredMart) {
      const cat = item.category || 'Daily Essentials';
      if (!map[cat]) map[cat] = [];
      map[cat].push(item);
    }
    return Object.entries(map);
  }, [filteredMart]);

  // Cart helpers
  const addToCart = (item, vertical = 'Mart', storeId = 'st_dark1', extra = {}) => {
    const id = item.itemId || item._id || item.id;
    const itemTitle = item.name || item.title || 'Item';
    setCart((prev) => {
      const existing = prev[id];
      return {
        ...prev,
        [id]: {
          id,
          title: itemTitle,
          subtitle: item.unit || item.subCategory || '1 pack',
          price: Number(item.price || 0),
          mrp: Number(item.mrp || item.price || 0),
          imageUrl: item.imageUrl || '',
          vertical,
          storeId: item.storeId || storeId,
          quantity: existing ? existing.quantity + 1 : 1,
          ...extra,
        },
      };
    });
    setCartToastItem(itemTitle);
    if (cartToastTimerRef.current) clearTimeout(cartToastTimerRef.current);
    cartToastTimerRef.current = setTimeout(() => setCartToastItem(''), 3400);
  };

  const decCart = (id) => {
    setCart((prev) => {
      const cur = prev[id];
      if (!cur) return prev;
      if (cur.quantity <= 1) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: { ...cur, quantity: cur.quantity - 1 } };
    });
  };

  const cartList = Object.values(cart);
  const cartCount = cartList.reduce((s, c) => s + c.quantity, 0);
  const itemTotal = cartList.reduce((s, c) => s + c.price * c.quantity, 0);
  const freeThreshold = Number(fees.freeDeliveryAbove ?? 0);
  const deliveryFee = itemTotal >= freeThreshold || itemTotal === 0 ? 0 : Number(fees.deliveryFee ?? 0);
  const platformFee = itemTotal > 0 ? Number(fees.platformFee ?? 0) : 0;

  let discountAmt = 0;
  if (couponCode.toUpperCase() === 'WINKIT50' && itemTotal >= 199) {
    discountAmt = Math.min(100, Math.round(itemTotal * 0.5));
  } else if (couponCode.toUpperCase() === 'GOLD1' && itemTotal >= 99) {
    discountAmt = Math.round(itemTotal * 0.15) + deliveryFee;
  } else if (couponCode.toUpperCase() === 'PRINT10' && itemTotal >= 49) {
    discountAmt = 10;
  }
  const grandTotal = Math.max(0, itemTotal + deliveryFee + platformFee - discountAmt);

  const handleOtpLogin = async (e) => {
    e.preventDefault();
    setAuthErr('');
    setAuthInfo('');
    const digits = authPhone.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      setAuthErr('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (authMode === 'register') {
      if (!authName.trim()) {
        setAuthErr('Please enter your full name.');
        return;
      }
      setAuthBusy(true);
      try {
        const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: authName.trim(),
            phone: digits,
            email: authEmail.trim(),
            city: authCity.trim() || 'Jaipur',
            otp: authOtp.trim() || '1234',
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setAuthErr(data.error || 'Could not create account.');
          return;
        }
        localStorage.setItem('winkit_customer_user', JSON.stringify(data.user));
        if (data.token) localStorage.setItem('winkit_customer_token', data.token);
        setCustomer(data.user);
        setShowAuthModal(false);
        setOtpSent(false);
        showToast(`Welcome to Winkit, ${data.user.name}!`);
      } catch (_) {
        setAuthErr('Server unreachable. Please try again.');
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    if (!otpSent) {
      setAuthBusy(true);
      try {
        const res = await fetch(`${API_BASE}/api/v1/auth/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: digits }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          if (res.status === 404 || data.notRegistered) {
            setAuthMode('register');
            setAuthInfo('Number not registered yet — create your Winkit account below.');
          } else {
            setAuthErr(data.error || 'Could not send OTP.');
          }
          return;
        }
        setOtpSent(true);
        setAuthInfo('OTP sent! Enter 1234 to verify.');
      } catch (_) {
        setAuthErr('Server unreachable. Please try again.');
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/otp-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: digits, otp: authOtp.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.notRegistered) {
          setAuthMode('register');
          setOtpSent(false);
          setAuthInfo('Account not found — please complete registration.');
        } else {
          setAuthErr(data.error || 'Invalid OTP (Use 1234)');
        }
        return;
      }
      localStorage.setItem('winkit_customer_user', JSON.stringify(data.user));
      if (data.token) localStorage.setItem('winkit_customer_token', data.token);
      setCustomer(data.user);
      setShowAuthModal(false);
      setOtpSent(false);
      showToast(`Welcome back, ${data.user.name}!`);
    } catch (_) {
      setAuthErr('Server unreachable. Try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const submitOrderToBackend = async (methodLabel, statusLabel) => {
    setPlacingOrder(true);
    try {
      const primary = cartList[0];
      const vertical = primary.vertical || 'Mart';
      const itemsSummary = cartList.map((c) => `${c.title} (${c.quantity})`).join(', ');
      const res = await fetch(`${API_BASE}/api/v1/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vertical,
          storeId: primary.storeId,
          customerName: customer.name || customer.phone || 'Customer',
          customerPhone: customer.phone || '',
          dropAddress: address,
          dropLat: userCoords.lat,
          dropLng: userCoords.lng,
          itemsSummary,
          items: cartList.map((c) => ({ id: c.id, title: c.title, quantity: c.quantity })),
          total: grandTotal,
          paymentMethod: methodLabel,
          paymentStatus: statusLabel,
          printFileUrl: primary.printFileUrl || '',
          printFileName: primary.printFileName || '',
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setCart({});
        setShowCart(false);
        setShowUpiModal(false);
        setUpiRefInput('');
        setActiveTab('reorder');
        await loadAllData();
        showToast(`Order ${data.order?.orderId || ''} placed! Delivery PIN: ${data.order?.deliveryPin || '4829'}`);
      } else {
        showToast(data.error || 'Could not place order');
      }
    } catch (_) {
      showToast('Network error while placing order');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (cartList.length === 0) return;
    if (!customer) {
      setShowAuthModal(true);
      showToast('Please sign in with OTP (1234) to place order');
      return;
    }
    if (paymentMethod === 'UPI QR / App Pay') {
      setShowUpiModal(true);
      return;
    }
    await submitOrderToBackend('Cash / UPI on Delivery', 'COD');
  };

  const handlePrintFileUpload = async (file) => {
    if (!file) return;
    setUploadingPrint(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(`${API_BASE}/api/v1/upload`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.ok && data.url) {
        setUploadedPrint({ name: file.name, url: data.url });
        showToast(`Uploaded ${file.name} ready for print!`);
      }
    } catch (_) {
      showToast('Upload failed');
    } finally {
      setUploadingPrint(false);
    }
  };

  const renderProductCard = (p) => {
    const id = p.itemId || p._id;
    const qty = cart[id]?.quantity || 0;
    const outOfStock = p.inStock === false || Number(p.stock ?? 10) <= 0;
    const disc = p.mrp > p.price ? Math.round(((p.mrp - p.price) * 100) / p.mrp) : 0;

    return (
      <div key={id} className="cw-prod-card" onClick={() => setSelectedProduct(p)}>
        <div className="cw-prod-img-wrap">
          {disc > 0 && <span className="cw-disc-badge">{disc}% OFF</span>}
          <span className="cw-eta-chip">⚡ {martEtaText.toUpperCase()}</span>
          <img
            src={p.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80'}
            alt={p.name}
            loading="lazy"
          />
        </div>
        <div className="cw-prod-body">
          <div className="cw-prod-title">{p.name}</div>
          <div className="cw-prod-unit">{p.unit || '1 pack'}</div>
          <div className="cw-prod-footer" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="cw-price">₹{p.price}</div>
              {p.mrp > p.price && <div className="cw-mrp">₹{p.mrp}</div>}
            </div>
            {outOfStock ? (
              <span className="cw-oos-btn">Out of stock</span>
            ) : qty > 0 ? (
              <div className="cw-stepper" style={{ background: activeTheme.cta || '#15803D' }}>
                <button type="button" onClick={() => decCart(id)}><Minus size={13} /></button>
                <span>{qty}</span>
                <button type="button" onClick={() => addToCart(p, 'Mart')}><Plus size={13} /></button>
              </div>
            ) : (
              <button
                type="button"
                className="cw-add-btn"
                style={{ borderColor: activeTheme.cta || '#15803D', color: activeTheme.cta || '#15803D' }}
                onClick={() => addToCart(p, 'Mart')}
              >
                ADD
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const openInPagePartnerPortal = (tab = 'login') => {
    setPartnerModalTab(tab);
    setPartnerLoginErr('');
    setPartnerRegDone(false);
    setShowPartnerModal(true);
  };

  const selectPartnerVertical = (roleId, defaultEmail) => {
    setPartnerRole(roleId);
    setPartnerEmail(defaultEmail);
    setPartnerPassword('Partner@2026');
    setPartnerLoginErr('');
  };

  const handlePartnerModalLogin = async (e) => {
    e.preventDefault();
    setPartnerLoginErr('');
    setPartnerLoginBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: partnerEmail.trim().toLowerCase(), password: partnerPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setPartnerLoginErr(data.error || 'Invalid email or password');
        setPartnerLoginBusy(false);
        return;
      }
      if (data.user?.role === 'super_admin') {
        setPartnerLoginErr('Super Admin must sign in via /admin');
        setPartnerLoginBusy(false);
        return;
      }
      localStorage.setItem('winkit_jwt', data.token || '');
      setShowPartnerModal(false);
      if (onPartnerLogin) {
        onPartnerLogin(data.user);
      } else if (onOpenPartnerPortal) {
        onOpenPartnerPortal();
      }
    } catch (_) {
      setPartnerLoginErr(`Cannot reach server on ${API_BASE}`);
    } finally {
      setPartnerLoginBusy(false);
    }
  };

  const handlePartnerModalRegister = async (e) => {
    e.preventDefault();
    if (!partnerRegForm.businessName.trim() || !partnerRegForm.email.trim()) return;
    setPartnerRegBusy(true);
    try {
      await fetch(`${API_BASE}/api/v1/partners/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...partnerRegForm, vertical: partnerRegBizType }),
      });
    } catch (_) {
      // Fallback to instant sandbox onboarding if offline
    } finally {
      setPartnerRegBusy(false);
      setPartnerRegDone(true);
    }
  };

  return (
    <div className="cw-root">
      {/* Top Corporate + 8-Min Marquee Strip */}
      <div className="cw-top-strip">
        <div className="lp-container cw-top-strip-inner">
          <div className="cw-marquee-viewport">
            <div className="cw-marquee-track">
              <span>
                ⚡ <strong>Winkit in 8 minutes</strong> •{' '}
                {activeTheme.bannerText || 'NYE Party Store • Mocktails, Ice, Snacks & Party Props till 2 AM'} •{' '}
                <strong>Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</strong>
              </span>
              <span aria-hidden="true">
                ⚡ <strong>Winkit in 8 minutes</strong> •{' '}
                {activeTheme.bannerText || 'NYE Party Store • Mocktails, Ice, Snacks & Party Props till 2 AM'} •{' '}
                <strong>Unit of ABCONE INTERNATIONAL PRIVATE LIMITED</strong>
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
            <button type="button" className="cw-strip-link" onClick={() => openInPagePartnerPortal('login')}>
              Partner with us
            </button>
          </div>
        </div>
      </div>

      {/* Blinkit-Style Single-Row Sticky Navbar (Synced with Admin Hero Theme) */}
      <header
        className="cw-header cw-header-themed"
        style={{
          background: `linear-gradient(135deg, ${activeTheme.gradStart || '#1E293B'} 0%, ${activeTheme.gradEnd || '#0F172A'} 100%)`,
        }}
      >
        <div className="lp-container cw-header-inner">
          {/* Wider Logo + Location */}
          <div className="cw-brand-loc">
            <button
              type="button"
              className="cw-logo-btn cw-logo-lockup"
              onClick={() => {
                setSelectedProduct(null);
                setSeeAllCategory(null);
                setActiveTab('mart');
              }}
            >
              <span className="cw-logo-badge">
                <img src="/winkit_logo.png" alt="Winkit" />
              </span>
              <span className="cw-logo-wordmark">
                <span className="cw-logo-wink">Wink</span>
                <span className="cw-logo-it">it</span>
                <span className="cw-logo-tag">8-MIN DELIVERY</span>
              </span>
            </button>

            <div
              className="cw-loc-wrap"
              onMouseEnter={() => setShowLocMenu(true)}
              onMouseLeave={() => setShowLocMenu(false)}
            >
              <button type="button" className="cw-loc-btn cw-loc-themed" onClick={() => setShowLocMenu((v) => !v)}>
                <MapPin size={16} color="#FDE047" style={{ flexShrink: 0 }} />
                <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                  <div className="cw-loc-eta" style={{ color: '#ffffff' }}>Delivery in {martEtaText}</div>
                  <div className="cw-loc-addr" style={{ color: 'rgba(255,255,255,0.85)' }}>{address}</div>
                </div>
                <ChevronDown size={14} color="rgba(255,255,255,0.9)" style={{ flexShrink: 0 }} />
              </button>

              {showLocMenu && (
                <div className="cw-loc-menu">
                  <div className="cw-loc-menu-head">Current Delivery Location</div>
                  <div style={{ padding: '12px 14px', display: 'grid', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '9px 10px' }}>
                      <MapPin size={15} color={activeTheme.cta || '#15803D'} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.45, wordBreak: 'break-word' }}>
                        {address}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={detectingLoc}
                      className="btn"
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        padding: '10px 12px',
                        fontSize: 12.5,
                        fontWeight: 800,
                        background: activeTheme.cta || '#15803D',
                        color: '#fff',
                        borderRadius: 10,
                      }}
                      onClick={() => {
                        detectBrowserLocation();
                        setShowLocMenu(false);
                      }}
                    >
                      <MapPin size={14} /> {detectingLoc ? 'Detecting GPS...' : 'Detect Current GPS Location'}
                    </button>

                    {savedAddresses.length > 0 && (
                      <div style={{ display: 'grid', gap: 5, borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                        <div style={{ fontSize: 10.5, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Saved Addresses</div>
                        {savedAddresses.slice(0, 3).map((sa) => (
                          <button
                            key={sa.id}
                            type="button"
                            onClick={() => {
                              confirmManualLocation(sa.full);
                              setShowLocMenu(false);
                            }}
                            style={{
                              border: '1px solid #e2e8f0',
                              background: address === sa.full ? `${activeTheme.cta || '#15803D'}12` : '#fff',
                              borderRadius: 9,
                              padding: '7px 9px',
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            <div style={{ fontSize: 11, fontWeight: 900, color: activeTheme.cta || '#15803D' }}>{sa.label}</div>
                            <div style={{ fontSize: 11.5, color: '#334155', lineHeight: 1.35, wordBreak: 'break-word' }}>{sa.full}</div>
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      className="btn"
                      style={{
                        width: '100%',
                        justifyContent: 'center',
                        padding: '8px 12px',
                        fontSize: 12,
                        fontWeight: 800,
                        borderColor: '#cbd5e1',
                        color: '#0f172a',
                      }}
                      onClick={() => {
                        setAddrArea(address);
                        setShowLocMenu(false);
                        setShowAddrModal(true);
                      }}
                    >
                      <Plus size={14} /> Add / Edit Address
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Inline Navigation Links inside Navbar */}
          <nav className="cw-inline-nav">
            {[
              { id: 'mart', label: 'Mart', icon: Zap },
              { id: 'food', label: 'Food', icon: UtensilsCrossed },
              { id: 'print', label: 'Print', icon: Printer },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => { setActiveTab(tab.id); setSelectedProduct(null); setSeeAllCategory(null); setShowProfileMenu(false); }}
                  className={`cw-inline-link cw-inline-link-themed ${active ? 'active' : ''}`}
                  style={
                    active
                      ? { color: '#ffffff', borderBottomColor: '#FDE047' }
                      : undefined
                  }
                >
                  <span className="cw-nav-icon-badge" style={active ? { background: 'rgba(253, 224, 71, 0.2)' } : undefined}>
                    <Icon size={14} color={active ? '#FDE047' : 'rgba(255,255,255,0.9)'} />
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Search Bar */}
          <div className="cw-search-wrap cw-search-compact">
            <Search size={16} color={activeTheme.cta || '#15803D'} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search "milk", "biryani"...'
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} className="cw-clear-btn">
                <X size={15} />
              </button>
            )}
          </div>

          {/* Account + Cart */}
          <div className="cw-header-actions">
            {customer ? (
              <div
                className="cw-profile-wrap"
                onMouseEnter={() => setShowProfileMenu(true)}
                onMouseLeave={() => setShowProfileMenu(false)}
              >
                <button
                  type="button"
                  className="cw-glass-btn cw-profile-trigger"
                  onClick={() => setShowProfileMenu((v) => !v)}
                  title="Profile & Orders"
                >
                  <span className="cw-avatar-dot">
                    {(customer.name || customer.phone || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="cw-profile-name">
                    {customer.name || customer.phone}
                  </span>
                  <ChevronDown size={14} className="cw-profile-chevron" />
                </button>

                {showProfileMenu && (
                  <>
                    <div className="cw-profile-backdrop" onClick={() => setShowProfileMenu(false)} />
                    <div className="cw-profile-menu">
                      <div className="cw-profile-head">
                        <div className="cw-profile-avatar-lg" style={{ background: activeTheme.cta || '#15803D' }}>
                          {(customer.name || customer.phone || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 900, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {customer.name || 'Winkit Customer'}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 700 }}>
                            {customer.phone || 'Verified Account'}
                          </div>
                          {customer.email && (
                            <div style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {customer.email}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="cw-profile-items">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('reorder');
                            setShowProfileMenu(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <Package size={15} color={activeTheme.cta || '#15803D'} />
                          <span>My Orders &amp; Live Tracking</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowProfileMenu(false);
                            setShowAddrModal(true);
                          }}
                        >
                          <MapPin size={15} color="#0284c7" />
                          <span>Saved Delivery Address</span>
                        </button>

                        <button
                          type="button"
                          className="cw-profile-logout"
                          onClick={() => {
                            localStorage.removeItem('winkit_customer_user');
                            localStorage.removeItem('winkit_customer_token');
                            setCustomer(null);
                            setShowProfileMenu(false);
                            if (activeTab === 'reorder') setActiveTab('mart');
                            showToast('Logged out');
                          }}
                        >
                          <LogOut size={15} />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button type="button" className="cw-glass-btn" onClick={() => setShowAuthModal(true)}>
                <User size={15} /> Login
              </button>
            )}

            <button
              type="button"
              className="cw-cart-btn"
              style={{ background: activeTheme.cta || '#15803D' }}
              onClick={() => setShowCart(true)}
            >
              <ShoppingCart size={16} />
              <span>{cartCount > 0 ? `${cartCount} • ₹${grandTotal}` : 'My Cart'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Width Seamless Hero + Dynamic SDUI Blocks (Per Tab & Sub-Tab) */}
      {!selectedProduct && !seeAllCategory && !loading && sdui && ['mart', 'food', 'print'].includes(activeTab) && !q && (() => {
        const curSub = activeTab === 'food' ? foodSubTab : activeTab === 'mart' ? martSubTab : 'All';
        const customList = Array.isArray(effectiveSdui?.custom_sections)
          ? effectiveSdui.custom_sections.filter(
              (sec) =>
                sec.active !== false &&
                ((sec.tab || '').toLowerCase() === activeTab || (sec.tab || '').toLowerCase() === 'all') &&
                (sec.subTab || 'All').toLowerCase() === curSub.toLowerCase()
            )
          : [];
        if (customList.length > 0) {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '14px 16px', background: `linear-gradient(180deg, ${activeTheme.gradEnd || '#0F172A'} 0%, ${activeTheme.gradStart || '#1E293B'} 100%)` }}>
              {customList.map((sec) => (
                <div
                  key={sec.id}
                  style={{
                    maxWidth: 1220,
                    width: '100%',
                    margin: '0 auto',
                    padding: '4px 0',
                    background: sec.bgImageUrl ? `url(${sec.bgImageUrl.startsWith('/') ? `${API_BASE}${sec.bgImageUrl}` : sec.bgImageUrl}) center/cover` : 'transparent',
                    color: sec.textColor || '#FFFFFF',
                    borderRadius: sec.bgImageUrl ? (sec.radius || 16) : 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: sec.gap || 10,
                  }}
                >
                  {sec.showHeader && (() => {
                    const heroBg = sec.heroMediaUrl
                      ? (sec.heroMediaUrl.startsWith('/') ? `${API_BASE}${sec.heroMediaUrl}` : sec.heroMediaUrl)
                      : '';
                    return (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '12px 14px',
                        borderRadius: 12,
                        minHeight: heroBg ? 78 : undefined,
                        background: heroBg
                          ? `url(${heroBg}) center/cover`
                          : 'rgba(255,255,255,0.12)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{sec.heroTitle}</span>
                          {sec.showTimer && <span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: '#f59e0b', color: '#111827' }}>LIVE</span>}
                        </div>
                        {sec.heroSubtitle && <div style={{ fontSize: 12.5, opacity: 0.9, marginTop: 2 }}>{sec.heroSubtitle}</div>}
                      </div>
                      {!heroBg && <span style={{ fontSize: 28 }}>{sec.heroEmoji}</span>}
                    </div>
                    );
                  })()}
                  {sec.showStrip && sec.stripText && (
                    <div style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(15,23,42,0.55)', color: '#fff', fontSize: 12.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>{sec.stripEmoji}</span>
                      <span>{sec.stripText}</span>
                    </div>
                  )}
                  {sec.showSlots !== false && Array.isArray(sec.slots) && sec.slots.length > 0 && (
                    <div
                      style={
                        sec.widgetType === 'horizontal_slider'
                          ? { display: 'flex', gap: sec.gap || 10, overflowX: 'auto', paddingBottom: 4 }
                          : {
                              display: 'grid',
                              gridTemplateColumns:
                                sec.widgetType === 'spotlight_banner'
                                  ? '1fr'
                                  : sec.widgetType === 'story_3_col'
                                  ? 'repeat(3, minmax(0, 1fr))'
                                  : sec.widgetType === 'split_2_col'
                                  ? 'repeat(2, minmax(0, 1fr))'
                                  : `repeat(${sec.columns || 2}, minmax(0, 1fr))`,
                              gap: sec.gap || 10,
                            }
                      }
                    >
                      {sec.slots.map((sl, idx) => {
                        const imgs = Array.isArray(sl.images) && sl.images.length > 0
                          ? sl.images
                          : (sl.imageUrl ? [sl.imageUrl] : []);
                        const activeImg = imgs.length > 0 ? imgs[bentoTick % imgs.length] : '';
                        const isLight = sec.cardStyle === 'light';
                        const isTinted = sec.cardStyle === 'tinted';
                        return (
                        <div
                          key={sl.id || idx}
                          onClick={() => {
                            const act = (sl.action || '').trim();
                            if (act.startsWith('subtab:')) {
                              const target = act.slice(7);
                              if (activeTab === 'food') setFoodSubTab(target);
                              else setMartSubTab(target);
                            }
                          }}
                          style={{
                            minWidth: sec.widgetType === 'horizontal_slider' ? 180 : undefined,
                            gridColumn: sec.widgetType === 'horizontal_slider' ? undefined : `span ${Math.min(sl.colSpan || 1, sec.columns || 2)}`,
                            minHeight: sec.minHeight || 108,
                            borderRadius: Math.max(8, (sec.radius || 16) - 2),
                            padding: 12,
                            background: isLight ? 'rgba(255,255,255,0.95)' : (isTinted ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.24)'),
                            color: isLight ? '#0f172a' : (sec.textColor || '#ffffff'),
                            textAlign: sec.textAlign === 'center' ? 'center' : 'left',
                            border: isLight ? '1px solid rgba(15,23,42,0.08)' : '1px solid rgba(255,255,255,0.16)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            cursor: 'pointer',
                          }}
                        >
                          <div>
                            {sl.badge && (
                              <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, fontSize: 10.5, fontWeight: 800, background: sl.badgeBg || '#10B981', color: sl.badgeText || '#052E16', marginBottom: 4 }}>
                                {sl.badge}
                              </span>
                            )}
                            <div style={{ fontSize: 14, fontWeight: 700 }}>{sl.title}</div>
                            {sl.subtitle && <div style={{ fontSize: 11.5, opacity: 0.8 }}>{sl.subtitle}</div>}
                          </div>
                          {activeImg ? (
                            <img src={activeImg.startsWith('/') ? `${API_BASE}${activeImg}` : activeImg} alt={sl.title} style={{ width: '100%', height: 76, objectFit: 'cover', borderRadius: 8, marginTop: 8, transition: 'opacity 0.35s ease' }} />
                          ) : (
                            <div style={{ fontSize: 26, textAlign: sec.textAlign === 'center' ? 'center' : 'right' }}>{sl.emoji}</div>
                          )}
                        </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        }
        return (
        <section
          className="cw-festive-hero cw-festive-hero-full"
          style={{
            background: `linear-gradient(180deg, ${activeTheme.gradEnd || '#0F172A'} 0%, ${activeTheme.gradStart || '#1E293B'} 100%)`,
          }}
        >
          <div className="cw-hero-banner-row">
            <div className="cw-hero-banner-card">
              <span className="cw-hero-emoji">{festive.heroLeftEmoji || '✨'}</span>
              <div>
                <div className="cw-hero-title">{festive.heroTitle || activeTheme.name || 'WINKIT LIVE STORE'}</div>
                <div className="cw-hero-sub">{festive.heroSubtitle || activeTheme.bannerText || '8-Min Delivery'}</div>
              </div>
              <span className="cw-hero-emoji">{festive.heroRightEmoji || '🎁'}</span>
            </div>
            <div className="cw-reward-strip">
              <span>{festive.rewardEmoji || '🎁'}</span>
              <span>{festive.rewardText || 'FREE rewards on festive orders'}</span>
              <ChevronRight size={16} />
            </div>
          </div>

          {festive.cardStyle !== 'banner_only' && (
            <div className="cw-bento-grid">
              {festive.cardStyle !== 'grid_4' && (
                <div
                  className="cw-bento-left"
                  onClick={() => {
                    if (activeTab === 'mart') setMartSubTab('Gifting');
                  }}
                >
                  <div className="cw-bento-left-head">{festive.leftHeadline || 'Festive Specials\nStarting at ₹69'}</div>
                  <span className="cw-bento-price" style={{ background: activeTheme.cta || '#15803D' }}>
                    {festive.leftPrice || '₹89'}
                  </span>
                  <div className="cw-bento-left-title">{festive.leftTitle || 'Festive Combo'}</div>
                  <img
                    src={
                      Array.isArray(festive.leftImages) && festive.leftImages.length > 0
                        ? festive.leftImages[bentoTick % festive.leftImages.length]
                        : festive.leftImageUrl || 'https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?auto=format&fit=crop&w=400&q=80'
                    }
                    alt="Hero"
                    style={{ transition: 'opacity 0.45s ease' }}
                  />
                </div>
              )}
              <div className="cw-bento-minis">
                {(festive.miniCards || []).map((mc, i) => {
                  const imgs = Array.isArray(mc.images) && mc.images.length > 0 ? mc.images : [mc.imageUrl];
                  const activeImg = imgs[(bentoTick + i) % imgs.length] || mc.imageUrl;
                  return (
                    <div
                      key={i}
                      className="cw-bento-mini"
                      onClick={() => {
                        if (activeTab === 'mart') setMartSubTab('All');
                      }}
                    >
                      <span className="cw-mini-pill">
                        {mc.prefix} <strong style={{ color: activeTheme.cta || '#15803D' }}>{mc.highlight}</strong>
                      </span>
                      <div className="cw-mini-title">{mc.title}</div>
                      <img src={activeImg} alt={mc.title} style={{ transition: 'opacity 0.45s ease' }} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
        );
      })()}

      {/* Full-Page Blinkit-Style Product Detail View */}
      {selectedProduct && (
        <BlinkitProductDetailPage
          product={selectedProduct}
          catalog={catalog}
          cart={cart}
          etaText={martEtaText}
          accentColor={activeTheme.cta || '#0c831f'}
          onBack={() => setSelectedProduct(null)}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          onAddToCart={addToCart}
          onDecCart={decCart}
        />
      )}

      {/* Full-Page Blinkit-Style See All / Category Listing View */}
      {!selectedProduct && seeAllCategory && (
        <BlinkitCategoryListingPage
          initialCategory={seeAllCategory}
          verticalType={activeTab === 'food' || activeTab === 'print' ? activeTab : 'mart'}
          catalog={catalog}
          cart={cart}
          etaText={activeTab === 'food' ? '22 mins' : activeTab === 'print' ? printEtaText : martEtaText}
          accentColor={activeTab === 'food' ? '#E23744' : activeTab === 'print' ? '#1D4ED8' : (activeTheme.cta || '#0c831f')}
          onBack={() => setSeeAllCategory(null)}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          onAddToCart={addToCart}
          onDecCart={decCart}
        />
      )}

      {/* Main Storefront Content */}
      {!selectedProduct && !seeAllCategory && (
        <main className="lp-container cw-main">
        {loading ? (
          <div style={{ display: 'grid', gap: 18 }}>
            <div className="cw-shimmer-hero" />
            <div className="cw-prod-grid">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="cw-shimmer-card">
                  <div className="cw-shimmer-img" />
                  <div className="cw-shimmer-line" style={{ width: '80%' }} />
                  <div className="cw-shimmer-line" style={{ width: '50%' }} />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* MART VIEW (Blinkit.com Style + Admin Festive Bento) */}
        {!loading && activeTab === 'mart' && (
          <>

            {/* Dynamic Mart Sub-Tabs */}
            <div className="cw-subtabs-row">
              {martSubTabs.map((st) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setMartSubTab(st.label)}
                  className={`cw-subtab-pill ${martSubTab === st.label ? 'active' : ''}`}
                  style={martSubTab === st.label ? { background: activeTheme.cta || '#15803D', color: '#fff', borderColor: activeTheme.cta || '#15803D' } : undefined}
                >
                  <span>{st.emoji}</span>
                  <span>{st.label}</span>
                </button>
              ))}
            </div>

            {/* Season's Best Carousel / Strip */}
            {festive.showSeasonSection !== false && !q && filteredMart.length > 0 && (
              <section className="cw-aisle-section">
                <div className="cw-aisle-head">
                  <h2>{festive.seasonTitle || "The Season's Best"}</h2>
                  <button type="button" className="cw-see-all" onClick={() => setSeeAllCategory('All')}>
                    See All <ChevronRight size={15} />
                  </button>
                </div>
                <div className="cw-prod-grid">
                  {filteredMart.slice(0, 6).map(renderProductCard)}
                </div>
              </section>
            )}

            {/* Category-wise Blinkit Aisles */}
            {martByCategory.length === 0 ? (
              <div className="card" style={{ padding: 36, textAlign: 'center', color: '#64748b' }}>
                No Mart products match "{searchQuery || martSubTab}".
              </div>
            ) : (
              martByCategory.map(([catName, items]) => (
                <section key={catName} className="cw-aisle-section">
                  <div className="cw-aisle-head">
                    <h2>{catName}</h2>
                    <button type="button" className="cw-see-all" onClick={() => setSeeAllCategory(catName)}>
                      See All ({items.length}) <ChevronRight size={15} />
                    </button>
                  </div>
                  <div className="cw-prod-grid">{items.map(renderProductCard)}</div>
                </section>
              ))
            )}
          </>
        )}

        {/* FOOD VIEW (Zomato.com Style) */}
        {!loading && activeTab === 'food' && (
          <>
            {/* Food Sub-Tabs + Pure Veg Filter */}
            <div className="cw-subtabs-row" style={{ alignItems: 'center' }}>
              <button
                type="button"
                className={`cw-veg-btn ${pureVegOnly ? 'active' : ''}`}
                style={{
                  borderColor: pureVegOnly ? '#15803D' : '#cbd5e1',
                  background: pureVegOnly ? '#15803D' : '#ffffff',
                  color: pureVegOnly ? '#ffffff' : '#0f172a',
                }}
                onClick={() => setPureVegOnly((v) => !v)}
              >
                <Leaf size={14} /> Pure Veg {pureVegOnly ? 'ON' : ''}
              </button>
              {foodSubTabs.map((st) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setFoodSubTab(st.label)}
                  className={`cw-subtab-pill ${foodSubTab === st.label ? 'active' : ''}`}
                  style={foodSubTab === st.label ? { background: '#E23744', color: '#fff', borderColor: '#E23744' } : undefined}
                >
                  <span>{st.emoji}</span>
                  <span>{st.label}</span>
                </button>
              ))}
            </div>

            <div className="cw-aisle-head" style={{ marginBottom: 14 }}>
              <h2>Restaurants Delivering to You ({filteredRestaurants.length})</h2>
              <button type="button" className="cw-see-all" style={{ color: '#E23744' }} onClick={() => setSeeAllCategory('All')}>
                See All Dishes <ChevronRight size={15} />
              </button>
            </div>

            {filteredRestaurants.length === 0 ? (
              <div className="card" style={{ padding: 36, textAlign: 'center', color: '#64748b' }}>
                No restaurants match your current filters.
              </div>
            ) : (
              <div className="cw-resto-grid">
                {filteredRestaurants.map((r) => (
                  <div
                    key={r.storeId}
                    className="cw-resto-card"
                    onClick={() => {
                      setSelectedResto(r);
                      setMenuSearch('');
                    }}
                  >
                    <div className="cw-resto-img">
                      <img src={r.imageUrl} alt={r.name} loading="lazy" />
                      <span className="cw-resto-offer">FLAT ₹100 OFF ABOVE ₹299</span>
                      <span className="cw-resto-eta">{r.eta || '22 mins'}</span>
                    </div>
                    <div className="cw-resto-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <h3>{r.name}</h3>
                        <span className="cw-rating-pill">
                          {r.rating || 4.6} <Star size={11} fill="#fff" />
                        </span>
                      </div>
                      <div className="cw-resto-cat">{r.category || 'North Indian, Biryani, Fast Food'}</div>
                      <div className="cw-resto-meta">
                        <span>{r.dishes.length} dishes on menu</span>
                        <span style={{ color: '#E23744', fontWeight: 800 }}>View Menu →</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* REORDER & LIVE ORDER TRACKING VIEW (Only when Logged In) */}
        {!loading && activeTab === 'reorder' && (
          <section>
            {!customer ? (
              <div className="card" style={{ padding: 40, textAlign: 'center', maxWidth: 480, margin: '24px auto' }}>
                <User size={42} color="#15803D" style={{ margin: '0 auto 10px' }} />
                <h2 style={{ fontSize: 20, fontWeight: 900 }}>Sign in to Track &amp; Reorder</h2>
                <p style={{ color: '#64748b', fontSize: 13.5, margin: '6px 0 18px' }}>
                  Login with your mobile number to see your past orders, delivery PIN &amp; live rider tracking.
                </p>
                <button type="button" className="btn btn-green" onClick={() => setShowAuthModal(true)}>
                  Login with OTP
                </button>
              </div>
            ) : (
              <>
                <div className="cw-aisle-head" style={{ marginBottom: 16 }}>
                  <h2>Your Orders &amp; Live Tracking</h2>
                  <button type="button" className="btn" onClick={loadAllData}>
                    Refresh Status
                  </button>
                </div>
                {(() => {
                  const custOrders = orders.filter((o) => {
                    const cn = String(o.customerName || '').trim().toLowerCase();
                    const cp = String(o.customerPhone || '').replace(/\D/g, '').slice(-10);
                    const uname = String(customer.name || '').trim().toLowerCase();
                    const uphone = String(customer.phone || '').replace(/\D/g, '').slice(-10);
                    if (uphone && cp) return cp === uphone;
                    return uname && cn === uname;
                  });
                  const visibleOrders = custOrders;
                  if (visibleOrders.length === 0) {
                    return (
                      <div className="card" style={{ padding: 36, textAlign: 'center', color: '#64748b' }}>
                        No orders yet. Add items from Mart, Food, or Print to place your first order!
                      </div>
                    );
                  }
                  return (
                    <div style={{ display: 'grid', gap: 14 }}>
                      {visibleOrders.slice(0, 15).map((o) => {
                        const steps = ['Placed', 'Accepted', 'Preparing', 'Ready', 'PickedUp', 'Delivered'];
                        const curIdx = Math.max(0, steps.indexOf(o.status));
                        return (
                          <div key={o.orderId} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <strong style={{ fontSize: 16 }}>{o.orderId}</strong>
                                  <span className="pill pill-green">{o.vertical}</span>
                                  <span className="pill pill-blue">{o.status}</span>
                                </div>
                                <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                                  {o.storeName} • {o.itemsSummary}
                                </div>
                                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                  Drop: {o.dropAddress} {o.riderName ? `• Rider: ${o.riderName}` : ''} • PIN: <strong>{o.deliveryPin || '4829'}</strong>
                                </div>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 18, fontWeight: 900 }}>₹{o.total}</div>
                                <div style={{ fontSize: 11.5, color: '#15803D', fontWeight: 700 }}>{o.paymentMethod || 'Paid'}</div>
                              </div>
                            </div>
                            <div className="cw-track-steps">
                              {steps.map((st, idx) => (
                                <div key={st} className={`cw-track-step ${idx <= curIdx ? 'done' : ''}`}>
                                  <div className="cw-track-dot" />
                                  <span>{st}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </>
            )}
          </section>
        )}

        {/* PRINT VIEW (Blinkit Print Store) */}
        {!loading && activeTab === 'print' && (
          <section>
            <div className="card" style={{ marginBottom: 22 }}>
              <h3 style={{ fontWeight: 900, fontSize: 17, marginBottom: 12 }}>Upload Custom Document / Photo</h3>
              <div className="cw-print-upload-grid">
                <label className="cw-upload-dropzone">
                  <UploadCloud size={26} color="#1D4ED8" />
                  <div style={{ fontWeight: 800, fontSize: 13.5, marginTop: 6 }}>
                    {uploadingPrint ? 'Uploading...' : uploadedPrint ? `Uploaded: ${uploadedPrint.name}` : 'Click to Upload PDF, PNG or JPG'}
                  </div>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handlePrintFileUpload(e.target.files?.[0])}
                  />
                </label>

                <div style={{ display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className={`btn ${printMode === 'bw' ? 'btn-primary' : ''}`}
                      onClick={() => setPrintMode('bw')}
                    >
                      B&amp;W Print (₹3/page)
                    </button>
                    <button
                      type="button"
                      className={`btn ${printMode === 'color' ? 'btn-primary' : ''}`}
                      onClick={() => setPrintMode('color')}
                    >
                      Color Print (₹10/page)
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700 }}>Copies:</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className="input"
                      style={{ width: 90 }}
                      value={printCopies}
                      onChange={(e) => setPrintCopies(Math.max(1, Number(e.target.value) || 1))}
                    />
                    <button
                      type="button"
                      className="btn btn-green"
                      onClick={() => {
                        if (!uploadedPrint) {
                          showToast('Please upload a file first');
                          return;
                        }
                        const unitPrice = printMode === 'color' ? 10 : 3;
                        addToCart(
                          {
                            itemId: `custom_print_${Date.now()}`,
                            name: `Print: ${uploadedPrint.name}`,
                            unit: `${printMode.toUpperCase()} • ${printCopies} copies`,
                            price: unitPrice * printCopies,
                            mrp: unitPrice * printCopies,
                            imageUrl: uploadedPrint.url,
                            storeId: 'st_print1',
                          },
                          'Print',
                          'st_print1',
                          { printFileUrl: uploadedPrint.url, printFileName: uploadedPrint.name },
                        );
                        setShowCart(true);
                      }}
                    >
                      Add Print Job to Cart →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {printTemplates.length > 0 && (
              <>
                <div className="cw-aisle-head" style={{ marginBottom: 12 }}>
                  <h2>Print Templates &amp; Activity Sheets</h2>
                  <button type="button" className="cw-see-all" style={{ color: '#1D4ED8' }} onClick={() => setSeeAllCategory('All')}>
                    See All ({printTemplates.length}) <ChevronRight size={15} />
                  </button>
                </div>
                <div className="cw-prod-grid">
                  {printTemplates.map((p) => {
                    const id = p.itemId || p._id;
                    const qty = cart[id]?.quantity || 0;
                    return (
                      <div key={id} className="cw-prod-card">
                        <div className="cw-prod-img-wrap">
                          <span className="cw-eta-chip">🖨️ {printEtaText.toUpperCase()}</span>
                          <img src={p.imageUrl} alt={p.name} loading="lazy" />
                        </div>
                        <div className="cw-prod-body">
                          <div className="cw-prod-title">{p.name}</div>
                          <div className="cw-prod-unit">{p.unit || 'Pack'}</div>
                          <div className="cw-prod-footer">
                            <div className="cw-price">₹{p.price}</div>
                            {qty > 0 ? (
                              <div className="cw-stepper" style={{ background: '#1D4ED8' }}>
                                <button type="button" onClick={() => decCart(id)}><Minus size={13} /></button>
                                <span>{qty}</span>
                                <button type="button" onClick={() => addToCart(p, 'Print', 'st_print1')}><Plus size={13} /></button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="cw-add-btn"
                                style={{ borderColor: '#1D4ED8', color: '#1D4ED8' }}
                                onClick={() => addToCart(p, 'Print', 'st_print1')}
                              >
                                ADD
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}
        </main>
      )}

      {/* Clean Blinkit-style Storefront Footer */}
      <footer className="cw-footer">
        <div className="lp-container">
          <div className="cw-footer-grid">
            {/* Brand & Company */}
            <div className="cw-footer-brand">
              <img
                src="/winkit_logo_horizontal.png"
                alt="Winkit"
                className="cw-footer-logo"
              />
              <p className="cw-footer-desc">
                Ultra-fast 8-minute grocery &amp; essentials, hot restaurant food, and instant document printing delivered right to your doorstep.
              </p>
              <div className="cw-footer-unit">
                A Unit of <strong>ABCONE INTERNATIONAL PRIVATE LIMITED</strong>
              </div>
            </div>

            {/* Explore Verticals */}
            <div className="cw-footer-col">
              <h4>Explore Winkit</h4>
              <ul>
                <li>
                  <button type="button" onClick={() => { setActiveTab('mart'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    8-Min Mart
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => { setActiveTab('food'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    Hot Food Delivery
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => { setActiveTab('print'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    Instant Print Hub
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => { setActiveTab('reorder'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    Track &amp; Reorder
                  </button>
                </li>
              </ul>
            </div>

            {/* Partners & Legal */}
            <div className="cw-footer-col">
              <h4>Partners &amp; Policies</h4>
              <ul>
                <li>
                  <button type="button" onClick={() => openInPagePartnerPortal('login')}>
                    Partner Sign In
                  </button>
                </li>
                <li>
                  <a href="/privacypolicy">Privacy Policy</a>
                </li>
                <li>
                  <a href="/useraccountdelete">Delete Account</a>
                </li>
              </ul>
            </div>

            {/* Download Apps */}
            <div className="cw-footer-col">
              <h4>Download Our Apps</h4>
              <p className="cw-footer-app-note">
                Order in seconds or deliver with Winkit on Android.
              </p>
              <div className="cw-app-links">
                <a
                  href="https://play.google.com/store/apps/details?id=com.winkit.online&pcampaignid=web_share"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cw-play-btn"
                >
                  <svg className="cw-play-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#34A853" d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1L12.9 12 3.7 2.2l-.1.1z" />
                    <path fill="#FBBC05" d="M16 15.1l-3.1-3.1 3.1-3.1 3.5 2c1 .6 1 1.6 0 2.2l-3.5 2z" />
                    <path fill="#EA4335" d="M16 15.1L12.9 12 3.6 21.7c.4.4 1.1.5 1.9 0l10.5-6.6z" />
                    <path fill="#4285F4" d="M16 8.9L5.5 2.3c-.8-.5-1.5-.4-1.9 0L12.9 12 16 8.9z" />
                  </svg>
                  <span className="cw-play-text">
                    <small>GET IT ON Google Play</small>
                    <strong>Winkit Customer App</strong>
                  </span>
                </a>

                <a
                  href="https://play.google.com/store/apps/details?id=com.winkitrider.mart"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cw-play-btn cw-play-btn-rider"
                >
                  <svg className="cw-play-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#34A853" d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1L12.9 12 3.7 2.2l-.1.1z" />
                    <path fill="#FBBC05" d="M16 15.1l-3.1-3.1 3.1-3.1 3.5 2c1 .6 1 1.6 0 2.2l-3.5 2z" />
                    <path fill="#EA4335" d="M16 15.1L12.9 12 3.6 21.7c.4.4 1.1.5 1.9 0l10.5-6.6z" />
                    <path fill="#4285F4" d="M16 8.9L5.5 2.3c-.8-.5-1.5-.4-1.9 0L12.9 12 16 8.9z" />
                  </svg>
                  <span className="cw-play-text">
                    <small>GET IT ON Google Play</small>
                    <strong>Winkit Delivery Partner App</strong>
                  </span>
                </a>
              </div>
            </div>
          </div>

          <div className="cw-footer-bottom">
            <span>© {new Date().getFullYear()} ABCONE INTERNATIONAL PRIVATE LIMITED. All rights reserved.</span>
            <span>NIMS University Campus &amp; Jaipur • 8-Min Mart • Hot Food • Print</span>
          </div>
        </div>
      </footer>

      {/* Restaurant Menu Modal */}
      {selectedResto && (
        <div className="modal-bg" onClick={() => setSelectedResto(null)}>
          <div className="card cw-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 900 }}>{selectedResto.name}</h2>
                <div style={{ fontSize: 13, color: '#475569' }}>
                  {selectedResto.category} • {selectedResto.eta || '22 mins'} • ★ {selectedResto.rating || 4.6}
                </div>
              </div>
              <button type="button" className="btn" onClick={() => setSelectedResto(null)}><X size={16} /></button>
            </div>

            <input
              className="input"
              placeholder="Search dishes in menu..."
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              style={{ marginBottom: 14 }}
            />

            <div style={{ maxHeight: '58vh', overflowY: 'auto', display: 'grid', gap: 12 }}>
              {selectedResto.dishes
                .filter((d) => (!pureVegOnly || d.veg !== false) && (!menuSearch.trim() || String(d.name || '').toLowerCase().includes(menuSearch.trim().toLowerCase())))
                .map((d) => {
                  const id = d.itemId || d._id;
                  const qty = cart[id]?.quantity || 0;
                  return (
                    <div key={id} className="cw-dish-row">
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ color: d.veg !== false ? '#15803D' : '#DC2626', fontSize: 12 }}>●</span>
                          <strong style={{ fontSize: 14.5 }}>{d.name}</strong>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 800, marginTop: 3 }}>₹{d.price}</div>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{d.subCategory || d.category || 'Chef Special'}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                        <img src={d.imageUrl} alt={d.name} style={{ width: 82, height: 68, borderRadius: 10, objectFit: 'cover' }} />
                        {qty > 0 ? (
                          <div className="cw-stepper" style={{ background: '#E23744' }}>
                            <button type="button" onClick={() => decCart(id)}><Minus size={13} /></button>
                            <span>{qty}</span>
                            <button type="button" onClick={() => addToCart(d, 'Food', selectedResto.storeId)}><Plus size={13} /></button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="cw-add-btn"
                            style={{ borderColor: '#E23744', color: '#E23744' }}
                            onClick={() => addToCart(d, 'Food', selectedResto.storeId)}
                          >
                            ADD
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart & Checkout Drawer */}
      {showCart && (
        <div className="cw-drawer-bg" onClick={() => setShowCart(false)}>
          <div className="cw-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              className="cw-drawer-head"
              style={{
                background: `linear-gradient(135deg, ${activeTheme.gradStart || '#1E293B'} 0%, ${activeTheme.gradEnd || '#0F172A'} 100%)`,
                color: '#fff',
                borderBottom: 'none',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#fff' }}>My Cart ({cartCount})</h3>
                <div style={{ fontSize: 11.5, color: '#e2e8f0', fontWeight: 700, marginTop: 2 }}>
                  ⚡ Delivery in {martEtaText} • {address.split(',')[0]}
                </div>
              </div>
              <button type="button" className="cw-modal-close" onClick={() => setShowCart(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            {cartList.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
                <ShoppingCart size={44} style={{ margin: '0 auto 12px', opacity: 0.35 }} />
                <div style={{ fontWeight: 900, fontSize: 16, color: '#0f172a' }}>Your cart is empty</div>
                <p style={{ fontSize: 12.5, marginTop: 5 }}>Add groceries, dishes or print jobs to continue.</p>
              </div>
            ) : (
              <>
                <div
                  className="cw-free-bar"
                  style={{
                    background: itemTotal >= freeThreshold ? '#dcfce7' : `${activeTheme.cta || '#15803D'}14`,
                    color: activeTheme.cta || '#15803D',
                  }}
                >
                  {itemTotal >= freeThreshold
                    ? '🎉 Yay! You unlocked FREE delivery on this order!'
                    : `Add ₹${freeThreshold - itemTotal} more to unlock FREE delivery`}
                </div>
                <div className="cw-drawer-items">
                  {cartList.map((c) => (
                    <div key={c.id} className="cw-cart-item cw-cart-item-card">
                      {c.imageUrl && <img src={c.imageUrl} alt={c.title} />}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{c.title}</div>
                        <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                          {c.subtitle} • <strong style={{ color: '#0f172a' }}>₹{c.price * c.quantity}</strong>
                        </div>
                      </div>
                      <div className="cw-stepper" style={{ background: activeTheme.cta || '#15803D' }}>
                        <button type="button" onClick={() => decCart(c.id)}><Minus size={12} /></button>
                        <span>{c.quantity}</span>
                        <button type="button" onClick={() => addToCart({ itemId: c.id, name: c.title, price: c.price, unit: c.subtitle, imageUrl: c.imageUrl }, c.vertical, c.storeId)}><Plus size={12} /></button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupons */}
                <div style={{ padding: '10px 16px', borderTop: '1px solid #f1f5f9', background: '#fff' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 7, display: 'flex', alignItems: 'center', gap: 6, color: '#0f172a' }}>
                    <Ticket size={14} color={activeTheme.cta || '#15803D'} /> Apply Coupon
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {coupons.filter((cp) => cp.active !== false).slice(0, 3).map((cp) => {
                      const active = couponCode === cp.code;
                      return (
                        <button
                          key={cp.code}
                          type="button"
                          className="btn"
                          style={{
                            padding: '5px 11px',
                            fontSize: 11.5,
                            fontWeight: 800,
                            background: active ? (activeTheme.cta || '#15803D') : '#f8fafc',
                            color: active ? '#fff' : '#334155',
                            borderColor: active ? (activeTheme.cta || '#15803D') : '#e2e8f0',
                          }}
                          onClick={() => setCouponCode(active ? '' : cp.code)}
                        >
                          {cp.code}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bill & Payment */}
                <div className="cw-bill-box">
                  <div className="cw-bill-card">
                    <div className="cw-bill-row"><span>Item Total</span><span>₹{itemTotal}</span></div>
                    <div className="cw-bill-row"><span>Delivery Fee</span><span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
                    <div className="cw-bill-row"><span>Platform Fee</span><span>₹{platformFee}</span></div>
                    {discountAmt > 0 && (
                      <div className="cw-bill-row" style={{ color: activeTheme.cta || '#15803D', fontWeight: 800 }}>
                        <span>Coupon ({couponCode})</span><span>-₹{discountAmt}</span>
                      </div>
                    )}
                    <div className="cw-bill-total"><span>Grand Total</span><span>₹{grandTotal}</span></div>
                  </div>

                  <div className="cw-pay-pills">
                    {['UPI QR / App Pay', 'Cash / UPI on Delivery'].map((m) => {
                      const active = paymentMethod === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPaymentMethod(m)}
                          className={`cw-pay-pill ${active ? 'active' : ''}`}
                          style={active ? { borderColor: activeTheme.cta || '#15803D', color: activeTheme.cta || '#15803D', background: `${activeTheme.cta || '#15803D'}12` } : undefined}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={placingOrder}
                    className="btn"
                    style={{
                      width: '100%',
                      justifyContent: 'center',
                      marginTop: 12,
                      padding: '13px 16px',
                      fontSize: 14.5,
                      fontWeight: 900,
                      background: activeTheme.cta || '#15803D',
                      color: '#fff',
                      borderRadius: 12,
                      boxShadow: '0 8px 20px rgba(15, 23, 42, 0.16)',
                    }}
                    onClick={handlePlaceOrder}
                  >
                    {placingOrder ? 'Placing Order...' : `Place Order • ₹${grandTotal}`} <ArrowRight size={15} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Blinkit-style Location Permission Gate (First Visit) */}
      {!locationReady && (
        <div className="cw-loc-gate-bg">
          <div className="card cw-loc-gate-card">
            <img src="/winkit_logo_horizontal.png" alt="Winkit" style={{ height: 40, marginBottom: 14 }} />
            <h2 style={{ fontSize: 21, fontWeight: 900, marginBottom: 6 }}>Welcome to Winkit</h2>
            <p style={{ fontSize: 13.5, color: '#475569', marginBottom: 16, lineHeight: 1.55 }}>
              Please allow location access or choose your delivery area to see live 8-minute Mart products, Food kitchens &amp; Print hubs near you.
            </p>
            {locError && (
              <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 9, borderRadius: 10, fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
                {locError}
              </div>
            )}
            <button
              type="button"
              disabled={detectingLoc}
              className="btn btn-green"
              style={{ width: '100%', justifyContent: 'center', padding: '12px 16px', fontSize: 14, marginBottom: 12 }}
              onClick={detectBrowserLocation}
            >
              <MapPin size={16} /> {detectingLoc ? 'Detecting GPS location...' : 'Detect My Location'}
            </button>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#64748b', margin: '6px 0 8px' }}>OR SELECT DELIVERY AREA</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {[
                'NIMS University Campus, Jaipur 303121',
                '352 Gurunanakpura, Tilak Nagar, Jaipur',
                'Malviya Nagar, Jaipur 302017',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="btn"
                  style={{ justifyContent: 'space-between', textAlign: 'left', fontSize: 12.5 }}
                  onClick={() => confirmManualLocation(preset)}
                >
                  <span>{preset}</span>
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Address Modal (Theme-Synced Add & Manage Addresses) */}
      {showAddrModal && (
        <div className="modal-bg" onClick={() => setShowAddrModal(false)}>
          <div className="card cw-auth-modal" style={{ width: 450 }} onClick={(e) => e.stopPropagation()}>
            <div
              className="cw-auth-hero-band"
              style={{
                background: `linear-gradient(135deg, ${activeTheme.gradStart || '#1E293B'} 0%, ${activeTheme.gradEnd || '#0F172A'} 100%)`,
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>Add Delivery Address</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#e2e8f0', marginTop: 2 }}>
                  GPS auto-detect or enter house / hostel details
                </div>
              </div>
              <button type="button" className="cw-modal-close" onClick={() => setShowAddrModal(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '18px 22px 22px', display: 'grid', gap: 12 }}>
              <button
                type="button"
                disabled={detectingLoc}
                className="btn"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '10px 14px',
                  fontSize: 13,
                  fontWeight: 800,
                  borderColor: activeTheme.cta || '#15803D',
                  color: activeTheme.cta || '#15803D',
                  background: `${activeTheme.cta || '#15803D'}10`,
                }}
                onClick={async () => {
                  await detectBrowserLocation();
                  const latest = localStorage.getItem('winkit_web_address');
                  if (latest) setAddrArea(latest);
                }}
              >
                <MapPin size={15} /> {detectingLoc ? 'Detecting GPS...' : 'Use Current GPS Location'}
              </button>

              <div>
                <label className="cw-field-lbl">Save Address As</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Home', 'Hostel', 'Work', 'Other'].map((lbl) => {
                    const active = addrLabel === lbl;
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setAddrLabel(lbl)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 800,
                          cursor: 'pointer',
                          border: `1.5px solid ${active ? (activeTheme.cta || '#15803D') : '#cbd5e1'}`,
                          background: active ? (activeTheme.cta || '#15803D') : '#fff',
                          color: active ? '#fff' : '#475569',
                        }}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="cw-field-lbl">House / Flat / Hostel Room No.</label>
                <input
                  className="input"
                  value={addrFlat}
                  onChange={(e) => setAddrFlat(e.target.value)}
                  placeholder="e.g. Flat 204, B-Block or Room 12"
                />
              </div>

              <div>
                <label className="cw-field-lbl">Street / Area / Landmark *</label>
                <input
                  className="input"
                  value={addrArea}
                  onChange={(e) => setAddrArea(e.target.value)}
                  placeholder="Enter area, colony, or landmark..."
                />
              </div>

              <button
                type="button"
                className="btn"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '12px 16px',
                  fontSize: 14,
                  fontWeight: 900,
                  background: activeTheme.cta || '#15803D',
                  color: '#fff',
                  borderRadius: 12,
                }}
                onClick={() => {
                  const area = (addrArea || address || '').trim();
                  if (!area) {
                    showToast('Please enter area or detect GPS location');
                    return;
                  }
                  const full = addrFlat.trim() ? `${addrFlat.trim()}, ${area}` : area;
                  const entry = { id: Date.now(), label: addrLabel, full };
                  const next = [entry, ...savedAddresses.filter((s) => s.full !== full)].slice(0, 5);
                  setSavedAddresses(next);
                  try {
                    localStorage.setItem('winkit_saved_addresses', JSON.stringify(next));
                  } catch (_) {}
                  setAddrFlat('');
                  confirmManualLocation(full);
                }}
              >
                Save &amp; Confirm Address <ArrowRight size={15} />
              </button>

              {savedAddresses.length > 0 && (
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10, display: 'grid', gap: 6 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b' }}>SAVED ADDRESSES</div>
                  {savedAddresses.map((sa) => (
                    <div
                      key={sa.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => confirmManualLocation(sa.full)}
                        style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', flex: 1, minWidth: 0 }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 900, color: activeTheme.cta || '#15803D' }}>{sa.label}</div>
                        <div style={{ fontSize: 12, color: '#0f172a', wordBreak: 'break-word' }}>{sa.full}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = savedAddresses.filter((x) => x.id !== sa.id);
                          setSavedAddresses(next);
                          try {
                            localStorage.setItem('winkit_saved_addresses', JSON.stringify(next));
                          } catch (_) {}
                        }}
                        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
                        aria-label="Delete address"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Customer Sign In & Register Modal (Theme-Synced) */}
      {showAuthModal && (
        <div className="modal-bg" onClick={() => setShowAuthModal(false)}>
          <div className="card cw-auth-modal" onClick={(e) => e.stopPropagation()}>
            <div
              className="cw-auth-hero-band"
              style={{
                background: `linear-gradient(135deg, ${activeTheme.gradStart || '#1E293B'} 0%, ${activeTheme.gradEnd || '#0F172A'} 100%)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src="/winkit_logo_horizontal.png"
                  alt="Winkit"
                  style={{ height: 32, width: 'auto', background: '#fff', padding: '4px 9px', borderRadius: 8 }}
                />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
                    {authMode === 'login' ? 'Welcome Back!' : 'Join Winkit in Seconds'}
                  </div>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#e2e8f0', marginTop: 2 }}>
                    8-Min Mart • Hot Food • Instant Print
                  </div>
                </div>
              </div>
              <button type="button" className="cw-modal-close" onClick={() => setShowAuthModal(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '18px 22px 22px' }}>
              <div className="cw-partner-tabs" style={{ marginBottom: 16 }}>
                <button
                  type="button"
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => { setAuthMode('login'); setAuthErr(''); setAuthInfo(''); setOtpSent(false); }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={authMode === 'register' ? 'active' : ''}
                  onClick={() => { setAuthMode('register'); setAuthErr(''); setAuthInfo(''); setOtpSent(false); }}
                >
                  Create Account
                </button>
              </div>

              {authErr && (
                <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '9px 12px', borderRadius: 10, fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
                  {authErr}
                </div>
              )}
              {authInfo && (
                <div style={{ background: '#eff6ff', color: '#1d4ed8', padding: '9px 12px', borderRadius: 10, fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
                  {authInfo}
                </div>
              )}

              <form onSubmit={handleOtpLogin} style={{ display: 'grid', gap: 11 }}>
                {authMode === 'register' && (
                  <div>
                    <label className="cw-field-lbl">Full Name *</label>
                    <input
                      className="input"
                      placeholder="Enter your full name"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="cw-field-lbl">Mobile Number *</label>
                    {authMode === 'login' && otpSent && (
                      <button
                        type="button"
                        onClick={() => { setOtpSent(false); setAuthInfo(''); setAuthErr(''); }}
                        style={{ background: 'none', border: 'none', color: activeTheme.cta || '#15803D', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', padding: 0 }}
                      >
                        Change number
                      </button>
                    )}
                  </div>
                  <div className="cw-phone-wrap">
                    <span className="cw-phone-prefix">+91</span>
                    <input
                      className="input"
                      style={{ border: 'none', boxShadow: 'none', flex: 1 }}
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={authPhone}
                      disabled={authMode === 'login' && otpSent}
                      onChange={(e) => setAuthPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      required
                    />
                  </div>
                </div>

                {authMode === 'register' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div>
                      <label className="cw-field-lbl">Email (Optional)</label>
                      <input
                        className="input"
                        type="email"
                        placeholder="you@example.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="cw-field-lbl">City / Campus</label>
                      <input
                        className="input"
                        placeholder="Jaipur"
                        value={authCity}
                        onChange={(e) => setAuthCity(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {(authMode === 'register' || otpSent) && (
                  <div>
                    <label className="cw-field-lbl">Verification OTP (Demo: 1234)</label>
                    <input
                      className="input"
                      maxLength={6}
                      placeholder="Enter 4-digit OTP (1234)"
                      value={authOtp}
                      onChange={(e) => setAuthOtp(e.target.value)}
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="btn"
                  style={{
                    justifyContent: 'center',
                    padding: '12px 16px',
                    background: activeTheme.cta || '#15803D',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: 14,
                    marginTop: 4,
                  }}
                >
                  {authBusy
                    ? 'Please wait...'
                    : authMode === 'register'
                      ? 'Create Account & Continue'
                      : otpSent
                        ? 'Verify OTP & Sign In'
                        : 'Send OTP'}
                  <ArrowRight size={15} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* In-Website Partner Sign In & Registration Modal */}
      {showPartnerModal && (
        <div className="modal-bg" onClick={() => setShowPartnerModal(false)}>
          <div className="card cw-partner-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cw-partner-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img src="/winkit_logo_horizontal.png" alt="Winkit" style={{ height: 34, width: 'auto', objectFit: 'contain' }} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#0f172a', lineHeight: 1.1 }}>Winkit Partner Portal</div>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', marginTop: 2 }}>
                    Unit of ABCONE INTERNATIONAL PRIVATE LIMITED
                  </div>
                </div>
              </div>
              <button type="button" className="cw-modal-close" onClick={() => setShowPartnerModal(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePartnerModalLogin} style={{ display: 'grid', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', marginBottom: 6 }}>
                    SELECT PARTNER VERTICAL
                  </div>
                  <div className="cw-partner-verticals">
                    {[
                      { id: 'food_partner', label: 'Food Kitchen', email: 'biryani@winkit.app', icon: UtensilsCrossed, color: '#ea580c', bg: '#fff7ed' },
                      { id: 'blinkit_partner', label: 'Mart Dark Store', email: 'mart@winkit.app', icon: Store, color: '#15803d', bg: '#f0fdf4' },
                      { id: 'print_partner', label: 'Print Hub', email: 'print@winkit.app', icon: Printer, color: '#1d4ed8', bg: '#eff6ff' },
                    ].map((r) => {
                      const Icon = r.icon;
                      const active = partnerRole === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => selectPartnerVertical(r.id, r.email)}
                          style={{
                            border: `1.5px solid ${active ? r.color : '#e2e8f0'}`,
                            background: active ? r.bg : '#fff',
                            color: active ? r.color : '#475569',
                            borderRadius: 10,
                            padding: '9px 8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          <Icon size={14} /> {r.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {partnerLoginErr && (
                  <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 9, borderRadius: 10, fontSize: 12, fontWeight: 700 }}>
                    {partnerLoginErr}
                  </div>
                )}

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>Partner Email</label>
                  <input
                    className="input"
                    type="email"
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    placeholder="partner@winkit.app"
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>Password</label>
                  <input
                    className="input"
                    type="password"
                    value={partnerPassword}
                    onChange={(e) => setPartnerPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                  />
                </div>

                <button type="submit" disabled={partnerLoginBusy} className="btn btn-primary" style={{ justifyContent: 'center', padding: '11px 16px' }}>
                  {partnerLoginBusy ? 'Signing In...' : 'Sign In to Partner Dashboard'} <ArrowRight size={15} />
                </button>
              </form>
          </div>
        </div>
      )}

      {/* Dynamic UPI QR & Mobile Intent Payment Modal */}
      {showUpiModal && (() => {
        const upiId = sdui?.pricing_rules?.merchantUpiId || 'ABCONEINTERNATIONALPRIVATELIMITED.eazypay@icici';
        const upiName = sdui?.pricing_rules?.merchantUpiName || 'ABCONE INTERNATIONAL PRIVATE LIMITED';
        const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${grandTotal}&cu=INR&tn=${encodeURIComponent('Winkit Order')}`;
        return (
          <div className="modal-bg" style={{ zIndex: 120 }} onClick={() => setShowUpiModal(false)}>
            <div className="card cw-auth-modal" style={{ width: 430 }} onClick={(e) => e.stopPropagation()}>
              <div
                className="cw-auth-hero-band"
                style={{
                  background: `linear-gradient(135deg, ${activeTheme.gradStart || '#1E293B'} 0%, ${activeTheme.gradEnd || '#0F172A'} 100%)`,
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>Scan &amp; Pay via UPI</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#e2e8f0', marginTop: 2 }}>
                    ABCONE INTERNATIONAL PRIVATE LIMITED
                  </div>
                </div>
                <button type="button" className="cw-modal-close" onClick={() => setShowUpiModal(false)} aria-label="Close">
                  <X size={16} />
                </button>
              </div>

              <div style={{ padding: '20px 22px 22px', textAlign: 'center' }}>
                <div style={{ fontSize: 12.5, color: '#64748b', fontWeight: 700 }}>Payable Amount</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#0f172a', margin: '2px 0 14px' }}>₹{grandTotal}</div>

                <div style={{ display: 'inline-block', padding: 14, background: '#fff', borderRadius: 16, border: '1.5px solid #e2e8f0', boxShadow: '0 8px 24px rgba(15,23,42,0.06)' }}>
                  <QRCodeSVG value={upiUri} size={200} level="M" includeMargin={false} />
                </div>

                <div style={{ marginTop: 12, fontSize: 11.5, color: '#475569', background: '#f8fafc', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0', wordBreak: 'break-all' }}>
                  <strong>UPI ID:</strong> {upiId}
                </div>

                <div style={{ display: 'grid', gap: 9, marginTop: 14, textAlign: 'left' }}>
                  <input
                    className="input"
                    placeholder="UTR / UPI Ref No. (Optional)"
                    value={upiRefInput}
                    onChange={(e) => setUpiRefInput(e.target.value)}
                  />
                  <a
                    href={upiUri}
                    className="btn"
                    style={{ justifyContent: 'center', border: '1.5px solid #cbd5e1', textDecoration: 'none', color: '#0f172a', fontWeight: 800 }}
                  >
                    Open UPI App (Phone / Tablet)
                  </a>
                  <button
                    type="button"
                    disabled={placingOrder}
                    className="btn"
                    style={{
                      justifyContent: 'center',
                      padding: '12px 16px',
                      fontSize: 14,
                      fontWeight: 900,
                      background: activeTheme.cta || '#15803D',
                      color: '#fff',
                      borderRadius: 12,
                    }}
                    onClick={() =>
                      submitOrderToBackend(
                        upiRefInput.trim() ? `UPI QR (Ref: ${upiRefInput.trim()})` : 'UPI QR (ICICI Eazypay)',
                        'Paid'
                      )
                    }
                  >
                    {placingOrder ? 'Confirming Order...' : `I Have Paid ₹${grandTotal} • Confirm Order`} <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {cartToastItem && cartCount > 0 && !showCart && (
        <div
          className="cw-cart-toast"
          style={{
            background: `linear-gradient(135deg, ${activeTheme.gradStart || '#0f172a'} 0%, ${activeTheme.gradEnd || '#1e293b'} 100%)`,
          }}
        >
          <div className="cw-cart-toast-info">
            <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="cw-cart-toast-title">{cartToastItem} added to cart</div>
              <div className="cw-cart-toast-sub">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} • ₹{itemTotal}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="cw-cart-toast-btn"
            style={{ background: activeTheme.cta || '#15803D' }}
            onClick={() => {
              setCartToastItem('');
              setShowCart(true);
            }}
          >
            <ShoppingCart size={14} /> View Cart <ChevronRight size={14} />
          </button>
        </div>
      )}

      <ModernToast message={toastMsg} onClose={() => setToastMsg('')} />
    </div>
  );
}
