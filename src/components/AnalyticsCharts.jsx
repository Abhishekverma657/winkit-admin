import { useEffect, useState, useCallback } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { TrendingUp, ShoppingBag, IndianRupee, CheckCircle2, CreditCard, Activity } from 'lucide-react';
import { API_BASE, subscribeOrderEvents } from '../utils/realtimeOrders';
import { Spinner, TableToolbar } from './UiFeedback';

export default function LiveAnalyticsBoard({ vertical = 'All', accent = '#e23744', onOpenThemes }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(() => {
    fetch(`${API_BASE}/api/v1/analytics/overview?vertical=${encodeURIComponent(vertical)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [vertical]);

  useEffect(() => {
    loadAnalytics();
    return subscribeOrderEvents({
      onNewOrder: () => loadAnalytics(),
      onOrderStatus: () => loadAnalytics(),
    });
  }, [loadAnalytics]);

  const k = data?.kpis || {
    totalGmv: 0, todayGmv: 0, totalOrders: 0, todayOrders: 0,
    activeOrders: 0, deliveredOrders: 0, avgOrderValue: 0,
    paidGmv: 0, codGmv: 0, paidCount: 0, codCount: 0,
    openStores: 0, totalStores: 0, onlineRiders: 0, totalCatalogItems: 0,
  };

  const daily = data?.dailyTrend || [];
  const hourly = data?.hourlyTrend || [];
  const verticalSplit = (data?.verticalSplit || []).filter((v) => v.value > 0 || v.orders > 0);
  const statusList = data?.statusBreakdown || [];

  const kpiCards = [
    {
      title: vertical === 'All' ? 'Total Live GMV' : `${vertical} Total GMV`,
      value: `₹${k.totalGmv.toLocaleString('en-IN')}`,
      sub: `Today: ₹${k.todayGmv.toLocaleString('en-IN')} (${k.todayOrders} orders)`,
      grad: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
      bg: 'linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)',
      border: '#a7f3d0',
      icon: IndianRupee,
    },
    {
      title: 'Live & Total Orders',
      value: `${k.totalOrders}`,
      sub: `${k.activeOrders} Active • ${k.deliveredOrders} Delivered`,
      grad: 'linear-gradient(135deg, #e11d48 0%, #fb7185 100%)',
      bg: 'linear-gradient(135deg, #fff1f2 0%, #ffffff 100%)',
      border: '#fecdd3',
      icon: ShoppingBag,
    },
    {
      title: 'Online vs COD Split',
      value: `₹${k.paidGmv.toLocaleString('en-IN')}`,
      sub: `${k.paidCount} Online Paid • ${k.codCount} COD (₹${k.codGmv.toLocaleString('en-IN')})`,
      grad: 'linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)',
      bg: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)',
      border: '#bfdbfe',
      icon: CreditCard,
    },
    {
      title: vertical === 'All' ? 'Network & Avg Order' : 'Catalog & Avg Order',
      value: `₹${k.avgOrderValue.toLocaleString('en-IN')}`,
      sub: vertical === 'All'
        ? `${k.openStores}/${k.totalStores} Stores Open • ${k.onlineRiders} Riders`
        : `${k.totalCatalogItems} Live Items • ${k.deliveredOrders} Completed`,
      grad: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)',
      bg: 'linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%)',
      border: '#ddd6fe',
      icon: Activity,
    },
  ];

  return (
    <div>
      {/* Colorful Real-Time KPI Cards */}
      <div className="kpi-grid" style={{ marginBottom: 18 }}>
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="card"
              style={{
                background: c.bg,
                border: `1.5px solid ${c.border}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>{c.title}</div>
                <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4, color: '#0f172a' }}>
                  {loading ? '...' : c.value}
                </div>
                <div style={{ fontSize: 11.5, color: '#334155', fontWeight: 700, marginTop: 4 }}>
                  {c.sub}
                </div>
              </div>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: c.grad,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  flexShrink: 0,
                  boxShadow: '0 6px 14px rgba(0,0,0,0.12)',
                }}
              >
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 1: 7-Day Revenue Area Chart + Vertical/Status Donut */}
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} color={accent} /> 7-Day Live Revenue &amp; Orders
            </h3>
            <span className="pill pill-green">MongoDB Live</span>
          </div>
          <div style={{ width: '100%', height: 230 }}>
            <ResponsiveContainer>
              <AreaChart data={daily} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id={`gradGmv-${vertical}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id={`gradCod-${vertical}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b', fontWeight: 700 }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                  formatter={(val, name) => [`₹${Number(val).toLocaleString('en-IN')}`, name === 'gmv' ? 'Total GMV' : 'Online Paid']}
                />
                <Legend />
                <Area type="monotone" dataKey="gmv" name="Total GMV" stroke="#10b981" strokeWidth={3} fill={`url(#gradGmv-${vertical})`} />
                <Area type="monotone" dataKey="paid" name="Online Paid" stroke="#6366f1" strokeWidth={2.5} fill={`url(#gradCod-${vertical})`} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={18} color="#8b5cf6" /> {vertical === 'All' ? 'Vertical Revenue Share' : 'Live Order Status Split'}
            </h3>
            {onOpenThemes && (
              <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={onOpenThemes}>
                Theme Studio →
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ width: 210, height: 210, margin: '0 auto' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={vertical === 'All' ? (verticalSplit.length ? verticalSplit : [{ name: 'No orders yet', value: 1, color: '#cbd5e1' }]) : (statusList.length ? statusList : [{ name: 'No orders', count: 1, color: '#cbd5e1' }])}
                    dataKey={vertical === 'All' ? 'value' : 'count'}
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {(vertical === 'All' ? (verticalSplit.length ? verticalSplit : [{ color: '#cbd5e1' }]) : (statusList.length ? statusList : [{ color: '#cbd5e1' }])).map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => vertical === 'All' ? `₹${Number(val).toLocaleString('en-IN')}` : `${val} orders`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              {(vertical === 'All' ? verticalSplit : statusList).map((item) => (
                <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, padding: '6px 10px', background: '#f8fafc', borderRadius: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 800 }}>
                    <span style={{ width: 11, height: 11, borderRadius: 99, background: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <strong style={{ fontSize: 12.5 }}>
                    {vertical === 'All' ? `₹${item.value.toLocaleString('en-IN')} (${item.pct}%)` : `${item.count} orders`}
                  </strong>
                </div>
              ))}
              {((vertical === 'All' ? verticalSplit : statusList).length === 0) && (
                <div style={{ fontSize: 12.5, color: '#64748b' }}>Place an order to see live breakdown!</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Hourly Order Volume Colorful Bar Chart */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontWeight: 800 }}>📊 Peak Hours Order &amp; GMV Distribution</h3>
          <span className="pill pill-blue">Auto-updates on every order</span>
        </div>
        <div style={{ width: '100%', height: 210 }}>
          <ResponsiveContainer>
            <BarChart data={hourly} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#64748b', fontWeight: 700 }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                formatter={(val, name) => [name === 'gmv' ? `₹${Number(val).toLocaleString('en-IN')}` : `${val} orders`, name === 'gmv' ? 'Revenue' : 'Orders']}
              />
              <Legend />
              <Bar dataKey="orders" name="Orders" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              <Bar dataKey="gmv" name="Revenue (₹)" fill={accent} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function LiveSettlementBoard({ vertical = 'All', isAdmin = false, onNotify }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [settlingId, setSettlingId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadSettlements = useCallback(() => {
    fetch(`${API_BASE}/api/v1/finance/settlements?vertical=${encodeURIComponent(vertical)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.settlements)) setRows(d.settlements);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [vertical]);

  useEffect(() => {
    loadSettlements();
    return subscribeOrderEvents({
      onNewOrder: () => loadSettlements(),
      onOrderStatus: () => loadSettlements(),
    });
  }, [loadSettlements]);

  const releasePayout = async (row) => {
    if (settlingId) return;
    setSettlingId(row.storeId);
    try {
      const r = await fetch(`${API_BASE}/api/v1/finance/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId: row.storeId, amount: row.netPayout }),
      }).then((x) => x.json()).catch(() => ({ ok: false }));
      if (r.ok) {
        loadSettlements();
        onNotify?.(`Released ₹${row.netPayout.toLocaleString('en-IN')} payout to ${row.name}`);
      }
    } finally {
      setSettlingId('');
    }
  };

  const totalGross = rows.reduce((s, r) => s + r.gross, 0);
  const totalComm = rows.reduce((s, r) => s + r.commissionAmt, 0);
  const totalNet = rows.reduce((s, r) => s + r.netPayout, 0);

  return (
    <div>
      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #fff 100%)', border: '1.5px solid #a7f3d0' }}>
          <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Gross Order Sales</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>₹{totalGross.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 11.5, color: '#15803d', fontWeight: 700 }}>{rows.reduce((s, r) => s + r.orderCount, 0)} live orders</div>
        </div>
        <div className="card" style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #fff 100%)', border: '1.5px solid #fecdd3' }}>
          <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Platform Commission</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4, color: '#e11d48' }}>₹{totalComm.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 11.5, color: '#475569', fontWeight: 700 }}>Auto-calculated per vertical</div>
        </div>
        <div className="card" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #fff 100%)', border: '1.5px solid #bfdbfe' }}>
          <div style={{ fontSize: 12, color: '#475569', fontWeight: 800 }}>Net Partner Payout</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4, color: '#1d4ed8' }}>₹{totalNet.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 11.5, color: '#15803d', fontWeight: 700 }}>Direct Bank / UPI Settlement</div>
        </div>
      </div>

      <div className="card table-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontWeight: 800 }}>{isAdmin ? 'Live Partner Settlements & Payouts' : 'Live Settlements & GST'}</h3>
          <span className="pill pill-green">Real-Time MongoDB</span>
        </div>
        {loading ? (
          <div style={{ padding: 20, color: '#6b7280' }}>Loading settlements...</div>
        ) : (() => {
          const filteredRows = rows.filter((r) => {
            if (statusFilter === 'settled' && !r.settled) return false;
            if (statusFilter === 'pending' && r.settled) return false;
            const q = search.trim().toLowerCase();
            if (!q) return true;
            return (r.name || '').toLowerCase().includes(q) || (r.vertical || '').toLowerCase().includes(q);
          });
          return (
          <>
          <TableToolbar
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Search partner or vertical..."
            totalCount={rows.length}
            filteredCount={filteredRows.length}
            filters={[
              {
                value: statusFilter,
                onChange: setStatusFilter,
                options: [
                  { value: 'all', label: 'All Payouts' },
                  { value: 'pending', label: 'Pending Payout' },
                  { value: 'settled', label: 'Settled' },
                ],
              },
            ]}
          />
          <table>
            <thead>
              <tr>
                <th>Partner</th>
                <th>Orders</th>
                <th>Gross Sales</th>
                <th>Commission</th>
                <th>GST (18% on Comm)</th>
                <th>Net Payout</th>
                <th>{isAdmin ? 'Action' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((r) => (
                <tr key={r.storeId}>
                  <td><strong>{r.name}</strong><div style={{ fontSize: 11, color: '#6b7280' }}>{r.vertical}</div></td>
                  <td>{r.orderCount} ({r.deliveredCount} delivered)</td>
                  <td>₹{r.gross.toLocaleString('en-IN')}</td>
                  <td>{r.commPct}% (₹{r.commissionAmt.toLocaleString('en-IN')})</td>
                  <td>₹{r.gstOnComm.toLocaleString('en-IN')}</td>
                  <td><strong style={{ color: '#15803d' }}>₹{r.netPayout.toLocaleString('en-IN')}</strong></td>
                  <td>
                    {isAdmin ? (
                      r.settled ? (
                        <span className="pill pill-green">Settled ✓</span>
                      ) : (
                        <button
                          className="btn btn-green"
                          disabled={r.netPayout <= 0 || settlingId === r.storeId}
                          onClick={() => releasePayout(r)}
                        >
                          {settlingId === r.storeId && <Spinner size={13} />}
                          {settlingId === r.storeId ? 'Releasing...' : 'Release Payout'}
                        </button>
                      )
                    ) : (
                      <span className={`pill ${r.settled ? 'pill-green' : 'pill-amber'}`}>
                        {r.settled ? 'Settled ✓' : (r.netPayout > 0 ? 'Pending Payout' : 'No Sales Yet')}
                      </span>
                    )}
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
  );
}
