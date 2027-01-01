import React, { useState } from 'react';
import { API_BASE } from '../utils/realtimeOrders';
import { X, UploadCloud, Plus, Trash2, Image as ImageIcon, CheckCircle2, Film, Link2 } from 'lucide-react';
import { Spinner } from './UiFeedback';

export default function ProductUploadModal({ mode = 'food', initialData = null, onClose, onSave }) {
  const activeMode = initialData?.verticalType || mode;
  const isFood = activeMode === 'food';
  const isPrint = activeMode === 'print';

  const [title, setTitle] = useState(initialData?.name || initialData?.title || '');
  const [category, setCategory] = useState(
    initialData?.category ||
      initialData?.subTab ||
      (isFood ? 'Biryani' : isPrint ? 'Print Templates' : 'Groceries')
  );
  const [subCategory, setSubCategory] = useState(initialData?.subCategory || '');
  const [brand, setBrand] = useState(initialData?.brand || (isPrint ? 'Winkit Print' : ''));
  const [description, setDescription] = useState(initialData?.description || '');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
  const [galleryImages, setGalleryImages] = useState(() => {
    const arr = Array.isArray(initialData?.galleryImages) ? initialData.galleryImages.filter(Boolean) : [];
    return arr;
  });
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl || '');
  const [mediaInfo, setMediaInfo] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlKind, setUrlKind] = useState('image');
  const [saving, setSaving] = useState(false);
  const [dietary, setDietary] = useState(initialData?.veg === false ? 'Non-Veg' : 'Veg');
  const [spiceLevel, setSpiceLevel] = useState(initialData?.spiceLevel || 'Medium');
  const [mrp, setMrp] = useState(initialData?.mrp || (isPrint ? 60 : 299));
  const [price, setPrice] = useState(initialData?.price || (isPrint ? 19 : 249));
  const [gst, setGst] = useState(initialData?.gst || (isFood ? 5 : isPrint ? 18 : 12));
  const [prepOrShelf, setPrepOrShelf] = useState(
    initialData?.prepOrShelf || (isFood ? '18 mins' : isPrint ? '15 mins' : '7 Days')
  );
  const [paperGsm, setPaperGsm] = useState(initialData?.paperGsm || '120 GSM Matte');
  const [stock, setStock] = useState(initialData?.stock ?? 100);
  const [sku, setSku] = useState(initialData?.sku || `WK-${Math.floor(1000 + Math.random() * 9000)}`);

  const [variants, setVariants] = useState(
    initialData?.variantsList ||
      (isPrint
        ? [{ label: '1 pc Pack of 2', mrp: 60, price: 19 }]
        : [
            { label: isFood ? 'Half' : '500 g', mrp: isFood ? 199 : 149, price: isFood ? 169 : 129 },
            { label: isFood ? 'Full' : '1 kg', mrp: isFood ? 349 : 289, price: isFood ? 299 : 249 },
          ])
  );

  const [addons, setAddons] = useState(
    initialData?.addonsList || (isFood ? [{ name: 'Extra Raita', price: 35 }, { name: 'Roasted Papad', price: 20 }] : [])
  );

  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const uploadSingleFile = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(`${API_BASE}/api/v1/upload`, { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.ok && data.url) return data.url;
    } catch (_) {}
    return URL.createObjectURL(file);
  };

  const handleMediaFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploadingMedia(true);
    setMediaInfo(`Uploading ${files.length} file${files.length > 1 ? 's' : ''}...`);
    try {
      let addedImgs = 0;
      let addedVid = false;
      for (const file of files) {
        const uploadedUrl = await uploadSingleFile(file);
        if (file.type.startsWith('video/')) {
          setVideoUrl(uploadedUrl);
          addedVid = true;
        } else {
          setImageUrl((prevCover) => {
            if (!prevCover) return uploadedUrl;
            setGalleryImages((prevGal) => (prevGal.includes(uploadedUrl) ? prevGal : [...prevGal, uploadedUrl]));
            return prevCover;
          });
          addedImgs += 1;
        }
      }
      const parts = [];
      if (addedImgs) parts.push(`${addedImgs} image${addedImgs > 1 ? 's' : ''}`);
      if (addedVid) parts.push('1 video');
      setMediaInfo(`Added ${parts.join(' & ')}`);
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAddUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (urlKind === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(clean)) {
      setVideoUrl(clean);
      setMediaInfo('Video URL added');
    } else {
      if (!imageUrl) {
        setImageUrl(clean);
      } else {
        setGalleryImages((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
      }
      setMediaInfo('Image URL added');
    }
    setUrlInput('');
    setShowUrlBar(false);
  };

  const allImages = [imageUrl, ...galleryImages].filter(Boolean);

  const removeImageAt = (idx) => {
    const next = allImages.filter((_, i) => i !== idx);
    setImageUrl(next[0] || '');
    setGalleryImages(next.slice(1));
  };

  const setAsCover = (idx) => {
    if (idx === 0) return;
    const chosen = allImages[idx];
    const rest = allImages.filter((_, i) => i !== idx);
    setImageUrl(chosen);
    setGalleryImages(rest);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onSave({
        id: initialData?.id || `item_${Date.now()}`,
        name: title.trim(),
        title: title.trim(),
        category,
        subTab: category,
        subCategory: subCategory.trim(),
        brand: brand.trim(),
        description,
        imageUrl,
        galleryImages,
        videoUrl: videoUrl.trim(),
        veg: dietary === 'Veg',
        dietary,
        spiceLevel,
        mrp: Number(mrp),
        price: Number(price),
        gst: Number(gst),
        prepOrShelf,
        paperGsm,
        stock: Number(stock),
        sku,
        weight: variants[0]?.label || '1 pc',
        variants: variants.map((v) => `${v.label} ₹${v.price}`).join(' • '),
        addons: addons.map((a) => `${a.name} (+₹${a.price})`).join(', ') || 'None',
        variantsList: variants,
        addonsList: addons,
        verticalType: activeMode,
        inStock: true,
        active: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-bg">
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ width: 760, maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: 24 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid #e2e8f0', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: '#0f172a', margin: 0 }}>
              {isFood
                ? 'Add / Edit Restaurant Dish'
                : isPrint
                ? 'Add / Edit Print Template'
                : 'Add / Edit Mart Product'}
            </h2>
            <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 4 }}>
              Upload multiple 1:1 photos or a short product video in one place
            </p>
          </div>
          <button type="button" className="btn" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Section 1: Unified Media Uploader (Multiple Images + Video) */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleMediaFiles(e.dataTransfer?.files);
          }}
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
              Media Gallery ({allImages.length} {allImages.length === 1 ? 'photo' : 'photos'}{videoUrl ? ' + 1 video' : ''})
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                type="button"
                className="btn"
                style={{ fontSize: 12, padding: '6px 10px' }}
                onClick={() => setShowUrlBar((v) => !v)}
              >
                <Link2 size={13} /> Paste URL
              </button>
              <label className="btn btn-primary" style={{ fontSize: 12, padding: '6px 12px', cursor: 'pointer' }}>
                {uploadingMedia ? <Spinner size={13} /> : <UploadCloud size={14} />}
                {uploadingMedia ? 'Uploading...' : 'Add Photos / Video'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    handleMediaFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          {showUrlBar && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <select className="select" style={{ width: 110, fontSize: 12 }} value={urlKind} onChange={(e) => setUrlKind(e.target.value)}>
                <option value="image">Image URL</option>
                <option value="video">Video URL</option>
              </select>
              <input
                className="input"
                style={{ flex: 1, minWidth: 200, fontSize: 12.5 }}
                placeholder={urlKind === 'video' ? 'https://.../product.mp4' : 'https://.../photo.jpg'}
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
              <button type="button" className="btn btn-green" style={{ fontSize: 12 }} onClick={handleAddUrl}>
                Add
              </button>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {allImages.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                style={{
                  position: 'relative',
                  width: 84,
                  height: 84,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: idx === 0 ? '2px solid #0f172a' : '1px solid #cbd5e1',
                  background: '#fff',
                }}
              >
                <img src={src} alt={`Media ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {idx === 0 ? (
                  <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#0f172a', color: '#fff', fontSize: 9.5, fontWeight: 600, padding: '1px 6px', borderRadius: 4 }}>
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsCover(idx)}
                    style={{ position: 'absolute', bottom: 4, left: 4, background: 'rgba(15,23,42,0.75)', color: '#fff', fontSize: 9.5, border: 'none', padding: '1px 5px', borderRadius: 4, cursor: 'pointer' }}
                  >
                    Set Cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImageAt(idx)}
                  aria-label="Remove image"
                  style={{ position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 999, border: 'none', background: 'rgba(15,23,42,0.75)', color: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                >
                  <X size={11} />
                </button>
              </div>
            ))}

            {videoUrl && (
              <div
                style={{
                  position: 'relative',
                  width: 84,
                  height: 84,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid #cbd5e1',
                  background: '#0f172a',
                  color: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  fontSize: 10.5,
                  fontWeight: 500,
                }}
              >
                <Film size={20} />
                <span>Video</span>
                <button
                  type="button"
                  onClick={() => setVideoUrl('')}
                  aria-label="Remove video"
                  style={{ position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 999, border: 'none', background: 'rgba(255,255,255,0.2)', color: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                >
                  <X size={11} />
                </button>
              </div>
            )}

            <label
              style={{
                width: allImages.length === 0 && !videoUrl ? '100%' : 84,
                height: 84,
                borderRadius: 10,
                border: '1px dashed #94a3b8',
                background: '#fff',
                display: 'flex',
                flexDirection: allImages.length === 0 && !videoUrl ? 'row' : 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                cursor: 'pointer',
                color: '#475569',
                fontSize: 12,
                fontWeight: 500,
                padding: '0 12px',
              }}
            >
              {uploadingMedia ? <Spinner size={18} /> : <ImageIcon size={18} />}
              <span>{allImages.length === 0 && !videoUrl ? 'Drop or select photos & MP4 video (multi-select supported)' : 'Add more'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => {
                  handleMediaFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {mediaInfo && (
            <div style={{ fontSize: 11.5, color: '#15803d', marginTop: 8, fontWeight: 500 }}>{mediaInfo}</div>
          )}
        </div>

        {/* Section 2: Basic Details + Optional/Custom Sub-Category */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>{isFood ? 'Dish Name *' : isPrint ? 'Template Title *' : 'Product Title *'}</label>
            <input className="input" placeholder={isFood ? 'e.g. Hyderabadi Dum Biryani' : isPrint ? 'e.g. Teen Patti Variations' : 'e.g. Amul Taaza Milk'} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Main Category</label>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              {isFood
                ? ['Biryani', 'Starters', 'North Indian', 'Pizza & Burgers', 'Desserts', 'Beverages'].map((c) => <option key={c}>{c}</option>)
                : isPrint
                ? ['Print Templates', 'Activity Sheets', 'Festive Cards', 'Calendars', 'Passport & Photos'].map((c) => <option key={c}>{c}</option>)
                : ['Groceries', 'Winter', 'Electronics', 'Beauty', 'Gifting', 'Snacks & Drinks'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Sub-Category <span style={{ color: '#6b7280', fontWeight: 500 }}>(Optional • Custom allowed)</span></label>
            <input
              className="input"
              placeholder={isFood ? 'e.g. Chef Specials, Midnight Menu...' : isPrint ? 'e.g. Kids Ages 3-6, Christmas...' : 'e.g. Organic Dairy, Fast Chargers...'}
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>{isFood ? 'Kitchen Tag / Highlight' : isPrint ? 'Paper GSM / Finish' : 'Brand Name'}</label>
            {isPrint ? (
              <select className="select" value={paperGsm} onChange={(e) => setPaperGsm(e.target.value)}>
                <option>70 GSM Standard</option>
                <option>100 GSM Premium</option>
                <option>120 GSM Matte</option>
                <option>250 GSM Glossy Photo</option>
              </select>
            ) : (
              <input className="input" placeholder={isFood ? 'e.g. Bestseller, Must Try' : 'e.g. Amul, Boat, Nivea'} value={brand} onChange={(e) => setBrand(e.target.value)} />
            )}
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Description / Highlights</label>
            <input className="input" placeholder="Shown on Detail Page..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>

        {/* Section 3: Pricing, GST & Stock */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
          {isFood && (
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Dietary Type</label>
              <select className="select" value={dietary} onChange={(e) => setDietary(e.target.value)}>
                <option value="Veg">🟢 Pure Veg</option>
                <option value="Non-Veg">🔺 Non-Veg</option>
                <option value="Egg">🟡 Contains Egg</option>
              </select>
            </div>
          )}
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>MRP (₹)</label>
            <input type="number" className="input" value={mrp} onChange={(e) => setMrp(Number(e.target.value))} />
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>Selling Price (₹) {discountPct > 0 && <span style={{ color: '#15803d' }}>({discountPct}% OFF)</span>}</label>
            <input type="number" className="input" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>GST Slab (%)</label>
            <select className="select" value={gst} onChange={(e) => setGst(Number(e.target.value))}>
              <option value={0}>0% (Essential)</option>
              <option value={5}>5% (Food)</option>
              <option value={12}>12% (Packaged)</option>
              <option value={18}>18% (Tech / Print)</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>{isFood ? 'Prep Time' : isPrint ? 'Print SLA' : 'Shelf Life'}</label>
            <input className="input" value={prepOrShelf} onChange={(e) => setPrepOrShelf(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>Stock Qty</label>
            <input type="number" className="input" value={stock} onChange={(e) => setStock(Number(e.target.value))} />
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700 }}>SKU / Barcode</label>
            <input className="input" value={sku} onChange={(e) => setSku(e.target.value)} />
          </div>
          {isFood && (
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Spice Level</label>
              <select className="select" value={spiceLevel} onChange={(e) => setSpiceLevel(e.target.value)}>
                <option>Mild</option><option>Medium</option><option>Spicy</option>
              </select>
            </div>
          )}
        </div>

        {/* Section 4: Variants */}
        <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: 13 }}>
              {isFood ? 'Portion Variants (Half / Full)' : isPrint ? 'Pack / Sheet Variants' : 'Pack Size Variants (250g / 500g / 1kg)'}
            </strong>
            <button type="button" className="btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => setVariants([...variants, { label: '', mrp: 0, price: 0 }])}>
              <Plus size={13} /> Add Variant
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 36px', gap: 8, marginBottom: 8 }}>
              <input className="input" placeholder="Label" value={v.label} onChange={(e) => {
                const next = [...variants]; next[idx].label = e.target.value; setVariants(next);
              }} />
              <input type="number" className="input" placeholder="MRP ₹" value={v.mrp} onChange={(e) => {
                const next = [...variants]; next[idx].mrp = Number(e.target.value); setVariants(next);
              }} />
              <input type="number" className="input" placeholder="Price ₹" value={v.price} onChange={(e) => {
                const next = [...variants]; next[idx].price = Number(e.target.value); setVariants(next);
              }} />
              <button type="button" className="btn" style={{ padding: 0 }} onClick={() => setVariants(variants.filter((_, i) => i !== idx))}><Trash2 size={14} color="#dc2626" /></button>
            </div>
          ))}
        </div>

        {/* Section 5: Add-ons */}
        {!isPrint && (
          <div style={{ background: '#f8fafc', padding: 14, borderRadius: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 13 }}>Optional Add-ons / Extras</strong>
              <button type="button" className="btn" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => setAddons([...addons, { name: '', price: 25 }])}>
                <Plus size={13} /> Add Add-on
              </button>
            </div>
            {addons.length === 0 ? (
              <div style={{ fontSize: 12, color: '#6b7280' }}>No add-ons added.</div>
            ) : (
              addons.map((a, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 36px', gap: 8, marginBottom: 8 }}>
                  <input className="input" placeholder="Add-on Name" value={a.name} onChange={(e) => {
                    const next = [...addons]; next[idx].name = e.target.value; setAddons(next);
                  }} />
                  <input type="number" className="input" placeholder="Extra ₹" value={a.price} onChange={(e) => {
                    const next = [...addons]; next[idx].price = Number(e.target.value); setAddons(next);
                  }} />
                  <button type="button" className="btn" style={{ padding: 0 }} onClick={() => setAddons(addons.filter((_, i) => i !== idx))}><Trash2 size={14} color="#dc2626" /></button>
                </div>
              ))
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn" disabled={saving || uploadingMedia} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-green" disabled={saving || uploadingMedia}>
            {saving ? <Spinner size={15} /> : <CheckCircle2 size={16} />}
            {saving ? 'Submitting...' : uploadingMedia ? 'Uploading media...' : 'Save & Submit'}
          </button>
        </div>
      </form>
    </div>
  );
}
