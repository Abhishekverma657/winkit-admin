import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  ZoomIn,
} from 'lucide-react';

export default function BlinkitProductDetailPage({
  product,
  catalog = [],
  cart = {},
  etaText = '8 mins',
  accentColor = '#0c831f',
  onBack,
  onSelectProduct,
  onAddToCart,
  onDecCart,
}) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [hoverZoom, setHoverZoom] = useState({ active: false, xPct: 50, yPct: 50, lensX: 0, lensY: 0 });
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const stageRef = useRef(null);
  const simScrollRef = useRef(null);
  const topCatScrollRef = useRef(null);
  const boughtScrollRef = useRef(null);

  const productId = product?.itemId || product?._id || product?.id;

  useEffect(() => {
    setActiveImgIdx(0);
    setZoomed(false);
    setSelectedVariantIdx(0);
    setShowMoreDetails(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [];
    if (product.imageUrl) list.push(product.imageUrl);
    if (Array.isArray(product.galleryImages)) {
      for (const u of product.galleryImages) {
        if (u && !list.includes(u)) list.push(u);
      }
    }
    if (list.length < 3) {
      for (const item of catalog) {
        const u = item?.imageUrl;
        if (u && !list.includes(u) && (item.itemId || item._id) !== productId) {
          list.push(u);
          if (list.length >= 3) break;
        }
      }
    }
    return list;
  }, [product, catalog, productId]);

  const variants = useMemo(() => {
    if (!product) return [];
    const baseUnit = product.unit || product.subCategory || '1 pack';
    const basePrice = Number(product.price || 0);
    const baseMrp = Number(product.mrp || basePrice);
    if (Array.isArray(product.variants) && product.variants.length > 1) {
      return product.variants.map((v, idx) => ({
        key: idx === 0 ? productId : `${productId}_v${idx}`,
        label: v.label || v.unit || baseUnit,
        price: Number(v.price ?? basePrice),
        mrp: Number(v.mrp ?? baseMrp),
      }));
    }
    return [
      { key: productId, label: baseUnit, price: basePrice, mrp: baseMrp },
      {
        key: `${productId}_v1`,
        label: `2 x ${baseUnit}`,
        price: Math.round(basePrice * 1.9),
        mrp: baseMrp * 2,
      },
      {
        key: `${productId}_v2`,
        label: 'Family Pack',
        price: Math.round(basePrice * 3.6),
        mrp: baseMrp * 4,
      },
    ];
  }, [product, productId]);

  const activeVariant = variants[selectedVariantIdx] || variants[0] || {
    key: productId,
    label: '1 pack',
    price: 0,
    mrp: 0,
  };
  const discPct =
    activeVariant.mrp > activeVariant.price
      ? Math.round(((activeVariant.mrp - activeVariant.price) * 100) / activeVariant.mrp)
      : 0;
  const outOfStock = product?.inStock === false || Number(product?.stock ?? 10) <= 0;
  const activeQty = cart[activeVariant.key]?.quantity || 0;

  const martPool = useMemo(
    () =>
      catalog.filter(
        (it) =>
          (it.verticalType || 'mart').toLowerCase() === 'mart' &&
          (it.itemId || it._id) !== productId,
      ),
    [catalog, productId],
  );

  const similarProducts = useMemo(() => {
    const cat = (product?.category || '').toLowerCase();
    const sameCat = martPool.filter((it) => (it.category || '').toLowerCase() === cat);
    const rest = martPool.filter((it) => (it.category || '').toLowerCase() !== cat);
    return [...sameCat, ...rest].slice(0, 10);
  }, [martPool, product]);

  const topCategoryProducts = useMemo(() => {
    return [...martPool].sort((a, b) => Number(b.rating || 4.5) - Number(a.rating || 4.5)).slice(0, 10);
  }, [martPool]);

  const peopleAlsoBought = useMemo(() => {
    return [...martPool].reverse().slice(0, 10);
  }, [martPool]);

  const activeImageUrl = gallery[activeImgIdx] || product?.imageUrl || '';

  const handleStageMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const lensSize = 150;
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const clampedX = Math.max(lensSize / 2, Math.min(rect.width - lensSize / 2, rawX));
    const clampedY = Math.max(lensSize / 2, Math.min(rect.height - lensSize / 2, rawY));
    const xPct = ((clampedX - lensSize / 2) / Math.max(1, rect.width - lensSize)) * 100;
    const yPct = ((clampedY - lensSize / 2) / Math.max(1, rect.height - lensSize)) * 100;
    setHoverZoom({
      active: true,
      xPct: Math.max(0, Math.min(100, xPct)),
      yPct: Math.max(0, Math.min(100, yPct)),
      lensX: clampedX - lensSize / 2,
      lensY: clampedY - lensSize / 2,
    });
  };

  if (!product) return null;

  const scrollTrack = (ref, dir) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 440, behavior: 'smooth' });
  };

  const renderCarouselCard = (item) => {
    const id = item.itemId || item._id;
    const qty = cart[id]?.quantity || 0;
    const disc =
      item.mrp > item.price ? Math.round(((item.mrp - item.price) * 100) / item.mrp) : 0;
    const oos = item.inStock === false || Number(item.stock ?? 10) <= 0;

    return (
      <div
        key={id}
        onClick={() => onSelectProduct(item)}
        style={{
          flex: '0 0 202px',
          background: '#fff',
          border: '1px solid #e8e8e8',
          borderRadius: 10,
          padding: 12,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transition: 'box-shadow 0.15s ease',
          position: 'relative',
        }}
      >
        <div>
          {disc > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 0,
                left: 10,
                background: '#5478e8',
                color: '#fff',
                fontSize: 9.5,
                fontWeight: 800,
                padding: '3px 6px 5px',
                borderBottomLeftRadius: 6,
                borderBottomRightRadius: 6,
                zIndex: 2,
              }}
            >
              {disc}% OFF
            </span>
          )}
          <div
            style={{
              height: 132,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <img
              src={item.imageUrl}
              alt={item.name}
              loading="lazy"
              style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', borderRadius: 8 }}
            />
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              background: '#f8f8f8',
              padding: '2px 6px',
              borderRadius: 4,
              fontSize: 9.5,
              fontWeight: 800,
              color: '#1f1f1f',
              marginBottom: 6,
            }}
          >
            <Clock size={10} /> {etaText.toUpperCase()}
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#1f1f1f',
              lineHeight: 1.3,
              height: 34,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {item.name}
          </div>
          <div style={{ fontSize: 12, color: '#666', marginTop: 4, marginBottom: 10 }}>
            {item.unit || item.subCategory || '1 pack'}
          </div>
        </div>

        <div
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#1f1f1f' }}>₹{item.price}</div>
            {item.mrp > item.price && (
              <div style={{ fontSize: 11, color: '#888', textDecoration: 'line-through' }}>
                ₹{item.mrp}
              </div>
            )}
          </div>
          {oos ? (
            <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 700 }}>Out of stock</span>
          ) : qty > 0 ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: accentColor,
                color: '#fff',
                borderRadius: 6,
                padding: '5px 8px',
                fontWeight: 800,
                fontSize: 12.5,
              }}
            >
              <button
                type="button"
                onClick={() => onDecCart(id)}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <Minus size={13} />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => onAddToCart(item, 'Mart')}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(item, 'Mart')}
              style={{
                height: 32,
                minWidth: 66,
                border: `1px solid ${accentColor}`,
                background: '#f7fff9',
                color: accentColor,
                borderRadius: 6,
                fontWeight: 800,
                fontSize: 12.5,
                cursor: 'pointer',
              }}
            >
              ADD
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderCarouselSection = (title, items, scrollRef) => {
    if (!items.length) return null;
    return (
      <section style={{ marginTop: 28, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: '#1f1f1f' }}>{title}</h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={() => scrollTrack(scrollRef, -1)}
              aria-label="Scroll left"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(scrollRef, 1)}
              aria-label="Scroll right"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <div
          ref={scrollRef}
          style={{
            display: 'flex',
            gap: 12,
            overflowX: 'auto',
            paddingBottom: 6,
            scrollbarWidth: 'thin',
          }}
        >
          {items.map(renderCarouselCard)}
        </div>
      </section>
    );
  };

  const detailPairs = [
    ['Brand', product.brand || 'Winkit'],
    ['Type / Category', product.category || 'Daily Essentials'],
    ['Unit', activeVariant.label],
    ['Shelf Life', product.shelfLife || '6 months'],
    ['Description', product.description || `${product.name} — Fresh, quality-checked and delivered in ${etaText}.`],
    ['Country of Origin', 'India'],
    ['Customer Care Details', 'support@winkit.app • +91 1800-120-9000'],
    ['Return Policy', '72 hours free replacement for damaged, defective, or expired items.'],
    ['Seller', product.storeName || 'Winkit Dark Store'],
  ];

  return (
    <div style={{ background: '#fff', minHeight: '70vh', paddingBottom: 40 }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '16px 20px' }}>
        {/* Back button */}
        <button
          type="button"
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 99,
            border: '1px solid #e2e8f0',
            background: '#f8fafc',
            fontSize: 12.5,
            fontWeight: 700,
            color: '#0f172a',
            cursor: 'pointer',
            marginBottom: 14,
          }}
        >
          <ArrowLeft size={14} /> Back to Store
        </button>

        {/* 2-Column Blinkit PDP Split */}
        <div
          className="cw-pdp-split"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            borderTop: '1px solid #eeeeee',
            borderBottom: '1px solid #eeeeee',
          }}
        >
          {/* LEFT COLUMN: Gallery + Thumbnails + Product Details */}
          <div style={{ padding: '24px 24px 32px 0', borderRight: '1px solid #eeeeee' }}>
            {/* Main Zoomable Image Stage (Blinkit Hover Lens + Click Fallback) */}
            <div
              ref={stageRef}
              onMouseEnter={handleStageMouseMove}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={() => setHoverZoom((prev) => ({ ...prev, active: false }))}
              onClick={() => setZoomed((z) => !z)}
              title="Hover to magnify or click to zoom"
              style={{
                height: 440,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                cursor: 'crosshair',
                background: '#ffffff',
                borderRadius: 12,
              }}
            >
              <img
                src={activeImageUrl}
                alt={product.name}
                style={{
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  transform: zoomed && !hoverZoom.active ? 'scale(1.55)' : 'scale(1)',
                  transition: 'transform 0.22s ease',
                  userSelect: 'none',
                }}
              />
              {hoverZoom.active && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(15, 23, 42, 0.22)',
                      pointerEvents: 'none',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: hoverZoom.lensX,
                      top: hoverZoom.lensY,
                      width: 150,
                      height: 150,
                      border: '2px solid #ffffff',
                      boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.26), 0 6px 20px rgba(0,0,0,0.18)',
                      backgroundImage: `url("${activeImageUrl}")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: 'contain',
                      backgroundPosition: 'center',
                      backgroundColor: 'rgba(255,255,255,0.12)',
                      pointerEvents: 'none',
                    }}
                  />
                </>
              )}
              {!hoverZoom.active && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    background: 'rgba(15,23,42,0.72)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 99,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <ZoomIn size={12} /> Hover to Magnify
                </span>
              )}
            </div>

            {/* Thumbnail Selector Strip */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                marginTop: 16,
                flexWrap: 'wrap',
              }}
            >
              {gallery.map((img, idx) => (
                <button
                  key={`${img}_${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImgIdx(idx);
                    setZoomed(false);
                  }}
                  style={{
                    width: 66,
                    height: 66,
                    padding: 4,
                    borderRadius: 10,
                    background: '#fff',
                    border: idx === activeImgIdx ? `2px solid ${accentColor}` : '1px solid #e8e8e8',
                    cursor: 'pointer',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }}
                  />
                </button>
              ))}
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveImgIdx((i) => (i + 1) % gallery.length)}
                  aria-label="Next image"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border: '1px solid #e2e8f0',
                    background: '#fff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              )}
            </div>

            {/* Product Details Section (Left Column, Blinkit style) */}
            <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid #eeeeee' }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 19, fontWeight: 800, color: '#1f1f1f' }}>
                Product Details
              </h3>
              {(showMoreDetails ? detailPairs : detailPairs.slice(0, 2)).map(([label, val]) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1f1f1f' }}>{label}</div>
                  <div style={{ fontSize: 13.5, color: '#666666', marginTop: 3, lineHeight: 1.45 }}>{val}</div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setShowMoreDetails((v) => !v)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: accentColor,
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {showMoreDetails ? (
                  <>
                    View less details <ChevronUp size={15} />
                  </>
                ) : (
                  <>
                    View more details <ChevronDown size={15} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Product Info + Side Hover Magnifier */}
          <div style={{ padding: '24px 0 32px 36px', position: 'sticky', top: 96, alignSelf: 'start' }}>
            {hoverZoom.active && activeImageUrl && (
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 24,
                  right: 0,
                  height: 500,
                  zIndex: 40,
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(15, 23, 42, 0.1)',
                  borderRadius: 12,
                  boxShadow: '0 20px 44px rgba(15, 23, 42, 0.14)',
                  backgroundImage: `url("${activeImageUrl}")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '260%',
                  backgroundPosition: `${hoverZoom.xPct}% ${hoverZoom.yPct}%`,
                  pointerEvents: 'none',
                }}
              />
            )}
            <div style={{ fontSize: 12, color: '#666666', marginBottom: 8 }}>
              <span style={{ cursor: 'pointer', color: '#1f1f1f' }} onClick={onBack}>Home</span>
              {' / '}
              <span>{product.category || 'Grocery'}</span>
              {' / '}
              <span style={{ color: '#888' }}>{product.name}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: '#1f1f1f', lineHeight: 1.25 }}>
                {product.name}
              </h1>
              <span
                title={product.veg === false ? 'Non-Veg' : 'Vegetarian'}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  border: `1.6px solid ${product.veg === false ? '#dc2626' : '#0c831f'}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: product.veg === false ? '#dc2626' : '#0c831f',
                  }}
                />
              </span>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                marginTop: 10,
                background: '#f8f8f8',
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: 11.5,
                fontWeight: 800,
                color: '#1f1f1f',
              }}
            >
              <Clock size={13} color={accentColor} /> {etaText.toUpperCase()}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eeeeee', margin: '18px 0' }} />

            {/* Variant / Unit Selector */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1f1f1f', marginBottom: 10 }}>
                Select Unit
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {variants.map((v, idx) => {
                  const selected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      style={{
                        minWidth: 96,
                        padding: '10px 16px',
                        borderRadius: 12,
                        border: selected ? `1.5px solid ${accentColor}` : '1px solid #e0e0e0',
                        background: selected ? '#f7fff9' : '#ffffff',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: '#333' }}>{v.label}</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#1f1f1f', marginTop: 2 }}>
                        ₹{v.price}
                        {v.mrp > v.price && (
                          <span style={{ marginLeft: 5, fontSize: 11, color: '#888', textDecoration: 'line-through', fontWeight: 500 }}>
                            ₹{v.mrp}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price + Add to Cart CTA Row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#666' }}>{activeVariant.label}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <span style={{ fontSize: 20, fontWeight: 900, color: '#1f1f1f' }}>₹{activeVariant.price}</span>
                  {activeVariant.mrp > activeVariant.price && (
                    <span style={{ fontSize: 13, color: '#888', textDecoration: 'line-through' }}>
                      MRP ₹{activeVariant.mrp}
                    </span>
                  )}
                  {discPct > 0 && (
                    <span
                      style={{
                        background: '#5478e8',
                        color: '#fff',
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: 4,
                      }}
                    >
                      {discPct}% OFF
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>(Inclusive of all taxes)</div>
              </div>

              {outOfStock ? (
                <div style={{ padding: '12px 22px', borderRadius: 8, background: '#f1f5f9', color: '#64748b', fontWeight: 700, fontSize: 14 }}>
                  Out of stock
                </div>
              ) : activeQty > 0 ? (
                <div
                  style={{
                    height: 45,
                    minWidth: 136,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 14px',
                    borderRadius: 8,
                    background: accentColor,
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: 16,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onDecCart(activeVariant.key)}
                    style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex' }}
                  >
                    <Minus size={17} />
                  </button>
                  <span>{activeQty}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart(
                        {
                          ...product,
                          itemId: activeVariant.key,
                          price: activeVariant.price,
                          mrp: activeVariant.mrp,
                          unit: activeVariant.label,
                        },
                        'Mart',
                      )
                    }
                    style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex' }}
                  >
                    <Plus size={17} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onAddToCart(
                      {
                        ...product,
                        itemId: activeVariant.key,
                        price: activeVariant.price,
                        mrp: activeVariant.mrp,
                        unit: activeVariant.label,
                      },
                      'Mart',
                    )
                  }
                  style={{
                    height: 45,
                    minWidth: 136,
                    border: 'none',
                    borderRadius: 8,
                    background: accentColor,
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: 14.5,
                    cursor: 'pointer',
                  }}
                >
                  Add to cart
                </button>
              )}
            </div>

            {/* Why shop from winkit? */}
            <div style={{ marginTop: 28 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800, color: '#1f1f1f' }}>
                Why shop from winkit?
              </h3>
              <div style={{ display: 'grid', gap: 16 }}>
                {[
                  {
                    icon: <Clock size={22} color="#b45309" />,
                    title: 'Round The Clock Delivery',
                    desc: 'Get items delivered to your doorstep in minutes, day or night.',
                  },
                  {
                    icon: <Tag size={22} color="#b45309" />,
                    title: 'Best Prices & Offers',
                    desc: 'Best price destination with offers directly from the manufacturers.',
                  },
                  {
                    icon: <Sparkles size={22} color="#b45309" />,
                    title: 'Wide Assortment',
                    desc: 'Choose from thousands of products across food, personal care, household & more.',
                  },
                ].map((row) => (
                  <div key={row.title} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        background: '#fef9c3',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {row.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1f1f1f' }}>{row.title}</div>
                      <div style={{ fontSize: 12.5, color: '#666666', marginTop: 2, lineHeight: 1.4 }}>{row.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  marginTop: 18,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  color: '#475569',
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={16} color={accentColor} /> 100% Genuine Products • 72-Hour Easy Replacement
              </div>
            </div>
          </div>
        </div>

        {/* Below the Fold: 3 Horizontal Carousels */}
        {renderCarouselSection('Similar products', similarProducts, simScrollRef)}
        {renderCarouselSection('Top products in this category', topCategoryProducts, topCatScrollRef)}
        {renderCarouselSection('People also bought', peopleAlsoBought, boughtScrollRef)}
      </div>
    </div>
  );
}
