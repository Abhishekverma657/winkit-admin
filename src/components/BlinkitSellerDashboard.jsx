import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, ClipboardList, Package, Wallet,
  LogOut, Menu, X, Plus, TrendingUp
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
  { id: 'overview', label: '1. Store Overview', icon: LayoutDashboard },
  { id: 'packing', label: '2. Mart Packing Queue', icon: ClipboardList },
  { id: 'mart', label: '3. Mart Inventory (SKUs)', icon: Package },
  { id: 'payouts', label: '4. Settlements & GST', icon: Wallet },
];

export default function BlinkitSellerDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('packing');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [storeOpen, setStoreOpen] = useState(true);
  const [toast, setToast] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const [orders, setOrders] = useState([]);
  const [liveAlert, setLiveAlert] = useState(null);

  const mapMartOrder = (o) => ({
    id: o.orderId,
    storeId: o.storeId,
    storeName: o.storeName,
    customer: o.customerName,
    items: o.itemsSummary,
    total: o.total,
    status: o.status,
    pin: o.deliveryPin,
  });

  useEffect(() => {
    requestWebNotificationPermission();
    fetch(`${API_BASE}/api/v1/orders?vertical=Mart`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.orders)) {
          const list = d.orders.map(mapMartOrder);
          setOrders(list);
          if (list.some((x) => x.status === 'Placed')) startOrderRingLoop();
        }
      })
      .catch(() => {});

    return subscribeOrderEvents({
      onNewOrder: (o) => {
        if (o.vertical !== 'Mart') return;
        const mapped = mapMartOrder(o);
        setOrders((prev) => [mapped, ...prev.filter((x) => x.id !== mapped.id)]);
        setLiveAlert(mapped);
        startOrderRingLoop();
        showOrderWebNotification({
          title: `🔔 New Mart Order ${mapped.id}`,
          body: `${mapped.customer} • ${mapped.items} • ₹${mapped.total}`,
          tag: mapped.id,
        });
        notify(`🔔 New Mart Request: ${mapped.id} (₹${mapped.total})`);
      },
      onUpdatedOrder: (o) => {
        if (o.vertical !== 'Mart') return;
        const mapped = mapMartOrder(o);
        setOrders((prev) => {
          const next = prev.map((x) => (x.id === mapped.id ? mapped : x));
          if (!next.some((x) => x.status === 'Placed')) stopOrderRingLoop();
          return next;
        });
      },
    });
  }, []);

  const [martCatalog, setMartCatalog] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/catalog?verticalType=mart`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.items)) {
          setMartCatalog(d.items.map((x) => ({
            ...x,
            id: x.itemId || x.id,
            variants: Array.isArray(x.variants) ? x.variants.map((v) => `${v.label} ₹${v.price}`).join(' • ') : (x.variants || ''),
          })));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="layout">
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 28 }} />
          <span className="pill pill-green">MART SELLER</span>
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
          <span className="pill" style={{ background: 'rgba(22,163,74,0.25)', color: '#86efac' }}>MART ONLY</span>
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
          <div style={{ color: '#94a3b8', fontSize: 11 }}>{user.email} • 4.8★</div>
          <button onClick={onLogout} style={{ marginTop: 10, width: '100%', padding: '7px 10px', borderRadius: 8, border: 'none', background: '#334155', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900 }}>{user.name} — Blinkit Mart Seller</h1>
            <p style={{ color: '#6b7280', fontSize: 12.5 }}>8-Minute Grocery & Retail Dark Store Inventory & Packing</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' }} onClick={async () => { const p = await unlockAlertsAndNotifications(); notify(p === 'granted' ? '🔔 Sound & Desktop Alerts Enabled!' : `Alert sound unlocked (${p})`); }}>
              🔔 Enable Sound &amp; Alerts
            </button>
            <button className={`btn ${storeOpen ? 'btn-green' : 'btn-primary'}`} onClick={() => { setStoreOpen(!storeOpen); notify(`Dark Store is now ${!storeOpen ? 'OPEN' : 'OFFLINE'}`); }}>
              {storeOpen ? '🟢 Dark Store ONLINE' : '🔴 Dark Store OFFLINE'}
            </button>
          </div>
        </div>

        {tab === 'overview' && (
          <LiveAnalyticsBoard vertical="Mart" accent="#15803d" />
        )}

        {tab === 'packing' && (
          <div className="card table-wrap">
            {liveAlert && (
              <div style={{ marginBottom: 14, padding: '12px 16px', borderRadius: 12, background: '#ecfdf5', border: '2px solid #16a34a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ color: '#15803d', fontSize: 14 }}>🔔 Incoming Mart Order Request: {liveAlert.id}</strong>
                  <div style={{ fontSize: 12.5, color: '#374151' }}>{liveAlert.customer} • {liveAlert.items} • <strong>₹{liveAlert.total}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-green" onClick={async () => { await patchOrderStatus(liveAlert.id, 'Preparing'); setLiveAlert(null); notify(`${liveAlert.id} Accepted & Packing!`); }}>Accept & Pack</button>
                  <button className="btn" style={{ background: '#fee2e2', color: '#dc2626' }} onClick={async () => { const r = await patchOrderStatus(liveAlert.id, 'Rejected'); setLiveAlert(null); notify(r.rerouted ? `${liveAlert.id} forwarded to next nearby store!` : `${liveAlert.id} Rejected`); }}>Reject</button>
                </div>
              </div>
            )}
            <h3 style={{ fontWeight: 800, marginBottom: 12 }}>Mart Packing Queue</h3>
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.id}</strong><div style={{ fontSize: 11, color: '#6b7280' }}>{o.storeName}</div></td>
                    <td>{o.customer}</td>
                    <td>{o.items}</td>
                    <td><strong>₹{o.total}</strong></td>
                    <td><span className={`pill ${o.status === 'Rejected' ? 'pill-red' : o.status === 'Ready' || o.status === 'Delivered' ? 'pill-green' : 'pill-amber'}`}>{o.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {o.status === 'Placed' && (
                          <>
                            <button className="btn btn-green" onClick={async () => { await patchOrderStatus(o.id, 'Preparing'); notify(`${o.id} Accepted & Packing!`); }}>Accept & Pack</button>
                            <button className="btn" style={{ background: '#fee2e2', color: '#dc2626' }} onClick={async () => { const r = await patchOrderStatus(o.id, 'Rejected'); notify(r.rerouted ? `${o.id} forwarded to next store` : `${o.id} Rejected`); }}>Reject</button>
                          </>
                        )}
                        {(o.status === 'Accepted' || o.status === 'Preparing') && (
                          <button className="btn btn-green" onClick={async () => { await patchOrderStatus(o.id, 'Ready'); notify(`${o.id} Ready for Rider!`); }}>Mark Ready</button>
                        )}
                        {o.status === 'Ready' && <span style={{ fontSize: 12, color: '#15803d', fontWeight: 700 }}>Waiting for Rider (PIN {o.pin})</span>}
                        {o.status === 'Rejected' && <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 700 }}>Declined</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'mart' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 800 }}>Mart Inventory (SKUs Only)</h3>
              <button className="btn btn-green" onClick={() => { setEditingItem(null); setShowModal(true); }}><Plus size={15} /> Add Mart Product</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Product</th><th>Category</th><th>Variants</th><th>Price / MRP</th><th>Stock</th><th>Action</th></tr></thead>
                <tbody>
                  {martCatalog.map((m) => (
                    <tr key={m.id}>
                      <td><strong>{m.name}</strong><div style={{ fontSize: 11, color: '#6b7280' }}>{m.brand}</div></td>
                      <td>{m.category}</td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{m.variants}</td>
                      <td><strong>₹{m.price}</strong> <span style={{ textDecoration: 'line-through', color: '#9ca3af' }}>₹{m.mrp}</span></td>
                      <td>{m.stock}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className={`pill ${m.inStock ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer' }} onClick={() => setMartCatalog((p) => p.map((x) => (x.id === m.id ? { ...x, inStock: !x.inStock } : x)))}>{m.inStock ? 'In Stock' : 'Paused'}</button>
                          <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => { setEditingItem(m); setShowModal(true); }}>Edit</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'payouts' && (
          <LiveSettlementBoard vertical="Mart" onNotify={notify} />
        )}
      </main>

      {showModal && (
        <ProductUploadModal
          mode="mart"
          initialData={editingItem}
          onClose={() => { setShowModal(false); setEditingItem(null); }}
          onSave={async (saved) => {
            setMartCatalog((p) => (editingItem ? p.map((x) => (x.id === editingItem.id ? saved : x)) : [saved, ...p]));
            await fetch(`${API_BASE}/api/v1/catalog`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...saved, storeId: user.storeId || 'st_dark1', verticalType: 'mart' }),
            }).catch(() => {});
            notify(`${saved.name} saved!`);
            setShowModal(false);
            setEditingItem(null);
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
