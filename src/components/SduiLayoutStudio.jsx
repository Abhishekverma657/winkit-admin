import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  Eye,
  EyeOff,
  Upload,
  Sparkles,
  Check,
  Loader2,
  LayoutGrid,
} from 'lucide-react';

const WIDGET_PRESETS = [
  { id: 'bento_1_plus_4', label: '1+4 Bento', desc: '1 tall left + 4 right' },
  { id: 'hero_plus_grid', label: 'Custom Grid', desc: 'Flexible N-column grid' },
  { id: 'promo_grid', label: '2x2 Deal Grid', desc: '4 balanced promo tiles' },
  { id: 'story_3_col', label: '3-Card Story', desc: '3 tall vertical cards' },
  { id: 'spotlight_banner', label: 'Spotlight Hero', desc: 'Full-width CTA card' },
  { id: 'horizontal_slider', label: 'Horizontal Slider', desc: 'Swipeable card strip' },
  { id: 'split_2_col', label: '2-Col Split', desc: '50/50 wide cards' },
  { id: 'asymmetric_1_2', label: 'Asymmetric 1+2', desc: '1 tall left + 2 right' },
];

const THEME_SWATCHES = [
  { name: 'Spice Amber', gradStart: '#9A3412', gradEnd: '#7C2D12', textColor: '#FFFFFF' },
  { name: 'Crimson Heat', gradStart: '#991B1B', gradEnd: '#7F1D1D', textColor: '#FFFFFF' },
  { name: 'Fresh Emerald', gradStart: '#065F46', gradEnd: '#064E3B', textColor: '#FFFFFF' },
  { name: 'Midnight Slate', gradStart: '#1E293B', gradEnd: '#0F172A', textColor: '#FFFFFF' },
  { name: 'Warm Cream', gradStart: '#FEF3C7', gradEnd: '#FDE68A', textColor: '#111827' },
  { name: 'Royal Indigo', gradStart: '#3730A3', gradEnd: '#1E1B4B', textColor: '#FFFFFF' },
];

const SUBTAB_SUGGESTIONS = {
  mart: ['All', 'Winter', 'Electronics', 'Beauty', 'Gifting', 'Fresh'],
  food: ['All', 'Offers', 'Pizza', 'Burger', 'Biryani', 'Desserts'],
  print: ['All'],
  all: ['All'],
};

const makeEmptySlot = (idx) => ({
  id: `slot_${Date.now()}_${idx}`,
  title: `Promo Card ${idx + 1}`,
  subtitle: 'Tap to explore',
  badge: 'NEW',
  badgeBg: '#10B981',
  badgeText: '#052E16',
  emoji: '✨',
  imageUrl: '',
  colSpan: 1,
  action: 'subtab:All',
});

const SUBTAB_STARTERS = {
  winter: { title: 'WINTER COZY ESSENTIALS', sub: 'Blankets, heaters, hot cocoa & moisturizers', emoji: '❄️', gs: '#1E3A8A', ge: '#0F172A' },
  electronics: { title: 'TECH & GADGETS FLASH SALE', sub: 'Earbuds, 20W chargers & smart accessories', emoji: '🎧', gs: '#0F172A', ge: '#1E293B' },
  beauty: { title: 'GLOW & SKINCARE STUDIO', sub: 'Serums, sunscreens & daily beauty care', emoji: '💄', gs: '#831843', ge: '#500724' },
  gifting: { title: 'PREMIUM GIFTING LOUNGE', sub: 'Chocolates, hampers & celebration combos', emoji: '🎁', gs: '#581C87', ge: '#3B0764' },
  fresh: { title: 'FARM FRESH PRODUCE', sub: 'Fruits, vegetables & dairy in 8 mins', emoji: '🥬', gs: '#065F46', ge: '#064E3B' },
  burger: { title: 'CRISPY SMASH BURGERS', sub: 'Double patty burgers, fries & thick shakes', emoji: '🍔', gs: '#9A3412', ge: '#7C2D12' },
  desserts: { title: 'SWEET CRAVINGS BAKERY', sub: 'Tiramisu, pastries, cakes & ice creams', emoji: '🍰', gs: '#831843', ge: '#500724' },
  offers: { title: 'SUPER SAVER DEALS', sub: 'Flat discounts & free delivery combos', emoji: '🏷️', gs: '#991B1B', ge: '#7F1D1D' },
};

const makeNewSection = (tab = 'food', subTab = 'All') => {
  const starter = SUBTAB_STARTERS[subTab.toLowerCase()];
  return {
    id: `sec_${Date.now()}`,
    name: `${tab.toUpperCase()} • ${subTab}`,
    tab,
    subTab,
    active: true,
    order: 1,
    widgetType: 'hero_plus_grid',
    columns: 2,
    gap: 10,
    radius: 16,
    padding: 12,
    minHeight: 108,
    bgType: 'gradient',
    gradStart: starter?.gs || '#1E293B',
    gradEnd: starter?.ge || '#0F172A',
    bgImageUrl: '',
    textColor: '#FFFFFF',
    showHeader: true,
    heroTitle: starter?.title || `${subTab.toUpperCase()} SPECIALS`,
    heroSubtitle: starter?.sub || `Curated ${subTab} picks delivered fast`,
    heroBadge: 'FEATURED',
    heroEmoji: starter?.emoji || '⚡',
    heroMediaUrl: '',
    showTimer: false,
    showStrip: true,
    stripText: `Best ${subTab} deals • Extra savings at checkout`,
    stripEmoji: starter?.emoji || '🎁',
    stripAction: `subtab:${subTab}`,
    showSlots: true,
    slots: [
      { ...makeEmptySlot(0), title: `${subTab} Best Seller`, badge: 'TOP PICK', emoji: starter?.emoji || '✨', action: `subtab:${subTab}` },
      { ...makeEmptySlot(1), title: `${subTab} Value Combo`, badge: 'SAVE 25%', emoji: '🔥', action: `subtab:${subTab}` },
    ],
  };
};

const ActionPicker = ({ value, onChange, subTabsList }) => {
  const raw = (value || '').trim();
  const mode = raw === 'none'
    ? 'none'
    : raw.startsWith('coupon:')
    ? 'coupon'
    : raw.startsWith('subtab:') || raw.startsWith('category:')
    ? 'subtab'
    : 'offers';
  const subVal = raw.startsWith('subtab:')
    ? raw.slice(7)
    : raw.startsWith('category:')
    ? raw.slice(9)
    : (subTabsList[0] || 'All');
  const couponVal = raw.startsWith('coupon:') ? raw.slice(7) : 'FEAST100';

  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <select
        className="input"
        style={{ flex: '1 1 130px' }}
        value={mode}
        onChange={(e) => {
          const nextMode = e.target.value;
          if (nextMode === 'offers') onChange('offers');
          else if (nextMode === 'none') onChange('none');
          else if (nextMode === 'coupon') onChange(`coupon:${couponVal || 'FEAST100'}`);
          else onChange(`subtab:${subTabsList[0] || 'All'}`);
        }}
      >
        <option value="offers">Open Offers &amp; Rewards</option>
        <option value="subtab">Switch to Sub-Tab</option>
        <option value="coupon">Apply Coupon Code</option>
        <option value="none">No Action</option>
      </select>
      {mode === 'subtab' && (
        <select
          className="input"
          style={{ flex: '1 1 110px' }}
          value={subTabsList.includes(subVal) ? subVal : (subTabsList[0] || 'All')}
          onChange={(e) => onChange(`subtab:${e.target.value}`)}
        >
          {subTabsList.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      )}
      {mode === 'coupon' && (
        <input
          className="input"
          style={{ flex: '1 1 100px' }}
          placeholder="Coupon code"
          value={couponVal}
          onChange={(e) => onChange(`coupon:${e.target.value.toUpperCase()}`)}
        />
      )}
    </div>
  );
};

export default function SduiLayoutStudio({ apiBase, activeTabFilter, onSectionsChange, onSubTabsChange, onSelectedSubTabChange, onNotify, onPublished }) {
  const [sections, setSections] = useState([]);
  const [subTabs, setSubTabs] = useState({ mart: [], food: [], print: [] });
  const [selectedSubTab, setSelectedSubTab] = useState('All');
  const [editingSubTabId, setEditingSubTabId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState(false);
  const [editorTab, setEditorTab] = useState('placement'); // 'placement' | 'design' | 'banner' | 'cards'

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${apiBase}/api/v1/sdui`);
        const data = await res.json();
        if (!mounted) return;
        const list = Array.isArray(data.custom_sections) ? data.custom_sections : [];
        const stMap = data.sub_tabs && typeof data.sub_tabs === 'object' ? data.sub_tabs : { mart: [], food: [], print: [] };
        setSections(list);
        setSubTabs(stMap);
        onSectionsChange?.(list);
        onSubTabsChange?.(stMap);
        if (list.length > 0) setSelectedId(list[0].id);
      } catch (_) {
        onNotify?.('Failed to load SDUI sections', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [apiBase]);

  const currentTab = (activeTabFilter || 'mart').toLowerCase();
  const visibleSections = sections.filter(
    (s) =>
      ((s.tab || '').toLowerCase() === currentTab || (s.tab || '').toLowerCase() === 'all') &&
      (s.subTab || 'All').toLowerCase() === selectedSubTab.toLowerCase()
  );
  const currentSubTabs = Array.isArray(subTabs[currentTab]) ? subTabs[currentTab] : [];

  useEffect(() => {
    onSectionsChange?.(sections);
  }, [sections]);

  useEffect(() => {
    onSubTabsChange?.(subTabs);
  }, [subTabs]);

  useEffect(() => {
    onSelectedSubTabChange?.(selectedSubTab);
  }, [selectedSubTab]);

  useEffect(() => {
    setEditingSubTabId(null);
    setSelectedSubTab('All');
  }, [currentTab]);

  useEffect(() => {
    if (loading) return;
    if (visibleSections.length === 0) {
      const autoBlock = makeNewSection(currentTab, selectedSubTab);
      setSections((prev) => [...prev, autoBlock]);
      setSelectedId(autoBlock.id);
      setSelectedSlotIdx(0);
      return;
    }
    const match = visibleSections[0];
    setSelectedId(match.id);
    setSelectedSlotIdx(0);
  }, [loading, currentTab, selectedSubTab, visibleSections.length]);

  const activeSection = visibleSections.find((s) => s.id === selectedId) || visibleSections[0] || null;

  const updateActive = (patch) => {
    if (!activeSection) return;
    setSections((prev) =>
      prev.map((s) => (s.id === activeSection.id ? { ...s, ...patch } : s))
    );
  };

  const updateSlot = (idx, patch) => {
    if (!activeSection) return;
    const nextSlots = (activeSection.slots || []).map((sl, i) =>
      i === idx ? { ...sl, ...patch } : sl
    );
    updateActive({ slots: nextSlots });
  };

  const handleAddSection = () => {
    const created = makeNewSection(activeTabFilter || 'food', selectedSubTab || 'All');
    created.name = `${(activeTabFilter || 'food').toUpperCase()} • ${selectedSubTab || 'All'}`;
    setSections((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setSelectedSlotIdx(0);
  };

  const handleDuplicateSection = (sec) => {
    const copy = {
      ...JSON.parse(JSON.stringify(sec)),
      id: `sec_${Date.now()}`,
      name: `${sec.name} (Copy)`,
    };
    setSections((prev) => [...prev, copy]);
    setSelectedId(copy.id);
    setSelectedSlotIdx(0);
  };

  const handleDeleteSection = (id) => {
    const next = sections.filter((s) => s.id !== id);
    setSections(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
      setSelectedSlotIdx(0);
    }
  };

  const moveSection = (secId, dir) => {
    const idx = sections.findIndex((s) => s.id === secId);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setSections(next.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const handleUploadSlotImages = async (fileList, idx) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setUploadingSlot(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(`${apiBase}/api/v1/upload`, { method: 'POST', body: fd });
        const data = await res.json();
        if (data.ok && data.url) uploadedUrls.push(data.url);
      }
      if (uploadedUrls.length > 0) {
        const sl = activeSlots[idx] || {};
        const existing = Array.isArray(sl.images) && sl.images.length > 0
          ? sl.images
          : (sl.imageUrl ? [sl.imageUrl] : []);
        const nextImages = [...existing, ...uploadedUrls];
        updateSlot(idx, { images: nextImages, imageUrl: nextImages[0] || '' });
        onNotify?.(`Uploaded ${uploadedUrls.length} card photo(s)`, 'success');
      } else {
        onNotify?.('Upload failed', 'error');
      }
    } catch (_) {
      onNotify?.('Upload error', 'error');
    } finally {
      setUploadingSlot(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      const [res1, res2] = await Promise.all([
        fetch(`${apiBase}/api/v1/sdui/custom_sections`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sections),
        }),
        fetch(`${apiBase}/api/v1/sdui/sub_tabs`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(subTabs),
        }),
      ]);
      const [d1, d2] = await Promise.all([res1.json(), res2.json()]);
      if (d1.ok && d2.ok) {
        onNotify?.('Published sub-tabs & layout blocks live to customer app', 'success');
        onPublished?.(sections);
      } else {
        onNotify?.('Failed to publish SDUI changes', 'error');
      }
    } catch (_) {
      onNotify?.('Network error while publishing SDUI changes', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addSubTab = () => {
    const newItem = {
      id: `st_${Date.now()}`,
      label: currentTab === 'food' ? 'New Dish' : 'New Tab',
      emoji: currentTab === 'food' ? '🍲' : '✨',
      imageUrl: '',
    };
    setSubTabs((prev) => ({
      ...prev,
      [currentTab]: [...(prev[currentTab] || []), newItem],
    }));
    setEditingSubTabId(newItem.id);
  };

  const updateSubTab = (id, patch) => {
    setSubTabs((prev) => ({
      ...prev,
      [currentTab]: (prev[currentTab] || []).map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const removeSubTab = (id) => {
    setSubTabs((prev) => ({
      ...prev,
      [currentTab]: (prev[currentTab] || []).filter((t) => t.id !== id),
    }));
    if (editingSubTabId === id) setEditingSubTabId(null);
  };

  const editingSubTab = currentSubTabs.find((t) => t.id === editingSubTabId) || null;

  if (loading) {
    return (
      <div style={{ padding: 32, display: 'flex', alignItems: 'center', gap: 10, color: '#64748b', fontSize: 13 }}>
        <Loader2 size={16} className="spin" /> Loading SDUI Layout Studio...
      </div>
    );
  }

  const activeSlots = activeSection?.slots || [];
  const safeSlotIdx = Math.min(selectedSlotIdx, Math.max(0, activeSlots.length - 1));
  const currentSlot = activeSlots[safeSlotIdx] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Action Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' }}>
        <div>
          <h3 style={{ fontSize: 15.5, fontWeight: 600, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <LayoutGrid size={16} /> {currentTab.toUpperCase()} Layout Blocks ({visibleSections.length})
          </h3>
          <p style={{ fontSize: 12, color: '#64748b', margin: '2px 0 0' }}>
            Showing blocks for <b>{currentTab.toUpperCase()}</b> tab only. Switch Mart / Food / Print above to manage each tab cleanly.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline" onClick={handleAddSection} style={{ fontSize: 12, padding: '7px 12px' }}>
            <Plus size={14} /> New Section
          </button>
          <button type="button" className="btn btn-primary" onClick={handlePublish} disabled={saving} style={{ fontSize: 12, padding: '7px 14px' }}>
            {saving ? <Loader2 size={14} className="spin" /> : <Check size={14} />}
            {saving ? 'Publishing...' : 'Publish Sections Live'}
          </button>
        </div>
      </div>

      {/* Top Sub-Tabs Bar — Clicking any Sub-Tab directly opens that Sub-Tab's design */}
      <div style={{ padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a' }}>{currentTab.toUpperCase()} Sub-Tabs</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Click any sub-tab to edit its layout directly, or add a new sub-tab.</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {currentSubTabs.find((t) => t.label.toLowerCase() === selectedSubTab.toLowerCase()) && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ fontSize: 11.5, padding: '5px 10px', background: '#fff' }}
                onClick={() => {
                  const found = currentSubTabs.find((t) => t.label.toLowerCase() === selectedSubTab.toLowerCase());
                  if (found) setEditingSubTabId(editingSubTabId === found.id ? null : found.id);
                }}
              >
                Edit "{selectedSubTab}"
              </button>
            )}
            <button type="button" className="btn btn-outline" style={{ fontSize: 11.5, padding: '5px 10px', background: '#fff' }} onClick={addSubTab}>
              <Plus size={13} /> Add Sub-Tab
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {currentSubTabs.map((st) => {
            const isSel = selectedSubTab.toLowerCase() === st.label.toLowerCase();
            return (
              <div
                key={st.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 10px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  border: isSel ? '1.5px solid #0f172a' : '1px solid #cbd5e1',
                  background: isSel ? '#0f172a' : '#ffffff',
                  color: isSel ? '#ffffff' : '#0f172a',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubTab(st.label);
                    setEditingSubTabId(null);
                  }}
                  style={{ border: 'none', background: 'transparent', color: 'inherit', fontWeight: 600, fontSize: 12, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5, padding: 0 }}
                >
                  {st.imageUrl ? (
                    <img src={st.imageUrl.startsWith('/') ? `${apiBase}${st.imageUrl}` : st.imageUrl} alt={st.label} style={{ width: 16, height: 16, borderRadius: 4, objectFit: 'cover' }} />
                  ) : (
                    <span>{st.emoji}</span>
                  )}
                  <span>{st.label}</span>
                </button>
                {st.label.toLowerCase() !== 'all' && (
                  <button
                    type="button"
                    title="Remove Sub-Tab"
                    onClick={() => {
                      removeSubTab(st.id);
                      if (isSel) setSelectedSubTab('All');
                    }}
                    style={{ border: 'none', background: 'transparent', color: isSel ? '#fca5a5' : '#ef4444', cursor: 'pointer', padding: '0 2px', fontWeight: 700, fontSize: 13, lineHeight: 1 }}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
          {currentSubTabs.length === 0 && (
            <span style={{ fontSize: 11.5, color: '#64748b' }}>No sub-tabs for {currentTab.toUpperCase()} — click "+ Add Sub-Tab" to create one.</span>
          )}
        </div>

        {editingSubTab && (
          <div style={{ padding: 10, borderRadius: 10, background: '#ffffff', border: '1px solid #e2e8f0', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: '1 1 130px' }}
              placeholder="Sub-Tab Name"
              value={editingSubTab.label}
              onChange={(e) => {
                const nextLabel = e.target.value;
                const oldLabel = editingSubTab.label;
                updateSubTab(editingSubTab.id, { label: nextLabel });
                if (selectedSubTab === oldLabel) setSelectedSubTab(nextLabel);
              }}
            />
            <input
              className="input"
              style={{ width: 72 }}
              placeholder="Emoji"
              value={editingSubTab.emoji}
              onChange={(e) => updateSubTab(editingSubTab.id, { emoji: e.target.value })}
            />
            <label className="btn btn-outline" style={{ height: 36, fontSize: 11.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Upload size={13} /> Icon Photo
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const fd = new FormData();
                  fd.append('file', file);
                  try {
                    const r = await fetch(`${apiBase}/api/v1/upload`, { method: 'POST', body: fd });
                    const d = await r.json();
                    if (d.ok && d.url) {
                      updateSubTab(editingSubTab.id, { imageUrl: d.url });
                      onNotify?.('Sub-tab icon uploaded', 'success');
                    }
                  } catch (_) {
                    onNotify?.('Icon upload failed', 'error');
                  }
                }}
              />
            </label>
            <button type="button" className="btn btn-primary" style={{ height: 36, fontSize: 11.5 }} onClick={() => setEditingSubTabId(null)}>
              Done
            </button>
          </div>
        )}
      </div>

      {/* Compact multi-block bar (ONLY shown if this Sub-Tab has 2+ blocks, or 0 blocks empty state) */}
      {visibleSections.length > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b' }}>Blocks in {selectedSubTab}:</span>
          {visibleSections.map((sec, idx) => {
            const isSel = activeSection?.id === sec.id;
            return (
              <div
                key={sec.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px',
                  borderRadius: 8,
                  border: isSel ? '1.5px solid #0f172a' : '1px solid #e2e8f0',
                  background: isSel ? '#f8fafc' : '#fff',
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(sec.id);
                    setSelectedSlotIdx(0);
                  }}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, fontWeight: 600, fontSize: 11.5, color: '#0f172a' }}
                >
                  Block {idx + 1}: {sec.name}
                </button>
                <button type="button" title="Move Up" onClick={() => moveSection(sec.id, -1)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 1, color: '#475569' }}><ArrowUp size={11} /></button>
                <button type="button" title="Move Down" onClick={() => moveSection(sec.id, 1)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 1, color: '#475569' }}><ArrowDown size={11} /></button>
                <button type="button" title="Delete" onClick={() => handleDeleteSection(sec.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 1, color: '#dc2626' }}><Trash2 size={11} /></button>
              </div>
            );
          })}
        </div>
      )}

      {visibleSections.length === 0 && (
        <div style={{ padding: 18, borderRadius: 12, border: '1px dashed #cbd5e1', background: '#f8fafc', fontSize: 12.5, color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <span>No custom design block for <b>{currentTab.toUpperCase()} / {selectedSubTab}</b> yet.</span>
          <button type="button" className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleAddSection}>
            <Plus size={14} /> Create {selectedSubTab} Design
          </button>
        </div>
      )}

      {activeSection && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Focused Horizontal Tabs (Zero Vertical Scrolling) */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: 4, borderRadius: 10, background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
            {[
              { id: 'placement', label: 'Placement' },
              { id: 'design', label: 'Design & Layout' },
              { id: 'banner', label: 'Banner & Strip' },
              { id: 'cards', label: `Cards (${activeSlots.length})` },
            ].map((t) => {
              const active = editorTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  style={{
                    flex: '1 1 110px',
                    padding: '7px 12px',
                    borderRadius: 8,
                    border: 'none',
                    fontSize: 12,
                    fontWeight: 600,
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

          {editorTab === 'placement' && (
            <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569' }}>Section Name</label>
                  <input className="input" value={activeSection.name} onChange={(e) => updateActive({ name: e.target.value })} />
                </div>
                <button
                  type="button"
                  onClick={() => updateActive({ active: !activeSection.active })}
                  className="btn btn-outline"
                  style={{ height: 38, fontSize: 12 }}
                >
                  {activeSection.active ? <Eye size={14} /> : <EyeOff size={14} />}
                  {activeSection.active ? 'Live' : 'Hidden'}
                </button>
              </div>

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569' }}>Target App Tab</label>
                <select
                  className="input"
                  value={activeSection.tab}
                  onChange={(e) => updateActive({ tab: e.target.value, subTab: 'All' })}
                >
                  <option value="food">Food</option>
                  <option value="mart">Mart</option>
                  <option value="print">Print</option>
                  <option value="all">All Tabs</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569' }}>Target Sub-Tab</label>
                <select
                  className="input"
                  value={activeSection.subTab}
                  onChange={(e) => updateActive({ subTab: e.target.value })}
                >
                  {(
                    (subTabs[activeSection.tab]?.length ? subTabs[activeSection.tab].map((t) => t.label) : null) ||
                    SUBTAB_SUGGESTIONS[activeSection.tab] ||
                    ['All']
                  ).map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {editorTab === 'design' && (
            <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a' }}>Layout Template &amp; Colors</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {WIDGET_PRESETS.map((p) => {
                  const sel = activeSection.widgetType === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => updateActive({ widgetType: p.id })}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        fontSize: 11.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: sel ? '1.5px solid #0f172a' : '1px solid #e2e8f0',
                        background: sel ? '#0f172a' : '#f8fafc',
                        color: sel ? '#ffffff' : '#334155',
                      }}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Columns ({activeSection.columns})</label>
                  <input type="range" min="1" max="4" value={activeSection.columns || 2} onChange={(e) => updateActive({ columns: Number(e.target.value) })} style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Radius ({activeSection.radius}px)</label>
                  <input type="range" min="6" max="28" step="2" value={activeSection.radius || 16} onChange={(e) => updateActive({ radius: Number(e.target.value) })} style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Gap ({activeSection.gap}px)</label>
                  <input type="range" min="4" max="20" step="2" value={activeSection.gap || 10} onChange={(e) => updateActive({ gap: Number(e.target.value) })} style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Height ({activeSection.minHeight}px)</label>
                  <input type="range" min="80" max="210" step="4" value={activeSection.minHeight || 108} onChange={(e) => updateActive({ minHeight: Number(e.target.value) })} style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Padding ({activeSection.padding || 12}px)</label>
                  <input type="range" min="6" max="24" step="2" value={activeSection.padding || 12} onChange={(e) => updateActive({ padding: Number(e.target.value) })} style={{ width: '100%' }} />
                </div>
              </div>

              {/* Card Style & Alignment + Section Background Photo */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', paddingTop: 4 }}>
                <div style={{ display: 'inline-flex', gap: 4, background: '#f1f5f9', padding: 3, borderRadius: 8 }}>
                  {[
                    { id: 'glass', label: 'Dark Glass' },
                    { id: 'light', label: 'Clean White' },
                    { id: 'tinted', label: 'Soft Tint' },
                  ].map((cs) => (
                    <button
                      key={cs.id}
                      type="button"
                      onClick={() => updateActive({ cardStyle: cs.id })}
                      style={{
                        padding: '4px 9px',
                        borderRadius: 6,
                        border: 'none',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                        background: (activeSection.cardStyle || 'glass') === cs.id ? '#0f172a' : 'transparent',
                        color: (activeSection.cardStyle || 'glass') === cs.id ? '#fff' : '#475569',
                      }}
                    >
                      {cs.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'inline-flex', gap: 4, background: '#f1f5f9', padding: 3, borderRadius: 8 }}>
                  {[
                    { id: 'left', label: 'Left Align' },
                    { id: 'center', label: 'Center Align' },
                  ].map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => updateActive({ textAlign: al.id })}
                      style={{
                        padding: '4px 9px',
                        borderRadius: 6,
                        border: 'none',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                        background: (activeSection.textAlign || 'left') === al.id ? '#0f172a' : 'transparent',
                        color: (activeSection.textAlign || 'left') === al.id ? '#fff' : '#475569',
                      }}
                    >
                      {al.label}
                    </button>
                  ))}
                </div>
                <label className="btn btn-outline" style={{ height: 30, fontSize: 11, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '0 10px' }}>
                  <Upload size={12} /> {activeSection.bgImageUrl ? 'Change BG Photo' : 'Section BG Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append('file', file);
                      try {
                        const r = await fetch(`${apiBase}/api/v1/upload`, { method: 'POST', body: fd });
                        const d = await r.json();
                        if (d.ok && d.url) {
                          updateActive({ bgImageUrl: d.url });
                          onNotify?.('Section background photo uploaded', 'success');
                        }
                      } catch (_) {
                        onNotify?.('Upload failed', 'error');
                      }
                    }}
                  />
                </label>
                {activeSection.bgImageUrl && (
                  <button type="button" className="btn btn-outline" style={{ height: 30, fontSize: 11, color: '#dc2626', borderColor: '#fecaca', padding: '0 8px' }} onClick={() => updateActive({ bgImageUrl: '' })}>
                    Clear BG
                  </button>
                )}
              </div>

              {/* Colors */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {THEME_SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      title={sw.name}
                      onClick={() => updateActive({ gradStart: sw.gradStart, gradEnd: sw.gradEnd, textColor: sw.textColor })}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 99,
                        border: '2px solid #fff',
                        boxShadow: '0 0 0 1px #cbd5e1',
                        cursor: 'pointer',
                        background: `linear-gradient(135deg, ${sw.gradStart}, ${sw.gradEnd})`,
                      }}
                    />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 11.5 }}>
                  <span>Start</span>
                  <input type="color" value={activeSection.gradStart || '#9A3412'} onChange={(e) => updateActive({ gradStart: e.target.value })} />
                  <span>End</span>
                  <input type="color" value={activeSection.gradEnd || '#7C2D12'} onChange={(e) => updateActive({ gradEnd: e.target.value })} />
                  <span>Text</span>
                  <input type="color" value={activeSection.textColor || '#FFFFFF'} onChange={(e) => updateActive({ textColor: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {editorTab === 'banner' && (
            <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!activeSection.showHeader} onChange={(e) => updateActive({ showHeader: e.target.checked })} />
                  Hero Header
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!activeSection.showTimer} onChange={(e) => updateActive({ showTimer: e.target.checked })} />
                  Live Flash Timer
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!activeSection.showStrip} onChange={(e) => updateActive({ showStrip: e.target.checked })} />
                  Offer Strip
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={activeSection.showSlots !== false} onChange={(e) => updateActive({ showSlots: e.target.checked })} />
                  Cards Grid
                </label>
              </div>

              {activeSection.showHeader && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
                    <input className="input" placeholder="Hero Title" value={activeSection.heroTitle || ''} onChange={(e) => updateActive({ heroTitle: e.target.value })} />
                    <input className="input" placeholder="Hero Subtitle" value={activeSection.heroSubtitle || ''} onChange={(e) => updateActive({ heroSubtitle: e.target.value })} />
                    <input className="input" placeholder="Emoji" value={activeSection.heroEmoji || ''} onChange={(e) => updateActive({ heroEmoji: e.target.value })} />
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    {activeSection.heroMediaUrl ? (
                      <img
                        src={activeSection.heroMediaUrl.startsWith('/') ? `${apiBase}${activeSection.heroMediaUrl}` : activeSection.heroMediaUrl}
                        alt="Hero Banner Media"
                        style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                      />
                    ) : (
                      <div style={{ width: 52, height: 52, borderRadius: 10, background: '#e2e8f0', display: 'grid', placeItems: 'center', fontSize: 22 }}>
                        {activeSection.heroEmoji || '🖼️'}
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 140 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }}>Hero Image / GIF</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        {activeSection.heroMediaUrl ? 'Photo / GIF attached' : 'Showing emoji fallback'}
                      </div>
                    </div>
                    <label className="btn btn-outline" style={{ height: 34, fontSize: 11.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                      <Upload size={13} /> {activeSection.heroMediaUrl ? 'Change' : 'Upload GIF/Photo'}
                      <input
                        type="file"
                        accept="image/*,.gif"
                        hidden
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append('file', file);
                          try {
                            const r = await fetch(`${apiBase}/api/v1/upload`, { method: 'POST', body: fd });
                            const d = await r.json();
                            if (d.ok && d.url) {
                              updateActive({ heroMediaUrl: d.url });
                              onNotify?.('Hero media uploaded', 'success');
                            }
                          } catch (_) {
                            onNotify?.('Hero media upload failed', 'error');
                          }
                        }}
                      />
                    </label>
                    {activeSection.heroMediaUrl && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ height: 34, fontSize: 11.5, color: '#dc2626', borderColor: '#fecaca' }}
                        onClick={() => updateActive({ heroMediaUrl: '' })}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              )}

              {activeSection.showStrip && (
                <div style={{ display: 'grid', gridTemplateColumns: '64px minmax(160px, 1.2fr) minmax(200px, 1.4fr)', gap: 8, alignItems: 'center' }}>
                  <input className="input" placeholder="🎁" value={activeSection.stripEmoji || ''} onChange={(e) => updateActive({ stripEmoji: e.target.value })} />
                  <input className="input" placeholder="Offer strip message" value={activeSection.stripText || ''} onChange={(e) => updateActive({ stripText: e.target.value })} />
                  <ActionPicker
                    value={activeSection.stripAction}
                    onChange={(val) => updateActive({ stripAction: val })}
                    subTabsList={currentSubTabs.length ? currentSubTabs.map((t) => t.label) : (SUBTAB_SUGGESTIONS[currentTab] || ['All'])}
                  />
                </div>
              )}
            </div>
          )}

          {editorTab === 'cards' && (
            <div style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#0f172a' }}>Cards / Slots ({activeSlots.length})</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, color: '#475569', cursor: 'pointer' }}>
                    <input type="checkbox" checked={activeSection.showSlots !== false} onChange={(e) => updateActive({ showSlots: e.target.checked })} />
                    Show Cards Grid
                  </label>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ fontSize: 11.5, padding: '4px 10px' }}
                  onClick={() => {
                    const next = [...activeSlots, makeEmptySlot(activeSlots.length)];
                    updateActive({ slots: next, showSlots: true });
                    setSelectedSlotIdx(next.length - 1);
                  }}
                >
                  <Plus size={13} /> Add Card
                </button>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {activeSlots.map((sl, idx) => (
                  <div
                    key={sl.id || idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '4px 8px 4px 10px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 600,
                      border: safeSlotIdx === idx ? '1.5px solid #0f172a' : '1px solid #e2e8f0',
                      background: safeSlotIdx === idx ? '#0f172a' : '#f8fafc',
                      color: safeSlotIdx === idx ? '#ffffff' : '#334155',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedSlotIdx(idx)}
                      style={{ border: 'none', background: 'transparent', color: 'inherit', fontWeight: 600, fontSize: 11.5, cursor: 'pointer', padding: 0 }}
                    >
                      {idx + 1}. {sl.title || 'Card'}
                    </button>
                    <button
                      type="button"
                      title="Remove card"
                      onClick={() => {
                        const next = activeSlots.filter((_, i) => i !== idx);
                        updateActive({ slots: next });
                        setSelectedSlotIdx(Math.max(0, Math.min(safeSlotIdx, next.length - 1)));
                      }}
                      style={{ border: 'none', background: 'transparent', color: safeSlotIdx === idx ? '#fca5a5' : '#ef4444', cursor: 'pointer', padding: '0 2px', fontWeight: 700, fontSize: 13, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {activeSlots.length === 0 && (
                  <span style={{ fontSize: 11.5, color: '#64748b' }}>No cards added yet — click "+ Add Card" to add one.</span>
                )}
              </div>

              {currentSlot && (
                <div style={{ padding: 12, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, paddingBottom: 4, borderBottom: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: '#0f172a' }}>Editing Card #{safeSlotIdx + 1}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        disabled={safeSlotIdx === 0}
                        style={{ padding: '3px 8px', fontSize: 11 }}
                        onClick={() => {
                          if (safeSlotIdx === 0) return;
                          const next = [...activeSlots];
                          [next[safeSlotIdx - 1], next[safeSlotIdx]] = [next[safeSlotIdx], next[safeSlotIdx - 1]];
                          updateActive({ slots: next });
                          setSelectedSlotIdx(safeSlotIdx - 1);
                        }}
                      >
                        ← Move Left
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        disabled={safeSlotIdx >= activeSlots.length - 1}
                        style={{ padding: '3px 8px', fontSize: 11 }}
                        onClick={() => {
                          if (safeSlotIdx >= activeSlots.length - 1) return;
                          const next = [...activeSlots];
                          [next[safeSlotIdx + 1], next[safeSlotIdx]] = [next[safeSlotIdx], next[safeSlotIdx + 1]];
                          updateActive({ slots: next });
                          setSelectedSlotIdx(safeSlotIdx + 1);
                        }}
                      >
                        Move Right →
                      </button>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Card Title</label>
                    <input className="input" value={currentSlot.title || ''} onChange={(e) => updateSlot(safeSlotIdx, { title: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Subtitle</label>
                    <input className="input" value={currentSlot.subtitle || ''} onChange={(e) => updateSlot(safeSlotIdx, { subtitle: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Badge Text</label>
                    <input className="input" value={currentSlot.badge || ''} onChange={(e) => updateSlot(safeSlotIdx, { badge: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>On-Tap Action</label>
                    <ActionPicker
                      value={currentSlot.action}
                      onChange={(val) => updateSlot(safeSlotIdx, { action: val })}
                      subTabsList={currentSubTabs.length ? currentSubTabs.map((t) => t.label) : (SUBTAB_SUGGESTIONS[currentTab] || ['All'])}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Width Span (1 or 2 cols)</label>
                    <select className="input" value={currentSlot.colSpan || 1} onChange={(e) => updateSlot(safeSlotIdx, { colSpan: Number(e.target.value) })}>
                      <option value={1}>1 Column</option>
                      <option value={2}>2 Columns (Wide)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Fallback Emoji</label>
                    <input className="input" value={currentSlot.emoji || ''} onChange={(e) => updateSlot(safeSlotIdx, { emoji: e.target.value })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 10, background: '#ffffff', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }}>Card Photos (Multi-Image Slideshow)</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>Upload 1 or multiple photos — multiple photos auto-cycle inside the card.</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <label className="btn btn-outline" style={{ height: 34, fontSize: 11.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {uploadingSlot ? <Loader2 size={13} className="spin" /> : <Upload size={13} />}
                          Upload Photos (Multiple)
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            hidden
                            onChange={(e) => handleUploadSlotImages(e.target.files, safeSlotIdx)}
                          />
                        </label>
                        <button
                          type="button"
                          title="Delete this card"
                          className="btn btn-outline"
                          style={{ height: 34, color: '#dc2626', borderColor: '#fecaca' }}
                          onClick={() => {
                            const next = activeSlots.filter((_, i) => i !== safeSlotIdx);
                            updateActive({ slots: next });
                            setSelectedSlotIdx(Math.max(0, safeSlotIdx - 1));
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    {(() => {
                      const imgs = Array.isArray(currentSlot.images) && currentSlot.images.length > 0
                        ? currentSlot.images
                        : (currentSlot.imageUrl ? [currentSlot.imageUrl] : []);
                      if (imgs.length === 0) {
                        return (
                          <div style={{ padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px dashed #cbd5e1', fontSize: 11.5, color: '#64748b', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 20 }}>{currentSlot.emoji || '✨'}</span>
                            <span>No photos yet — showing fallback emoji. Click "Upload Photos (Multiple)" to add 1 or more images.</span>
                          </div>
                        );
                      }
                      return (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {imgs.map((url, imgIdx) => (
                            <div key={imgIdx} style={{ position: 'relative', width: 64, height: 64 }}>
                              <img
                                src={url.startsWith('/') ? `${apiBase}${url}` : url}
                                alt={`${currentSlot.title || 'Card'} ${imgIdx + 1}`}
                                style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                              />
                              <button
                                type="button"
                                title="Remove photo"
                                onClick={() => {
                                  const nextImgs = imgs.filter((_, i) => i !== imgIdx);
                                  updateSlot(safeSlotIdx, { images: nextImgs, imageUrl: nextImgs[0] || '' });
                                }}
                                style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 99, border: 'none', background: '#ef4444', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
