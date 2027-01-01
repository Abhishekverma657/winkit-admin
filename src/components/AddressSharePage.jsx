import React, { useState } from 'react';
import { MapPin, Navigation, Copy, Check, Share2, ArrowLeft, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { API_BASE } from '../utils/realtimeOrders';

export default function AddressSharePage({ mode = 'view', onBackToHome }) {
  const params = new URLSearchParams(window.location.search);
  const reqId = params.get('req') || '';
  const initialLabel = params.get('label') || 'Delivery Address';
  const initialAddress = params.get('address') || '';
  const initialPhone = params.get('phone') || '';

  const [label, setLabel] = useState(initialLabel === 'Delivery Address' ? 'Home' : initialLabel);
  const [fullAddress, setFullAddress] = useState(initialAddress);
  const [phone, setPhone] = useState(initialPhone);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const isRequestMode = mode === 'share_request' || !initialAddress;
  const mapsUrl = fullAddress.trim()
    ? `https://maps.google.com/?q=${encodeURIComponent(fullAddress.trim())}`
    : 'https://maps.google.com/';

  const handleUseLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          if (data?.display_name) {
            setFullAddress(data.display_name);
          } else {
            setFullAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          }
        } catch (_) {
          setFullAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } finally {
          setLocating(false);
        }
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSendWhatsApp = async () => {
    if (!fullAddress.trim()) return;
    setSubmitting(true);
    if (reqId) {
      try {
        await fetch(`${API_BASE}/api/v1/address-requests/${encodeURIComponent(reqId)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: label.trim() || 'Friend Address',
            fullAddress: fullAddress.trim(),
            phone: phone.trim(),
          }),
        });
      } catch (_) {}
    }
    setSubmitting(false);
    setSubmitted(true);
    const encodedAddr = encodeURIComponent(fullAddress.trim());
    const shareLink = `https://winkitmart.com/address?label=${encodeURIComponent(
      label.trim() || 'Home'
    )}&address=${encodedAddr}&phone=${encodeURIComponent(phone.trim())}`;
    const text =
      `📍 *${label.trim() || 'Home'} Address for Winkit Mart*\n` +
      `${fullAddress.trim()}\n` +
      (phone.trim() ? `📞 Phone: ${phone.trim()}\n` : '') +
      `\nOpen Address:\n${shareLink}\n\nGoogle Maps:\nhttps://maps.google.com/?q=${encodedAddr}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${label}: ${fullAddress}${phone ? ` | Phone: ${phone}` : ''}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {}
  };

  return (
    <div className="min-h-screen bg-[#F5F6FB] text-[#1C1C1C] flex flex-col">
      <header className="bg-white border-b border-[#EAECEF] px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-sm font-bold text-[#0C831F]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Winkit Mart</span>
        </button>
        <span className="text-xs font-semibold text-gray-500">
          Unit of ABCONE INTERNATIONAL PRIVATE LIMITED
        </span>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-[#EBF9EE] flex items-center justify-center text-[#0C831F]">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">
                {isRequestMode ? 'Share Your Delivery Address' : `${initialLabel} Address`}
              </h1>
              <p className="text-xs text-gray-500">
                {isRequestMode
                  ? 'Enter or detect your location and send it back on WhatsApp'
                  : 'Shared via Winkit Mart • 8-min delivery'}
              </p>
            </div>
          </div>

          {isRequestMode ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleUseLocation}
                disabled={locating}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#EBF9EE] text-[#0C831F] font-bold text-sm border border-[#BBE7C2]"
              >
                <Navigation className="w-4 h-4" />
                <span>{locating ? 'Detecting location...' : 'Use Current GPS Location'}</span>
              </button>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Address Label</label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Home / Work / Other"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0C831F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  House / Flat / Street / Landmark
                </label>
                <textarea
                  rows={3}
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="Enter complete delivery address..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0C831F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  Receiver Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0C831F]"
                />
              </div>

              {submitted && (
                <div className="p-3 rounded-xl bg-[#EBF9EE] border border-[#BBE7C2] flex items-center gap-2 text-xs font-bold text-[#0C831F]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Address saved! The requester can now see &amp; select it directly in their Winkit app.</span>
                </div>
              )}

              <button
                type="button"
                disabled={!fullAddress.trim() || submitting}
                onClick={handleSendWhatsApp}
                className="w-full py-3 rounded-xl bg-[#0C831F] disabled:bg-gray-300 text-white font-extrabold text-sm flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Submit & Send on WhatsApp'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EAECEF] space-y-1.5">
                <div className="text-sm font-bold text-[#1C1C1C]">{fullAddress}</div>
                {phone && <div className="text-xs font-semibold text-gray-600">Phone: {phone}</div>}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-[#EBF9EE] text-[#0C831F] font-bold text-xs flex items-center justify-center gap-1.5 border border-[#BBE7C2]"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Google Maps</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="py-2.5 px-3 rounded-xl bg-gray-100 text-gray-800 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#0C831F]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Address'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onBackToHome}
                className="w-full py-3 rounded-xl bg-[#0C831F] text-white font-extrabold text-sm flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order on Winkit Mart</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
