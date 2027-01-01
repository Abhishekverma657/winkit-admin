import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, UtensilsCrossed, ClipboardList, Tag, Wallet, Star,
  LogOut, Menu, X, Plus, CheckCircle2, Clock, PackageCheck, TrendingUp
} from 'lucide-react';
import ProductUploadModal from './ProductUploadModal';
import PartnerOffersPanel from './PartnerOffersPanel';
import PartnerReviewsPanel from './PartnerReviewsPanel';
import { ConfirmDialog, ModernToast, SidebarBrand, Spinner, TableToolbar, useSidebarCollapse } from './UiFeedback';
import LiveAnalyticsBoard, { LiveSettlementBoard } from './AnalyticsCharts';
import {
  API_BASE,
  startOrderRingLoop,
  stopOrderRingLoop,
  requestWebNotificationPermission,
  showOrderWebNotification,
  unlockAlertsAndNotifications,
  subscribeOrderEvents,
  subscribeListingEvents,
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
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();
  const [storeOpen, setStoreOpen] = useState(true);
  const [prepMins, setPrepMins] = useState(18);
  const [toast, setToast] = useState('');
  const [showDishModal, setShowDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [confirmDeleteDish, setConfirmDeleteDish] = useState(null);
  const [deletingDish, setDeletingDish] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingId, setReplyingId] = useState('');
  const [savingKitchen, setSavingKitchen] = useState(false);
  const [togglingKitchen, setTogglingKitchen] = useState(false);
  const [kotSearch, setKotSearch] = useState('');
  const [kotStatusFilter, setKotStatusFilter] = useState('all');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState('all');
  const [menuApprovalFilter, setMenuApprovalFilter] = useState('all');
  const storeId = user.storeId || 'st_biryani';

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
    fetch(`${API_BASE}/api/v1/catalog?verticalType=food&includeUnapproved=true`)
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
    return subscribeListingEvents({
      onListingUpdated: ({ item }) => {
        if (!item || item.verticalType !== 'food') return;
        setMenu((prev) => prev.map((x) => ((x.id === item.itemId || x.itemId === item.itemId) ? { ...x, approvalStatus: item.approvalStatus, rejectionReason: item.rejectionReason } : x)));
        notify(item.approvalStatus === 'approved' ? `✅ ${item.name} approved & live!` : `❌ ${item.name} rejected: ${item.rejectionReason}`);
      },
    });
  }, []);

  useEffect(() => {
    setReviewsLoading(true);
    Promise.all([
      fetch(`${API_BASE}/api/v1/reviews?storeId=${encodeURIComponent(storeId)}`).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/stores`).then((r) => r.json()).catch(() => null),
    ]).then(([revRes, stRes]) => {
      if (revRes?.ok && Array.isArray(revRes.reviews)) setReviews(revRes.reviews);
      if (stRes?.ok && Array.isArray(stRes.stores)) {
        const myStore = stRes.stores.find((s) => s.storeId === storeId);
        if (myStore) {
          setStoreOpen(myStore.isOpen !== false);
          const parsedEta = parseInt(String(myStore.eta || '18'), 10);
          if (!Number.isNaN(parsedEta) && parsedEta > 0) setPrepMins(parsedEta);
        }
      }
      setReviewsLoading(false);
    });
  }, [storeId]);

  return (
    <div className={`layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 28 }} />
          <span className="pill pill-red">ZOMATO PARTNER</span>
        </div>
        <button className="btn" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <aside className={`sidebar ${mobileMenu ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <SidebarBrand collapsed={sidebarCollapsed} onToggle={toggleSidebar} badge="FOOD" badgeBg="rgba(226,55,68,0.22)" badgeColor="#fda4af" />

        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} title={t.label} className={`nav-btn ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setMobileMenu(false); }}>
              <Icon size={17} style={{ flexShrink: 0 }} />
              <span className="sidebar-hide-collapsed" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.label}</span>
            </button>
          );
        })}

        <div className="sidebar-hide-collapsed" style={{ marginTop: 'auto', padding: 12, background: '#1e293b', borderRadius: 12, border: '1px solid #334155', fontSize: 12, color: '#e2e8f0' }}>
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
            <button
              className={`btn ${storeOpen ? 'btn-green' : 'btn-primary'}`}
              disabled={togglingKitchen}
              onClick={async () => {
                const nextOpen = !storeOpen;
                setTogglingKitchen(true);
                try {
                  await fetch(`${API_BASE}/api/v1/stores/${encodeURIComponent(storeId)}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ isOpen: nextOpen }),
                  }).catch(() => {});
                  setStoreOpen(nextOpen);
                  notify(`Kitchen is now ${nextOpen ? 'OPEN' : 'OFFLINE'}`);
                } finally {
                  setTogglingKitchen(false);
                }
              }}
            >
              {togglingKitchen && <Spinner size={14} />}
              {storeOpen ? 'Kitchen ONLINE' : 'Kitchen OFFLINE'}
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
              <h3 style={{ fontWeight: 600 }}>Kitchen KOT Order Queue</h3>
              <span className="pill pill-blue">{orders.length} orders</span>
            </div>
            {(() => {
              const filteredKot = orders.filter((o) => {
                if (kotStatusFilter !== 'all' && o.status !== kotStatusFilter) return false;
                const q = kotSearch.trim().toLowerCase();
                if (!q) return true;
                return (o.id || '').toLowerCase().includes(q) || (o.customer || '').toLowerCase().includes(q) || (o.itemsSummary || '').toLowerCase().includes(q);
              });
              const statuses = Array.from(new Set(orders.map((o) => o.status).filter(Boolean)));
              return (
                <>
                  <TableToolbar
                    search={kotSearch}
                    onSearch={setKotSearch}
                    searchPlaceholder="Search order, customer, dish..."
                    totalCount={orders.length}
                    filteredCount={filteredKot.length}
                    filters={[
                      {
                        value: kotStatusFilter,
                        onChange: setKotStatusFilter,
                        options: [{ value: 'all', label: 'All Statuses' }, ...statuses.map((s) => ({ value: s, label: s }))],
                      },
                    ]}
                  />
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
                      {filteredKot.map((o) => (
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
                </>
              );
            })()}
          </div>
        )}

        {tab === 'menu' && (() => {
          const cats = Array.from(new Set(menu.map((m) => m.category).filter(Boolean)));
          const filteredMenu = menu.filter((m) => {
            if (menuCategoryFilter !== 'all' && m.category !== menuCategoryFilter) return false;
            if (menuApprovalFilter !== 'all' && (m.approvalStatus || 'approved') !== menuApprovalFilter) return false;
            const q = menuSearch.trim().toLowerCase();
            if (!q) return true;
            return (m.name || '').toLowerCase().includes(q) || (m.category || '').toLowerCase().includes(q);
          });
          return (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 600 }}>Zomato Menu, Variants &amp; Add-ons</h3>
              <button className="btn btn-primary" onClick={() => { setEditingDish(null); setShowDishModal(true); }}><Plus size={15} /> Add Dish</button>
            </div>
            <TableToolbar
              search={menuSearch}
              onSearch={setMenuSearch}
              searchPlaceholder="Search dish or category..."
              totalCount={menu.length}
              filteredCount={filteredMenu.length}
              filters={[
                {
                  value: menuCategoryFilter,
                  onChange: setMenuCategoryFilter,
                  options: [{ value: 'all', label: 'All Categories' }, ...cats.map((c) => ({ value: c, label: c }))],
                },
                {
                  value: menuApprovalFilter,
                  onChange: setMenuApprovalFilter,
                  options: [
                    { value: 'all', label: 'All Approvals' },
                    { value: 'approved', label: 'Live' },
                    { value: 'pending', label: 'Pending Review' },
                    { value: 'rejected', label: 'Rejected' },
                  ],
                },
              ]}
            />
            <div className="table-wrap">
              <table>
                <thead><tr><th>Dish</th><th>Category</th><th>Variants & Add-ons</th><th>Price</th><th>Approval</th><th>Stock</th></tr></thead>
                <tbody>
                  {filteredMenu.map((m) => (
                    <tr key={m.id}>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{m.imageUrl && <img src={m.imageUrl} alt={m.name} style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }} />}<strong>{m.veg ? '🟢' : '🔺'} {m.name}</strong></div></td>
                      <td>{m.category}</td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{m.variants}<br />Add-ons: {m.addons}</td>
                      <td><strong>₹{m.price}</strong></td>
                      <td>
                        <span className={`pill ${m.approvalStatus === 'pending' ? 'pill-amber' : m.approvalStatus === 'rejected' ? 'pill-red' : 'pill-green'}`}>
                          {m.approvalStatus === 'pending' ? 'Pending Review' : m.approvalStatus === 'rejected' ? 'Rejected' : 'Live'}
                        </span>
                        {m.approvalStatus === 'rejected' && m.rejectionReason && (
                          <div style={{ fontSize: 10.5, color: '#dc2626', marginTop: 2 }}>{m.rejectionReason}</div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <button className={`pill ${m.inStock ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={() => setMenu((p) => p.map((x) => (x.id === m.id ? { ...x, inStock: !x.inStock } : x)))}>
                            {m.inStock ? `In Stock (${m.stock ?? 100})` : `Out of Stock (${m.stock ?? 0})`}
                          </button>
                          <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => { setEditingDish(m); setShowDishModal(true); }}>Edit</button>
                          <button
                            className="btn"
                            style={{ padding: '4px 9px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }}
                            onClick={() => setConfirmDeleteDish(m)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          );
        })()}

        {tab === 'offers' && (
          <PartnerOffersPanel
            verticalType="food"
            storeId={user.storeId || 'st_biryani'}
            storeName={user.storeName || user.name || 'Restaurant'}
            catalogItems={menu}
            onNotify={notify}
          />
        )}

        {tab === 'payouts' && (
          <LiveSettlementBoard vertical="Food" onNotify={notify} />
        )}

        {tab === 'reviews' && (
          <div className="grid-2">
            <PartnerReviewsPanel storeId={storeId} vertical="Food" onNotify={notify} />
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Kitchen Settings</h3>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Default Prep Time (mins)</label>
              <input type="number" className="input" style={{ marginTop: 6, marginBottom: 14 }} min={5} max={120} value={prepMins} onChange={(e) => setPrepMins(Number(e.target.value))} />
              <button
                className="btn btn-green"
                disabled={savingKitchen}
                onClick={async () => {
                  setSavingKitchen(true);
                  try {
                    await fetch(`${API_BASE}/api/v1/stores/${encodeURIComponent(storeId)}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ eta: `${prepMins} mins` }),
                    }).catch(() => {});
                    notify(`Kitchen prep time saved (${prepMins} mins)`);
                  } finally {
                    setSavingKitchen(false);
                  }
                }}
              >
                {savingKitchen && <Spinner size={14} />}
                {savingKitchen ? 'Saving...' : 'Save Settings'}
              </button>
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
            try {
              const res = await fetch(`${API_BASE}/api/v1/catalog`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...saved,
                  storeId: user.storeId || 'st_biryani',
                  verticalType: 'food',
                  submittedByRole: user.role || 'food_partner',
                  submittedBy: {
                    partnerName: user.name || 'Food Partner',
                    partnerEmail: user.email || '',
                    storeId: user.storeId || 'st_biryani',
                    storeName: user.storeName || user.name || 'Kitchen',
                    role: user.role || 'food_partner',
                  },
                }),
              });
              const d = await res.json();
              const raw = d?.item || {};
              const item = {
                ...saved,
                ...raw,
                id: raw.itemId || saved.id,
                approvalStatus: raw.approvalStatus || 'pending',
                variants: Array.isArray(raw.variants) ? raw.variants.map((v) => `${v.label} ₹${v.price}`).join(' • ') : saved.variants,
                addons: Array.isArray(raw.addons) ? (raw.addons.map((a) => `${a.name} (+₹${a.price})`).join(', ') || 'None') : saved.addons,
              };
              setMenu((p) => (editingDish ? p.map((x) => (x.id === editingDish.id ? item : x)) : [item, ...p]));
              notify(`${saved.name} submitted for Super Admin approval!`);
            } catch (_) {
              setMenu((p) => (editingDish ? p.map((x) => (x.id === editingDish.id ? saved : x)) : [{ ...saved, approvalStatus: 'pending' }, ...p]));
              notify(`${saved.name} saved locally!`);
            }
            setShowDishModal(false);
            setEditingDish(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!confirmDeleteDish}
        title="Delete Dish"
        message={confirmDeleteDish ? `Remove "${confirmDeleteDish.name}" from your restaurant menu?` : ''}
        confirmLabel="Delete Dish"
        busy={deletingDish}
        onCancel={() => setConfirmDeleteDish(null)}
        onConfirm={async () => {
          if (!confirmDeleteDish || deletingDish) return;
          setDeletingDish(true);
          try {
            const itemId = confirmDeleteDish.itemId || confirmDeleteDish.id;
            await fetch(`${API_BASE}/api/v1/catalog/${encodeURIComponent(itemId)}`, { method: 'DELETE' }).catch(() => {});
            setMenu((p) => p.filter((x) => (x.itemId || x.id) !== itemId));
            notify(`${confirmDeleteDish.name} deleted`);
            setConfirmDeleteDish(null);
          } finally {
            setDeletingDish(false);
          }
        }}
      />

      <ModernToast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
