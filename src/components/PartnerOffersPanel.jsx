import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Tag, X } from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';
import { ConfirmDialog, Spinner } from './UiFeedback';

/**
 * Shared Partner Offers manager (Food, Mart, Print) with product/category targeting and MongoDB persistence.
 */
export default function PartnerOffersPanel({
  verticalType = 'food',
  storeId = '',
  storeName = '',
  catalogItems = [],
  onNotify,
}) {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [itemSearch, setItemSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState('');
  const [confirmDeleteOffer, setConfirmDeleteOffer] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const defaultForm = {
    title: '',
    code: '',
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 100,
    minOrder: 199,
    scopeType: 'all',
    targetCategories: [],
    targetItemIds: [],
    active: true,
  };
  const [form, setForm] = useState(defaultForm);

  const categories = useMemo(() => {
    const set = new Set();
    catalogItems.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return Array.from(set);
  }, [catalogItems]);

  const itemNameMap = useMemo(() => {
    const map = new Map();
    catalogItems.forEach((i) => map.set(i.itemId || i.id, i.name));
    return map;
  }, [catalogItems]);

  const loadOffers = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/v1/partner/offers?verticalType=${encodeURIComponent(verticalType)}&storeId=${encodeURIComponent(storeId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && Array.isArray(d.offers)) setOffers(d.offers);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadOffers();
  }, [verticalType, storeId]);

  const openCreate = () => {
    setEditingId(null);
    setForm(defaultForm);
    setItemSearch('');
    setShowModal(true);
  };

  const openEdit = (of) => {
    setEditingId(of.id);
    setForm({
      title: of.title || '',
      code: of.code || '',
      discountType: of.discountType || 'percent',
      discountValue: of.discountValue ?? 20,
      maxDiscount: of.maxDiscount ?? 100,
      minOrder: of.minOrder ?? 199,
      scopeType: of.scopeType || 'all',
      targetCategories: Array.isArray(of.targetCategories) ? of.targetCategories : [],
      targetItemIds: Array.isArray(of.targetItemIds) ? of.targetItemIds : [],
      active: of.active !== false,
    });
    setItemSearch('');
    setShowModal(true);
  };

  const saveOffer = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || saving) return;
    setSaving(true);
    try {
      const targetItemNames = form.targetItemIds.map((id) => itemNameMap.get(id)).filter(Boolean);
      const payload = {
        id: editingId || `po_${Date.now()}`,
        storeId,
        storeName,
        verticalType,
        ...form,
        targetItemNames,
      };
      const res = await fetch(`${API_BASE}/api/v1/partner/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then((r) => r.json()).catch(() => null);

      if (res?.ok && res.offer) {
        setOffers((prev) => (editingId ? prev.map((x) => (x.id === editingId ? res.offer : x)) : [res.offer, ...prev]));
        onNotify?.(editingId ? 'Offer updated' : 'Offer created & saved');
      }
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (of) => {
    if (togglingId) return;
    const nextActive = !of.active;
    setTogglingId(of.id);
    try {
      await fetch(`${API_BASE}/api/v1/partner/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...of, active: nextActive }),
      }).catch(() => {});
      setOffers((prev) => prev.map((x) => (x.id === of.id ? { ...x, active: nextActive } : x)));
      onNotify?.(nextActive ? `${of.title} is now Live` : `${of.title} paused`);
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteOffer || deleting) return;
    setDeleting(true);
    try {
      await fetch(`${API_BASE}/api/v1/partner/offers/${encodeURIComponent(confirmDeleteOffer.id)}`, { method: 'DELETE' }).catch(() => {});
      setOffers((prev) => prev.filter((x) => x.id !== confirmDeleteOffer.id));
      onNotify?.('Offer removed');
      setConfirmDeleteOffer(null);
    } finally {
      setDeleting(false);
    }
  };

  const toggleCategory = (cat) => {
    setForm((prev) => ({
      ...prev,
      targetCategories: prev.targetCategories.includes(cat)
        ? prev.targetCategories.filter((c) => c !== cat)
        : [...prev.targetCategories, cat],
    }));
  };

  const toggleProduct = (id) => {
    setForm((prev) => ({
      ...prev,
      targetItemIds: prev.targetItemIds.includes(id)
        ? prev.targetItemIds.filter((x) => x !== id)
        : [...prev.targetItemIds, id],
    }));
  };

  const headingLabel =
    verticalType === 'food' ? 'Restaurant Offers' : verticalType === 'print' ? 'Print Hub Offers' : 'Mart Store Offers';
  const itemNoun = verticalType === 'food' ? 'Dishes' : verticalType === 'print' ? 'Templates' : 'Products';

  return (
    <div className="card" style={{ maxWidth: 820 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ fontWeight: 700, fontSize: 16 }}>{headingLabel}</h3>
          <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
            Set store-wide, category-wise, or specific product offers. Saved live to MongoDB.
          </p>
        </div>
        <button className="btn btn-green" onClick={openCreate}>
          <Plus size={14} /> Add Offer
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 20, color: '#64748b', fontSize: 13 }}>Loading offers...</div>
      ) : offers.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13, border: '1px dashed #cbd5e1', borderRadius: 12 }}>
          No offers created yet. Click <strong>Add Offer</strong> to target specific {itemNoun.toLowerCase()} or categories.
        </div>
      ) : (
        offers.map((of) => {
          const scopeLabel =
            of.scopeType === 'category'
              ? `Categories: ${(of.targetCategories || []).join(', ') || 'None selected'}`
              : of.scopeType === 'products'
                ? `${(of.targetItemIds || []).length} ${itemNoun}: ${(of.targetItemNames || []).slice(0, 3).join(', ')}${(of.targetItemNames || []).length > 3 ? '...' : ''}`
                : `All Store ${itemNoun}`;
          return (
            <div key={of.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{of.title}</strong>
                  {of.code && <span className="pill pill-blue" style={{ fontSize: 10.5 }}>{of.code}</span>}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
                  {of.discountType === 'percent'
                    ? `${of.discountValue}% OFF${of.maxDiscount ? ` up to ₹${of.maxDiscount}` : ''}`
                    : of.discountType === 'flat'
                      ? `Flat ₹${of.discountValue} OFF`
                      : 'Free Item / Add-on'}
                  {' • '}Min Order ₹{of.minOrder}
                </div>
                <div style={{ marginTop: 5, display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: '#0f766e', background: '#f0fdfa', padding: '3px 8px', borderRadius: 6, fontWeight: 600 }}>
                  <Tag size={11} /> {scopeLabel}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button className={`pill ${of.active ? 'pill-green' : 'pill-red'}`} style={{ cursor: 'pointer', border: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }} disabled={togglingId === of.id} onClick={() => toggleActive(of)}>
                  {togglingId === of.id && <Spinner size={11} />}
                  {of.active ? 'Live' : 'Paused'}
                </button>
                <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => openEdit(of)}>Edit</button>
                <button className="btn" style={{ padding: '4px 9px', fontSize: 11.5, background: '#fee2e2', color: '#dc2626' }} onClick={() => setConfirmDeleteOffer(of)}>Delete</button>
              </div>
            </div>
          );
        })
      )}

      {showModal && (
        <div className="modal-bg" onClick={() => setShowModal(false)}>
          <form className="card" style={{ width: 520, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()} onSubmit={saveOffer}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontWeight: 700 }}>{editingId ? 'Edit Offer' : `Create ${headingLabel.replace('s', '')}`}</h3>
              <button type="button" className="btn" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>

            <div style={{ display: 'grid', gap: 11 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>Offer Title *</label>
                  <input className="input" required placeholder="e.g. 50% OFF on Biryani" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>Promo Code</label>
                  <input className="input" placeholder="e.g. SAVE50" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>Discount Type</label>
                  <select className="select" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                    <option value="percent">% Percentage</option>
                    <option value="flat">Flat ₹ OFF</option>
                    <option value="free_item">Free Item</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>{form.discountType === 'percent' ? 'Discount (%)' : 'Value (₹)'}</label>
                  <input type="number" className="input" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>Min Order (₹)</label>
                  <input type="number" className="input" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} />
                </div>
              </div>

              {form.discountType === 'percent' && (
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>Max Discount Cap (₹, 0 = no cap)</label>
                  <input type="number" className="input" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })} />
                </div>
              )}

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 6 }}>Apply Offer On (Product Targeting)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                  {[
                    { id: 'all', label: `All ${itemNoun}` },
                    { id: 'category', label: 'By Category' },
                    { id: 'products', label: `Select ${itemNoun}` },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`btn ${form.scopeType === opt.id ? 'btn-primary' : ''}`}
                      style={{ justifyContent: 'center', fontSize: 12, padding: '7px 8px' }}
                      onClick={() => setForm({ ...form, scopeType: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {form.scopeType === 'category' && (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, maxHeight: 150, overflowY: 'auto' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 6, color: '#475569' }}>Select Categories:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {categories.map((cat) => {
                      const selected = form.targetCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: `1px solid ${selected ? '#15803d' : '#cbd5e1'}`,
                            background: selected ? '#dcfce7' : '#fff',
                            color: selected ? '#15803d' : '#475569',
                          }}
                        >
                          {selected ? '✓ ' : ''}{cat}
                        </button>
                      );
                    })}
                    {categories.length === 0 && <span style={{ fontSize: 12, color: '#64748b' }}>No categories found in catalog yet.</span>}
                  </div>
                </div>
              )}

              {form.scopeType === 'products' && (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 10 }}>
                  <input
                    className="input"
                    style={{ marginBottom: 8, fontSize: 12 }}
                    placeholder={`Search ${itemNoun.toLowerCase()}...`}
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                  />
                  <div style={{ maxHeight: 165, overflowY: 'auto', display: 'grid', gap: 5 }}>
                    {catalogItems
                      .filter((i) => !itemSearch.trim() || (i.name || '').toLowerCase().includes(itemSearch.trim().toLowerCase()))
                      .map((i) => {
                        const id = i.itemId || i.id;
                        const checked = form.targetItemIds.includes(id);
                        return (
                          <label key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 6px', borderRadius: 6, background: checked ? '#f0fdf4' : 'transparent', cursor: 'pointer', fontSize: 12.5 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <input type="checkbox" checked={checked} onChange={() => toggleProduct(id)} />
                              <strong>{i.name}</strong>
                              <span style={{ color: '#64748b', fontSize: 11 }}>({i.category || 'General'})</span>
                            </span>
                            <span style={{ fontWeight: 700 }}>₹{i.price}</span>
                          </label>
                        );
                      })}
                    {catalogItems.length === 0 && <span style={{ fontSize: 12, color: '#64748b' }}>No items in catalog yet.</span>}
                  </div>
                </div>
              )}

              <label style={{ fontSize: 12.5, fontWeight: 700 }}>
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active (Live immediately)
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                <button type="button" className="btn" disabled={saving} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-green" disabled={saving}>
                  {saving && <Spinner size={14} />}
                  {saving ? 'Saving...' : 'Save Offer'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDeleteOffer}
        title="Delete Offer"
        message={confirmDeleteOffer ? `Remove "${confirmDeleteOffer.title}" from your active offers?` : ''}
        confirmLabel="Delete Offer"
        busy={deleting}
        onCancel={() => setConfirmDeleteOffer(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
