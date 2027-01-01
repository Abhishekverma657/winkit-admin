import { io } from 'socket.io-client';

const _envApi = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const _isLocalHost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
export const API_BASE = _isLocalHost ? 'http://localhost:4000' : (_envApi || 'http://localhost:4000');

let ringTimer = null;
let sharedAudioCtx = null;

function getAudioCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playOrderAlertBeep() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    [880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.24, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.26);
    });
  } catch (_) {}
}

export function startOrderRingLoop() {
  if (ringTimer) return;
  playOrderAlertBeep();
  ringTimer = setInterval(() => {
    playOrderAlertBeep();
  }, 2400);
}

export function stopOrderRingLoop() {
  if (ringTimer) {
    clearInterval(ringTimer);
    ringTimer = null;
  }
}

export function requestWebNotificationPermission() {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  } catch (_) {}
}

export async function unlockAlertsAndNotifications() {
  playOrderAlertBeep();
  if (typeof Notification === 'undefined') return 'unsupported';
  let perm = Notification.permission;
  if (perm === 'default') {
    try {
      perm = await Notification.requestPermission();
    } catch (_) {}
  }
  if (perm === 'granted') {
    showOrderWebNotification({
      title: '🔔 Winkit Alerts Enabled',
      body: 'New orders will now ring & show desktop notifications.',
      tag: 'winkit_test',
    });
  }
  return perm;
}

export function showOrderWebNotification({ title, body, tag }) {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const n = new Notification(title, {
        body,
        icon: '/winkit_logo.png',
        tag: tag || `winkit_${Date.now()}`,
        requireInteraction: true,
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    }
  } catch (_) {}
}

export function subscribeOrderEvents({ onNewOrder, onUpdatedOrder }) {
  const socket = io(API_BASE, { transports: ['websocket', 'polling'] });
  if (onNewOrder) socket.on('order:new', onNewOrder);
  if (onUpdatedOrder) socket.on('order:updated', onUpdatedOrder);
  return () => {
    stopOrderRingLoop();
    socket.disconnect();
  };
}

export function subscribeListingEvents({ onListingPending, onListingUpdated, onListingDeleted, onCatalogUpdated }) {
  const socket = io(API_BASE, { transports: ['websocket', 'polling'] });
  if (onListingPending) socket.on('listing:pending', onListingPending);
  if (onListingUpdated) socket.on('listing:updated', onListingUpdated);
  if (onListingDeleted) socket.on('listing:deleted', onListingDeleted);
  if (onCatalogUpdated) socket.on('catalog:updated', onCatalogUpdated);
  return () => {
    socket.disconnect();
  };
}

export async function patchOrderStatus(orderId, status, extra = {}) {
  const res = await fetch(`${API_BASE}/api/v1/orders/${orderId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, ...extra }),
  });
  return res.json();
}
