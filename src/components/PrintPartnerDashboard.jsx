import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Printer, FileText, Sliders, Wallet, Tag, Star,
  LogOut, Menu, X, Plus, CheckCircle2, TrendingUp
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
  { id: 'overview', label: '1. Print Hub Overview', icon: LayoutDashboard },
  { id: 'jobs', label: '2. Print Orders', icon: Printer },
  { id: 'templates', label: '3. Templates & Sheets', icon: FileText },
  { id: 'rates', label: '4. Paper & Print Rates', icon: Sliders },
  { id: 'offers', label: '5. Print Offers', icon: Tag },
  { id: 'payouts', label: '6. Settlements & GST', icon: Wallet },
  { id: 'reviews', label: '7. Customer Reviews', icon: Star },
];

export default function PrintPartnerDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('jobs');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();
  const [hubOpen, setHubOpen] = useState(true);
  const [toast, setToast] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(false);
  const [busyJobId, setBusyJobId] = useState('');
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [tplSearch, setTplSearch] = useState('');
  const [tplApprovalFilter, setTplApprovalFilter] = useState('all');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const [jobs, setJobs] = useState([]);
  const [previewJob, setPreviewJob] = useState(null);

  const mapPrintJob = (o) => ({
    id: o.orderId,
    customer: o.customerName,
    fileName: o.printFileName || 'Customer_Print_Order.pdf',
    fileUrl: o.printFileUrl || '',
    specs: o.itemsSummary,
    total: o.total,
    status: o.status,
    pin: o.deliveryPin,
  });

  useEffect(() => {
    requestWebNotificationPermission();
    fetch(`${API_BASE}/api/v1/orders?vertical=Print`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.orders)) {
          const list = d.orders.map(mapPrintJob);
          setJobs(list);
          if (list.some((x) => x.status === 'Placed')) startOrderRingLoop();
        }
      })
      .catch(() => {});

    return subscribeOrderEvents({
      onNewOrder: (o) => {
        if (o.vertical !== 'Print') return;
        const mapped = mapPrintJob(o);
        setJobs((prev) => [mapped, ...prev.filter((x) => x.id !== mapped.id)]);
        startOrderRingLoop();
        showOrderWebNotification({
          title: `🖨️ New Print Job ${mapped.id}`,
          body: `${mapped.customer} • ${mapped.specs} • ₹${mapped.total}`,
          tag: mapped.id,
        });
        notify(`🔔 New Print Job: ${mapped.id} (₹${mapped.total})`);
      },
      onUpdatedOrder: (o) => {
        if (o.vertical !== 'Print') return;
        const mapped = mapPrintJob(o);
        setJobs((prev) => {
          const next = prev.map((x) => (x.id === mapped.id ? mapped : x));
          if (!next.some((x) => x.status === 'Placed')) stopOrderRingLoop();
          return next;
        });
      },
    });
  }, []);

  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/catalog?verticalType=print&includeUnapproved=true`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.items)) {
          setTemplates(d.items.map((x) => ({ ...x, id: x.itemId || x.id })));
        }
      })
      .catch(() => {});
    return subscribeListingEvents({
      onListingUpdated: ({ item }) => {
        if (!item || item.verticalType !== 'print') return;
        setTemplates((prev) => prev.map((x) => ((x.id === item.itemId || x.itemId === item.itemId) ? { ...x, approvalStatus: item.approvalStatus, rejectionReason: item.rejectionReason } : x)));
        notify(item.approvalStatus === 'approved' ? `✅ ${item.name} approved & live!` : `❌ ${item.name} rejected: ${item.rejectionReason}`);
      },
    });
  }, []);

  const [rates, setRates] = useState({ bwPage: 3, colorPage: 10, passport8: 39, glossy4x6: 29, spiralBinding: 25 });

  return (
    <div className={`layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/winkit_logo.png" alt="Winkit" style={{ height: 28 }} />
          <span className="pill pill-blue">PRINT HUB</span>
        </div>
        <button className="btn" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <aside className={`sidebar ${mobileMenu ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <SidebarBrand collapsed={sidebarCollapsed} onToggle={toggleSidebar} badge="PRINT" badgeBg="rgba(59,130,246,0.25)" badgeColor="#93c5fd" />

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
          <div style={{ color: '#94a3b8', fontSize: 11 }}>{user.email} • 4.9★</div>
          <button onClick={onLogout} style={{ marginTop: 10, width: '100%', padding: '7px 10px', borderRadius: 8, border: 'none', background: '#334155', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900 }}>{user.name} — Winkit Print Hub</h1>
            <p style={{ color: '#6b7280', fontSize: 12.5 }}>Document Printing, Passport Photos, Activity Sheets & 15-Min SLA</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' }} onClick={async () => { const p = await unlockAlertsAndNotifications(); notify(p === 'granted' ? '🔔 Sound & Desktop Alerts Enabled!' : `Alert sound unlocked (${p})`); }}>
              🔔 Enable Sound &amp; Alerts
            </button>
            <button className={`btn ${hubOpen ? 'btn-green' : 'btn-primary'}`} onClick={() => { setHubOpen(!hubOpen); notify(`Print Hub is now ${!hubOpen ? 'ONLINE' : 'OFFLINE'}`); }}>
              {hubOpen ? '🟢 Printers ONLINE' : '🔴 Printers OFFLINE'}
            </button>
          </div>
        </div>

        {tab === 'overview' && (
          <LiveAnalyticsBoard vertical="Print" accent="#2563eb" />
        )}

        {tab === 'jobs' && (() => {
          const filteredJobs = jobs.filter((j) => {
            if (jobStatusFilter !== 'all' && j.status !== jobStatusFilter) return false;
            const q = jobSearch.trim().toLowerCase();
            if (!q) return true;
            return (
              (j.id || '').toLowerCase().includes(q) ||
              (j.customer || '').toLowerCase().includes(q) ||
              (j.fileName || '').toLowerCase().includes(q)
            );
          });
          const statuses = Array.from(new Set(jobs.map((j) => j.status).filter(Boolean)));
          return (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontWeight: 600 }}>Print Orders</h3>
                <span className="pill pill-blue">{jobs.length} total</span>
              </div>
              <TableToolbar
                search={jobSearch}
                onSearch={setJobSearch}
                searchPlaceholder="Search order, customer, file..."
                totalCount={jobs.length}
                filteredCount={filteredJobs.length}
                filters={[
                  {
                    value: jobStatusFilter,
                    onChange: setJobStatusFilter,
                    options: [
                      { value: 'all', label: 'All Statuses' },
                      ...statuses.map((s) => ({ value: s, label: s })),
                    ],
                  },
                ]}
              />
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order &amp; PIN</th>
                      <th>Customer</th>
                      <th>File &amp; Specs</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.map((j) => {
                      const statusCls =
                        j.status === 'Delivered' || j.status === 'Ready' || j.status === 'Ready for Rider'
                          ? 'pill-green'
                          : j.status === 'Cancelled' || j.status === 'Rejected'
                            ? 'pill-red'
                            : j.status === 'Placed'
                              ? 'pill-amber'
                              : 'pill-blue';
                      return (
                        <tr key={j.id}>
                          <td>
                            <strong>{j.id}</strong>
                            <div style={{ fontSize: 11, color: '#64748b' }}>PIN: <code>{j.pin}</code></div>
                          </td>
                          <td>{j.customer}</td>
                          <td style={{ maxWidth: 280 }}>
                            <div title={j.fileName} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                              <FileText size={13} style={{ flexShrink: 0, color: '#475569' }} />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>
                                {j.fileName}
                              </span>
                            </div>
                            <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>{j.specs}</div>
                          </td>
                          <td><strong>₹{j.total}</strong></td>
                          <td><span className={`pill ${statusCls}`}>{j.status}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                              {j.fileUrl && (
                                <button
                                  type="button"
                                  className="btn"
                                  style={{ padding: '5px 9px', fontSize: 11.5, background: '#dbeafe', color: '#1d4ed8' }}
                                  onClick={() => setPreviewJob(j)}
                                >
                                  View &amp; Print
                                </button>
                              )}
                              {j.status === 'Placed' && (
                                <>
                                  <button
                                    className="btn btn-green"
                                    style={{ padding: '5px 9px', fontSize: 11.5 }}
                                    disabled={busyJobId === j.id}
                                    onClick={async () => {
                                      setBusyJobId(j.id);
                                      try {
                                        await patchOrderStatus(j.id, 'Preparing');
                                        notify(`${j.id} Accepted & Printing`);
                                      } finally {
                                        setBusyJobId('');
                                      }
                                    }}
                                  >
                                    {busyJobId === j.id && <Spinner size={12} />}
                                    Accept &amp; Print
                                  </button>
                                  <button
                                    className="btn"
                                    disabled={busyJobId === j.id}
                                    style={{ padding: '5px 9px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }}
                                    onClick={async () => {
                                      setBusyJobId(j.id);
                                      try {
                                        await patchOrderStatus(j.id, 'Rejected');
                                        notify(`${j.id} Rejected`);
                                      } finally {
                                        setBusyJobId('');
                                      }
                                    }}
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                              {(j.status === 'Accepted' || j.status === 'Preparing') && (
                                <button
                                  className="btn btn-green"
                                  style={{ padding: '5px 9px', fontSize: 11.5 }}
                                  disabled={busyJobId === j.id}
                                  onClick={async () => {
                                    setBusyJobId(j.id);
                                    try {
                                      await patchOrderStatus(j.id, 'Ready');
                                      notify(`${j.id} printed & sealed`);
                                    } finally {
                                      setBusyJobId('');
                                    }
                                  }}
                                >
                                  {busyJobId === j.id ? <Spinner size={12} /> : <CheckCircle2 size={13} />}
                                  Mark Ready
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredJobs.length === 0 && (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>No matching print orders.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {tab === 'templates' && (() => {
          const filteredTemplates = templates.filter((p) => {
            const st = p.approvalStatus || 'approved';
            if (tplApprovalFilter !== 'all' && st !== tplApprovalFilter) return false;
            const q = tplSearch.trim().toLowerCase();
            if (!q) return true;
            return (p.name || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q);
          });
          return (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 600 }}>Printable Templates &amp; Activity Sheets</h3>
              <button className="btn btn-primary" onClick={() => { setEditingItem(null); setShowModal(true); }}><Plus size={15} /> Add Print Template</button>
            </div>
            <TableToolbar
              search={tplSearch}
              onSearch={setTplSearch}
              searchPlaceholder="Search template or category..."
              totalCount={templates.length}
              filteredCount={filteredTemplates.length}
              filters={[
                {
                  value: tplApprovalFilter,
                  onChange: setTplApprovalFilter,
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
                <thead><tr><th>Template</th><th>Category</th><th>Paper GSM</th><th>Price / MRP</th><th>Approval</th><th>Action</th></tr></thead>
                <tbody>
                  {filteredTemplates.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong></td>
                      <td>{p.category}</td>
                      <td>{p.paperGsm}</td>
                      <td><strong>₹{p.price}</strong> <span style={{ textDecoration: 'line-through', color: '#9ca3af' }}>₹{p.mrp}</span></td>
                      <td>
                        <span className={`pill ${p.approvalStatus === 'pending' ? 'pill-amber' : p.approvalStatus === 'rejected' ? 'pill-red' : 'pill-green'}`}>
                          {p.approvalStatus === 'pending' ? 'Pending Review' : p.approvalStatus === 'rejected' ? 'Rejected' : 'Live'}
                        </span>
                        {p.approvalStatus === 'rejected' && p.rejectionReason && (
                          <div style={{ fontSize: 10.5, color: '#dc2626', marginTop: 2 }}>{p.rejectionReason}</div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => { setEditingItem(p); setShowModal(true); }}>Edit</button>
                          <button
                            className="btn"
                            style={{ padding: '4px 9px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }}
                            onClick={() => setConfirmDeleteItem(p)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredTemplates.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>No matching templates.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          );
        })()}

        {tab === 'rates' && (
          <div className="card" style={{ maxWidth: 640 }}>
            <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Paper & Print Rate Card (₹)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>A4 B&W (per page)</label><input type="number" className="input" value={rates.bwPage} onChange={(e) => setRates({ ...rates, bwPage: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>A4 Color (per page)</label><input type="number" className="input" value={rates.colorPage} onChange={(e) => setRates({ ...rates, colorPage: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Passport Photos (8 pcs)</label><input type="number" className="input" value={rates.passport8} onChange={(e) => setRates({ ...rates, passport8: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Glossy Photo (4x6)</label><input type="number" className="input" value={rates.glossy4x6} onChange={(e) => setRates({ ...rates, glossy4x6: Number(e.target.value) })} /></div>
              <div><label style={{ fontSize: 12, fontWeight: 700 }}>Spiral Binding</label><input type="number" className="input" value={rates.spiralBinding} onChange={(e) => setRates({ ...rates, spiralBinding: Number(e.target.value) })} /></div>
            </div>
            <button className="btn btn-green" style={{ marginTop: 14 }} onClick={() => notify('Print rates saved!')}>Save Rate Card</button>
          </div>
        )}

        {tab === 'offers' && (
          <PartnerOffersPanel
            verticalType="print"
            storeId={user.storeId || 'st_print1'}
            storeName={user.storeName || user.name || 'Print Hub'}
            catalogItems={templates}
            onNotify={notify}
          />
        )}

        {tab === 'payouts' && (
          <LiveSettlementBoard vertical="Print" onNotify={notify} />
        )}

        {tab === 'reviews' && (
          <PartnerReviewsPanel storeId={user.storeId || 'st_print1'} vertical="Print" onNotify={notify} />
        )}
      </main>

      {showModal && (
        <ProductUploadModal
          mode="print"
          initialData={editingItem}
          onClose={() => { setShowModal(false); setEditingItem(null); }}
          onSave={async (saved) => {
            try {
              const res = await fetch(`${API_BASE}/api/v1/catalog`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...saved,
                  storeId: user.storeId || 'st_print1',
                  verticalType: 'print',
                  submittedByRole: user.role || 'print_partner',
                  submittedBy: {
                    partnerName: user.name || 'Print Partner',
                    partnerEmail: user.email || '',
                    storeId: user.storeId || 'st_print1',
                    storeName: user.storeName || user.name || 'Print Studio',
                    role: user.role || 'print_partner',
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
              };
              setTemplates((p) => (editingItem ? p.map((x) => (x.id === editingItem.id ? item : x)) : [item, ...p]));
              notify(`${saved.name} submitted for Super Admin approval!`);
            } catch (_) {
              setTemplates((p) => (editingItem ? p.map((x) => (x.id === editingItem.id ? saved : x)) : [{ ...saved, approvalStatus: 'pending' }, ...p]));
              notify(`${saved.name} saved locally!`);
            }
            setShowModal(false);
            setEditingItem(null);
          }}
        />
      )}

      {previewJob && (
        <div
          onClick={() => setPreviewJob(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: 18,
              width: 'min(820px, 95vw)',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
            }}
          >
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <strong style={{ fontSize: 16 }}>{previewJob.id} • {previewJob.fileName}</strong>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{previewJob.specs}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-green"
                  onClick={() => {
                    const inlineUrl = `${API_BASE}/api/v1/print-preview?url=${encodeURIComponent(previewJob.fileUrl)}`;
                    const w = window.open(inlineUrl, '_blank', 'width=900,height=700');
                    if (w) {
                      setTimeout(() => { try { w.print(); } catch {} }, 800);
                    }
                  }}
                >
                  <Printer size={15} /> Print Document
                </button>
                <button
                  className="btn"
                  style={{ background: '#f1f5f9', color: '#0f172a' }}
                  onClick={() => setPreviewJob(null)}
                >
                  Close
                </button>
              </div>
            </div>
            <div style={{ flex: 1, background: '#f8fafc', padding: 16, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 420 }}>
              {/\.(png|jpe?g|webp|gif)$/i.test(previewJob.fileUrl) || /\.(png|jpe?g|webp|gif)$/i.test(previewJob.fileName) ? (
                <img
                  src={`${API_BASE}/api/v1/print-preview?url=${encodeURIComponent(previewJob.fileUrl)}`}
                  alt={previewJob.fileName}
                  style={{ maxWidth: '100%', maxHeight: '72vh', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                />
              ) : (
                <iframe
                  title={previewJob.fileName}
                  src={`${API_BASE}/api/v1/print-preview?url=${encodeURIComponent(previewJob.fileUrl)}`}
                  style={{ width: '100%', height: '72vh', border: 'none', borderRadius: 10, background: '#fff' }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDeleteItem}
        title="Delete Print Template"
        message={confirmDeleteItem ? `Remove "${confirmDeleteItem.name}" from Print Hub?` : ''}
        confirmLabel="Delete Template"
        busy={deletingItem}
        onCancel={() => setConfirmDeleteItem(null)}
        onConfirm={async () => {
          if (!confirmDeleteItem || deletingItem) return;
          setDeletingItem(true);
          try {
            const itemId = confirmDeleteItem.itemId || confirmDeleteItem.id;
            await fetch(`${API_BASE}/api/v1/catalog/${encodeURIComponent(itemId)}`, { method: 'DELETE' }).catch(() => {});
            setTemplates((prev) => prev.filter((x) => (x.itemId || x.id) !== itemId));
            notify(`${confirmDeleteItem.name} deleted`);
            setConfirmDeleteItem(null);
          } finally {
            setDeletingItem(false);
          }
        }}
      />

      <ModernToast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
