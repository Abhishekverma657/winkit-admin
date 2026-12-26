import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, UtensilsCrossed, ClipboardList, Tag, Wallet, Star,
  LogOut, Menu, X, Plus, CheckCircle2, Clock, PackageCheck, TrendingUp
} from 'lucide-react';
import ProductUploadModal from './ProductUploadModal';
import LiveAnalyticsBoard, { LiveSettlementBoard } from './AnalyticsCharts';
import {
  API_BASE,
  startOrderRingLoop,
  stopOrderRingLoop,
  requestWebNotificationPermission,
  showOrderWebNotification,
  unlockAlertsAndNotifications,
  subscribeOrderEvents,
  patchOrderStatus,
} from '../utils/realtimeOrders';

const TABS = [
  { id: 'overview', label: '1. Restaurant Overview', icon: LayoutDashboard },
  { id: 'kot', label: '2. Live KOT Orders', icon: ClipboardList },
  { id: 'menu', label: '3. Menu & Add-ons', icon: UtensilsCrossed },
  { id: 'offers', label: '4. Restaurant Offers', icon: Tag },
  { id: 'payouts', label: '5. Payouts & GST', icon: Wallet },
  { id: 'reviews', label: '6. Reviews & Kitchen', icon: Star },
];

export default function FoodPartnerDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('kot');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [storeOpen, setStoreOpen] = useState(true);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [offerForm, setOfferForm] = useState({ title: '', minOrder: 249, active: true });
  const [prepMins, setPrepMins] = useState(18);
  const [toast, setToast] = useState('');
  const [showDishModal, setShowDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const [orders, setOrders] = useState([]);

  const mapFoodOrder = (o) => ({
    id: o.orderId,
    store: o.storeName || 'Biryani Blues',
    customer: o.customerName,
    drop: o.dropAddress || 'Jaipur',
    status: o.status === 'Placed' ? 'New' : o.status,
    timeAgo: o.createdAt ? new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live',
    itemsSummary: o.itemsSummary || 'Food Order',
    total: o.total,
    paymentStatus: o.paymentStatus || 'Paid',
    rider: o.riderName || '',
    pin: o.deliveryPin,
  });

  const loadOrders = () => {
    fetch(`${API_BASE}/api/v1/orders?vertical=Food`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.orders)) {
          setOrders(d.orders.map(mapFoodOrder));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    requestWebNotificationPermission();
    loadOrders();
    return subscribeOrderEvents({
      onNewOrder: (o) => {
        if (o.vertical !== 'Food') return;
        const mapped = mapFoodOrder(o);
        setOrders((prev) => [mapped, ...prev.filter((x) => x.id !== mapped.id)]);
        startOrderRingLoop();
        showOrderWebNotification({
          title: `🍔 New KOT Order ${mapped.id}`,
          body: `${mapped.customer} • ₹${mapped.total}`,
          tag: mapped.id,
        });
        notify(`🔔 New KOT Order: ${mapped.id} (₹${mapped.total})`);
      },
      onUpdatedOrder: (o) => {
        if (o.vertical !== 'Food') return;
        const mapped = mapFoodOrder(o);
        setOrders((prev) => {
          const next = prev.map((x) => (x.id === mapped.id ? mapped : x));
          if (!next.some((x) => x.status === 'New')) stopOrderRingLoop();
          return next;
        });
      },
    });
  }, []);

  const [menu, setMenu] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/catalog?verticalType=food`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.items)) {
          setMenu(d.items.map((x) => ({
            ...x,
            id: x.itemId || x.id,
            variants: Array.isArray(x.variants) ? x.variants.map((v) => `${v.label} ₹${v.price}`).join(' • ') : (x.variants || ''),
            addons: Array.isArray(x.addons) ? x.addons.map((a) => `${a.name} (+₹${a.price})`).join(', ') : (x.addons || 'None'),
          })));
        }
      })
      .catch(() => {});
  }, []);

  const [offers, setOffers] = useState([
    { id: 'o1', title: '50% OFF up to ₹100', minOrder: 199, active: true },
    { id: 'o2', title: 'Free Gulab Jamun above ₹399', minOrder: 399, active: true },
  ]);

  const [reviews, setReviews] = useState([
    { id: 'r1', customer: 'Neha G.', rating: 5, comment: 'Authentic dum flavor and hot delivery in 20 mins!', reply: '' },
    { id: 'r2', customer: 'Rohan P.', rating: 4, comment: 'Portion size is great, raita was super fresh.', reply: 'Thank you Rohan! See you again.' },
  ]);

  return (
    <div className="layout">
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 28 }} />
          <span className="pill pill-red">ZOMATO PARTNER</span>
        </div>
        <button className="btn" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px 16px', borderBottom: '1px solid #1e293b', marginBottom: 10 }}>
          <div style={{ background: '#ffffff', padding: '4px 10px', borderRadius: 10, display: 'inline-flex' }}>
            <img src="/winkit_logo.png" alt="Winkit" style={{ height: 26 }} />
          </div>
          <span className="pill" style={{ background: 'rgba(226,55,68,0.22)', color: '#fda4af' }}>FOOD RESTO</span>
        </div>

        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} className={`nav-btn ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setMobileMenu(false); }}>
              <Icon size={17} /> {t.label}
            </button>
          );
        })}

        <div style={{ marginTop: 'auto', padding: 12, background: '#1e293b', borderRadius: 12, border: '1px solid #334155', fontSize: 12, color: '#e2e8f0' }}>
          <strong>{user.name}</strong>
          <div style={{ color: '#94a3b8', fontSize: 11 }}>{user.email} • 4.5★</div>
          <button onClick={onLogout} style={{ marginTop: 10, width: '100%', padding: '7px 10px', borderRadius: 8, border: 'none', background: '#334155', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900 }}>{user.name} — Restaurant Partner</h1>
            <p style={{ color: '#6b7280', fontSize: 12.5 }}>Zomato-Style Kitchen KOT Orders, Menu Variants, Offers & Payouts</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' }} onClick={async () => { const p = await unlockAlertsAndNotifications(); notify(p === 'granted' ? '🔔 Sound & Desktop Alerts Enabled!' : `Alert sound unlocked (${p})`); }}>
              🔔 Enable Sound &amp; Alerts
            </button>
            <button className={`btn ${storeOpen ? 'btn-green' : 'btn-primary'}`} onClick={() => { setStoreOpen(!storeOpen); notify(`Kitchen is now ${!storeOpen ? 'OPEN' : 'OFFLINE'}`); }}>
              {storeOpen ? '🟢 Kitchen ONLINE' : '🔴 Kitchen OFFLINE'}
            </button>
          </div>
        </div>

        {tab === 'overview' && (
          <LiveAnalyticsBoard vertical="Food" accent="#e23744" />
        )}

        {tab === 'kot' && (
          <div className="card table-wrap">
            {orders.filter((x) => x.status === 'New').slice(0, 1).map((live) => (
              <div key={live.id} style={{ marginBottom: 14, padding: '12px 16px', borderRadius: 12, background: '#fff1f2', border: '2px solid #e23744', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ color: '#e23744', fontSize: 14 }}>🔔 Incoming Kitchen KOT Order: {live.id}</strong>
                  <div style={{ fontSize: 12.5, color: '#374151' }}>{live.customer} • {live.itemsSummary} • <strong>₹{live.total}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" onClick={async () => { await patchOrderStatus(live.id, 'Preparing'); notify(`${live.id} Accepted & Preparing!`); }}>
                    <CheckCircle2 size={15} /> Accept &amp; Prep
                  </button>
                  <button className="btn" style={{ background: '#fee2e2', color: '#dc2626' }} onClick={async () => { await patchOrderStatus(live.id, 'Rejected', { reason: 'Restaurant busy / item unavailable' }); notify(`${live.id} Rejected`); }}>
                    Reject
                  </button>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontWeight: 800 }}>Kitchen KOT Order Queue</h3>
              <span className="pill pill-blue">{orders.length} orders</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DISHES</th>
                  <th>TOTAL</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.id}</strong>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>{o.store} • {o.timeAgo}</div>
                    </td>
                    <td>
                      <strong>{o.customer}</strong>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>{o.drop}</div>
                    </td>
                    <td style={{ maxWidth: 260 }}>{o.itemsSummary}</td>
                    <td>
                      <strong>₹{o.total}</strong>
                      <div style={{ fontSize: 11, color: o.paymentStatus === 'Paid' ? '#15803d' : '#b45309', fontWeight: 700 }}>{o.paymentStatus}</div>
                    </td>
                    <td>
                      <span className={`pill ${o.status === 'New' ? 'pill-red' : o.status === 'Preparing' ? 'pill-amber' : 'pill-green'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        {o.status === 'New' && (
                          <>
                            <button className="btn btn-primary" onClick={async () => { await patchOrderStatus(o.id, 'Preparing'); notify(`${o.id} Accepted & Preparing!`); }}>Accept &amp; Prep</button>
                            <button className="btn" style={{ background: '#fee2e2', color: '#dc2626' }} onClick={async () => { await patchOrderStatus(o.id, 'Rejected', { reason: 'Restaurant busy' }); notify(`${o.id} Rejected`); }}>Reject</button>
                          </>
                        )}
                        {o.status === 'Preparing' && (
                          <button className="btn btn-green" onClick={async () => { await patchOrderStatus(o.id, 'Ready'); notify(`${o.id} Ready for Rider!`); }}>
                            <PackageCheck size={15} /> Mark Food Ready
                          </button>
                        )}
                        {o.status === 'Ready' && (
                          <span style={{ color: '#15803d', fontWeight: 700, fontSize: 12 }}>
                            Waiting for Rider (PIN <code>{o.pin}</code>)
                          </span>
                        )}
                        {o.status === 'PickedUp' && (
                          <span style={{ color: '#1d4ed8', fontWeight: 700, fontSize: 12 }}>
                            Out with {o.rider || 'Rider'}
                          </span>
                        )}
                        {o.status === 'Rejected' && <span className="pill pill-red">Declined</span>}
                      </div>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: '#6b7280', padding: 24 }}>No live Food KOT orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'menu' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 800 }}>Zomato Menu, Variants & Add-ons</h3>
              <button className="btn btn-primary" onClick={() => { setEditingDish(null); setShowDishModal(true); }}><Plus size={15} /> Add Dish</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Dish</th><th>Category</th><th>Variants & Add-ons</th><th>Price</th><th>Stock</th></tr></thead>
                <tbody>
                  {menu.map((m) => (
                    <tr key={m.id}>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{m.imageUrl && <img src={m.imageUrl} alt={m.name} style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }} />}<strong>{m.veg ? '🟢' : '🔺'} {m.name}</strong></div></td>
                      <td>{m.category}</td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{m.variants}<br />Add-ons: {m.addons}</td>
                      <td><strong>₹{m.price}</strong></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <button className={`pill ${m.inStock ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={() => setMenu((p) => p.map((x) => (x.id === m.id ? { ...x, inStock: !x.inStock } : x)))}>
                            {m.inStock ? `In Stock (${m.stock ?? 100})` : `Out of Stock (${m.stock ?? 0})`}
                          </button>
                          <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => { setEditingDish(m); setShowDishModal(true); }}>Edit</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'offers' && (
          <div className="card" style={{ maxWidth: 660 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 800 }}>Restaurant Offers</h3>
              <button className="btn btn-green" onClick={() => { setEditingOfferId(null); setOfferForm({ title: '', minOrder: 249, active: true }); setShowOfferModal(true); }}><Plus size={14} /> Add Offer</button>
            </div>
            {offers.map((of) => (
              <div key={of.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6', gap: 8 }}>
                <div><strong>{of.title}</strong><div style={{ fontSize: 12, color: '#6b7280' }}>Min Order ₹{of.minOrder}</div></div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button className={`pill ${of.active ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={() => setOffers((p) => p.map((x) => (x.id === of.id ? { ...x, active: !x.active } : x)))}>{of.active ? 'Live' : 'Paused'}</button>
                  <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => { setEditingOfferId(of.id); setOfferForm({ title: of.title, minOrder: of.minOrder, active: of.active }); setShowOfferModal(true); }}>Edit</button>
                  <button className="btn" style={{ padding: '4px 8px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }} onClick={() => { setOffers((p) => p.filter((x) => x.id !== of.id)); notify('Offer removed'); }}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'payouts' && (
          <LiveSettlementBoard vertical="Food" onNotify={notify} />
        )}

        {tab === 'reviews' && (
          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontWeight: 800, marginBottom: 12 }}>Customer Reviews</h3>
              {reviews.map((r) => (
                <div key={r.id} style={{ padding: 12, border: '1px solid #e5e7eb', borderRadius: 12, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>{r.customer}</strong><span className="pill pill-green">{r.rating} ★</span></div>
                  <p style={{ fontSize: 13, margin: '6px 0' }}>{r.comment}</p>
                  {r.reply ? <div style={{ fontSize: 12, color: '#15803d', fontWeight: 700 }}>Reply: {r.reply}</div> : <button className="btn" onClick={() => { setReviews((p) => p.map((x) => (x.id === r.id ? { ...x, reply: 'Thank you for ordering!' } : x))); notify('Reply posted!'); }}>Send Reply</button>}
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontWeight: 800, marginBottom: 12 }}>Kitchen Settings</h3>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Default Prep Time (mins)</label>
              <input type="number" className="input" style={{ marginTop: 6, marginBottom: 14 }} value={prepMins} onChange={(e) => setPrepMins(Number(e.target.value))} />
              <button className="btn btn-green" onClick={() => notify('Saved!')}>Save Settings</button>
            </div>
          </div>
        )}
      </main>

      {showDishModal && (
        <ProductUploadModal
          mode="food"
          initialData={editingDish}
          onClose={() => { setShowDishModal(false); setEditingDish(null); }}
          onSave={async (saved) => {
            setMenu((p) => (editingDish ? p.map((x) => (x.id === editingDish.id ? saved : x)) : [saved, ...p]));
            await fetch(`${API_BASE}/api/v1/catalog`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...saved, storeId: user.storeId || 'st_biryani', verticalType: 'food' }),
            }).catch(() => {});
            notify(`${saved.name} saved!`);
            setShowDishModal(false);
            setEditingDish(null);
          }}
        />
      )}

      {showOfferModal && (
        <div className="modal-bg" onClick={() => setShowOfferModal(false)}>
          <form
            className="card"
            style={{ width: 420, maxWidth: '95vw' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!offerForm.title.trim()) return;
              if (editingOfferId) {
                setOffers((p) => p.map((x) => (x.id === editingOfferId ? { ...x, ...offerForm } : x)));
                notify('Offer updated!');
              } else {
                setOffers((p) => [{ id: `o_${Date.now()}`, ...offerForm }, ...p]);
                notify('Offer created!');
              }
              setShowOfferModal(false);
            }}
          >
            <h3 style={{ fontWeight: 900, marginBottom: 12 }}>{editingOfferId ? 'Edit Restaurant Offer' : 'Create Restaurant Offer'}</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Offer Title *</label>
                <input className="input" required placeholder="e.g. FLAT ₹100 OFF above ₹399" value={offerForm.title} onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Min Order Value (₹)</label>
                <input type="number" className="input" min={0} value={offerForm.minOrder} onChange={(e) => setOfferForm({ ...offerForm, minOrder: Number(e.target.value) })} />
              </div>
              <label style={{ fontSize: 12.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={offerForm.active} onChange={(e) => setOfferForm({ ...offerForm, active: e.target.checked })} />
                Offer is Live
              </label>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button type="submit" className="btn btn-green" style={{ flex: 1 }}>{editingOfferId ? 'Save Offer' : 'Create Offer'}</button>
                <button type="button" className="btn" onClick={() => setShowOfferModal(false)}>Cancel</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
