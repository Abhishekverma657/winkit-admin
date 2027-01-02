import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Clock, Minus, Plus } from 'lucide-react';

export default function BlinkitCategoryListingPage({
  initialCategory = 'All',
  verticalType = 'mart',
  catalog = [],
  cart = {},
  etaText = '8 mins',
  accentColor = '#0c831f',
  onBack,
  onSelectProduct,
  onAddToCart,
  onDecCart,
}) {
  const [selectedCat, setSelectedCat] = useState(initialCategory || 'All');
  const [sortBy, setSortBy] = useState('relevance');
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    setSelectedCat(initialCategory || 'All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [initialCategory, verticalType]);

  const verticalLabel = verticalType === 'food' ? 'Food' : verticalType === 'print' ? 'Print' : 'Mart';

  const verticalItems = useMemo(
    () => catalog.filter((it) => (it.verticalType || 'mart').toLowerCase() === verticalType.toLowerCase()),
    [catalog, verticalType],
  );

  const categories = useMemo(() => {
    const map = new Map();
    for (const item of verticalItems) {
      const cat = item.category || (verticalType === 'food' ? 'Chef Specials' : verticalType === 'print' ? 'Print Services' : 'Daily Essentials');
      if (!map.has(cat)) {
        map.set(cat, { name: cat, imageUrl: item.imageUrl || '', count: 1 });
      } else {
        map.get(cat).count += 1;
      }
    }
    return [
      { name: 'All', imageUrl: verticalItems[0]?.imageUrl || '', count: verticalItems.length },
      ...Array.from(map.values()),
    ];
  }, [verticalItems, verticalType]);

  const visibleItems = useMemo(() => {
    const fallbackCat = verticalType === 'food' ? 'Chef Specials' : verticalType === 'print' ? 'Print Services' : 'Daily Essentials';
    let list = selectedCat === 'All'
      ? [...verticalItems]
      : verticalItems.filter((it) => (it.category || fallbackCat) === selectedCat);

    if (vegOnly) {
      list = list.filter((it) => it.veg !== false);
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === 'discount') {
      list.sort((a, b) => {
        const da = a.mrp > a.price ? ((a.mrp - a.price) / a.mrp) : 0;
        const db = b.mrp > b.price ? ((b.mrp - b.price) / b.mrp) : 0;
        return db - da;
      });
    }
    return list;
  }, [verticalItems, verticalType, selectedCat, sortBy, vegOnly]);

  return (
    <div style={{ background: '#f7f8fa', minHeight: '75vh', padding: '0 0 40px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 16px' }}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: '0 0 14px 14px',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            borderTop: 'none',
            overflow: 'visible',
            display: 'grid',
            gridTemplateColumns: '220px minmax(0, 1fr)',
            alignItems: 'start',
          }}
          className="cw-plp-shell"
        >
          {/* Left Category Sidebar (Pinned Full Viewport Height) */}
          <aside
            style={{
              borderRight: '1px solid #eeeeee',
              background: '#ffffff',
              padding: '4px 0 12px',
              position: 'sticky',
              top: 68,
              height: 'calc(100vh - 68px)',
              alignSelf: 'start',
              overflowY: 'auto',
              borderBottomLeftRadius: 14,
            }}
          >
            {categories.map((cat) => {
              const active = selectedCat === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCat(cat.name)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    border: 'none',
                    borderLeft: active ? `4px solid ${accentColor}` : '4px solid transparent',
                    background: active ? '#f0fdf4' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      objectFit: 'cover',
                      background: '#f8fafc',
                      flexShrink: 0,
                      border: '1px solid #e2e8f0',
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: active ? 800 : 600,
                        color: active ? accentColor : '#1e293b',
                        lineHeight: 1.25,
                      }}
                    >
                      {cat.name === 'All' ? `All ${verticalLabel} Items` : cat.name}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                      {cat.count} items
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Product Grid Area */}
          <div style={{ padding: 20, background: '#f8fafc', borderBottomRightRadius: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                paddingBottom: 14,
                marginBottom: 16,
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  onClick={onBack}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '6px 12px',
                    borderRadius: 99,
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <ArrowLeft size={14} /> Home
                </button>
                <div>
                  <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                    {selectedCat === 'All' ? `All ${verticalLabel} Items` : `${selectedCat}`}
                  </h1>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {visibleItems.length} products available • Delivery in {etaText}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setVegOnly((v) => !v)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 8,
                    border: vegOnly ? `1.5px solid ${accentColor}` : '1px solid #cbd5e1',
                    background: vegOnly ? '#f0fdf4' : '#ffffff',
                    color: vegOnly ? accentColor : '#334155',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ● Veg Only
                </button>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                  }}
                >
                  <option value="relevance">Sort: Relevance</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="discount">Discount: High to Low</option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                gap: 12,
              }}
            >
              {visibleItems.map((p) => {
                const id = p.itemId || p._id;
                const qty = cart[id]?.quantity || 0;
                const oos = p.inStock === false || Number(p.stock ?? 10) <= 0;
                const disc = p.mrp > p.price ? Math.round(((p.mrp - p.price) * 100) / p.mrp) : 0;

                return (
                  <div
                    key={id}
                    className="cw-prod-card"
                    onClick={() => onSelectProduct(p)}
                  >
                    <div className="cw-prod-img-wrap">
                      {disc > 0 && <span className="cw-disc-badge">{disc}% OFF</span>}
                      <span className="cw-eta-chip">
                        <Clock size={10} /> {etaText.toUpperCase()}
                      </span>
                      <img src={p.imageUrl} alt={p.name} loading="lazy" />
                    </div>
                    <div className="cw-prod-body">
                      <div className="cw-prod-title">{p.name}</div>
                      <div className="cw-prod-unit">{p.unit || p.subCategory || '1 pack'}</div>
                      <div className="cw-prod-footer" onClick={(e) => e.stopPropagation()}>
                        <div>
                          <div className="cw-price">₹{p.price}</div>
                          {p.mrp > p.price && <div className="cw-mrp">₹{p.mrp}</div>}
                        </div>
                        {oos ? (
                          <span className="cw-oos-btn">Out of stock</span>
                        ) : qty > 0 ? (
                          <div className="cw-stepper" style={{ background: accentColor }}>
                            <button type="button" onClick={() => onDecCart(id)}>
                              <Minus size={13} />
                            </button>
                            <span>{qty}</span>
                            <button type="button" onClick={() => onAddToCart(p, verticalLabel)}>
                              <Plus size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="cw-add-btn"
                            style={{ borderColor: accentColor, color: accentColor }}
                            onClick={() => onAddToCart(p, verticalLabel)}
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
          </div>
        </div>
      </div>
    </div>
  );
}
