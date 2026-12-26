import React, { useState } from 'react';
import { API_BASE } from '../utils/realtimeOrders';
import { X, UploadCloud, Plus, Trash2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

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
  const [imageInfo, setImageInfo] = useState('');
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

  const handleFileSelect = async (file) => {
    if (!file) return;
    setImageInfo('Uploading photo to cloud...');
    setImageUrl(URL.createObjectURL(file));
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/api/v1/upload`, { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.ok) {
        setImageUrl(data.url);
        setImageInfo(`Photo uploaded: ${file.name}`);
      } else {
        setImageInfo(`Preview only (${data.error || 'upload failed'})`);
      }
    } catch (_) {
      setImageInfo('Local preview (server offline)');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: initialData?.id || `item_${Date.now()}`,
      name: title.trim(),
      title: title.trim(),
      category,
      subTab: category,
      subCategory: subCategory.trim(),
      brand: brand.trim(),
      description,
      imageUrl,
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
  };

  return (
    <div className="modal-bg">
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ width: 760, maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: 24 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid #e5e7eb', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 900 }}>
              {isFood
                ? 'Add / Edit Restaurant Dish'
                : isPrint
                ? 'Add / Edit Print Template or Activity Sheet'
                : 'Add / Edit Mart Catalog Product'}
            </h2>
            <p style={{ fontSize: 12, color: '#6b7280' }}>
              Standard Format: Square 1:1 Image (800×800px, JPG/PNG/WebP, &lt;2MB) • Sub-Category is optional/custom
            </p>
          </div>
          <button type="button" className="btn" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Section 1: Image Upload */}
        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 16, marginBottom: 18, alignItems: 'center' }}>
          <div style={{ width: 150, height: 150, borderRadius: 14, border: '1px solid #e5e7eb', background: '#f8fafc', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {imageUrl ? (
              <img src={imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 11.5, padding: 10 }}>
                <ImageIcon size={28} style={{ marginBottom: 6 }} />
                <div>1:1 Square Preview</div>
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, border: '2px dashed #93c5fd', borderRadius: 12, background: '#eff6ff', cursor: 'pointer', fontWeight: 800, fontSize: 13, color: '#1d4ed8', marginBottom: 10 }}>
              <UploadCloud size={18} /> Upload {isPrint ? 'Template Preview' : 'Product Photo'} (JPG / PNG / WebP • Max 2MB)
              <input type="file" accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }} onChange={(e) => handleFileSelect(e.target.files?.[0])} />
            </label>
            <input className="input" placeholder="Or paste Image URL (https://...)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            <div style={{ fontSize: 11.5, color: imageInfo ? '#15803d' : '#6b7280', marginTop: 6, fontWeight: 600 }}>
              {imageInfo || 'Tip: Clean 800×800px photo with no watermarks.'}
            </div>
          </div>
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
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-green">
            <CheckCircle2 size={16} /> Save & Publish
          </button>
        </div>
      </form>
    </div>
  );
}
