import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronsLeft, ChevronsRight, Info, Loader2, Search, X } from 'lucide-react';

/**
 * Compact inline spinner for async button states.
 */
export function Spinner({ size = 14 }) {
  return <Loader2 size={size} className="ui-spin" aria-hidden="true" />;
}

/**
 * Modern Unslop toast notification with semantic icon & optional close action.
 */
export function ModernToast({ message, onClose }) {
  if (!message) return null;
  const text = String(message).replace(/^[🔔✅❌🆕⚠️]+\s*/, '');
  const isError = /fail|error|reject|delete|removed|could not/i.test(text);
  const isInfo = /pending|submitted|waiting/i.test(text);

  return (
    <div className="toast ui-toast" role="status" aria-live="polite">
      <span className={`ui-toast-icon ${isError ? 'is-err' : isInfo ? 'is-info' : 'is-ok'}`}>
        {isError ? <AlertCircle size={15} /> : isInfo ? <Info size={15} /> : <CheckCircle2 size={15} />}
      </span>
      <span className="ui-toast-text">{text}</span>
      {onClose && (
        <button type="button" className="ui-toast-close" onClick={onClose} aria-label="Dismiss">
          <X size={13} />
        </button>
      )}
    </div>
  );
}

/**
 * Custom Unslop confirmation modal replacing native browser confirm() dialogs.
 */
export function ConfirmDialog({
  open,
  title = 'Confirm action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div className="modal-bg" style={{ zIndex: 200 }} onClick={() => !busy && onCancel?.()}>
      <div
        className="card"
        style={{ width: 400, maxWidth: '94vw', padding: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              background: destructive ? '#fef2f2' : '#f0fdf4',
              color: destructive ? '#dc2626' : '#15803d',
            }}
          >
            <AlertTriangle size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', margin: 0 }}>{title}</h3>
            <p style={{ fontSize: 13, color: '#475569', marginTop: 6, lineHeight: 1.5 }}>{message}</p>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button type="button" className="btn" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={onConfirm}
            style={{
              background: destructive ? '#dc2626' : '#0f172a',
              color: '#fff',
              opacity: busy ? 0.75 : 1,
            }}
          >
            {busy && <Spinner size={14} />}
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Shared Unslop search + filter bar for every dashboard table.
 */
export function TableToolbar({
  search,
  onSearch,
  searchPlaceholder = 'Search...',
  filters = [],
  totalCount = 0,
  filteredCount = 0,
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#94a3b8' }} />
          <input
            className="input"
            style={{ paddingLeft: 30, width: 210, fontSize: 12.5 }}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        {filters.map((f, idx) => (
          <select
            key={f.label || idx}
            className="select"
            style={{ width: 'auto', minWidth: 130, fontSize: 12.5 }}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
          >
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
      </div>
      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>
        Showing {filteredCount} of {totalCount}
      </div>
    </div>
  );
}

/**
 * Persisted sidebar collapse state shared across Admin & Partner portals.
 */
export function useSidebarCollapse() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('winkit_sidebar_collapsed') === 'true';
    } catch (_) {
      return false;
    }
  });
  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('winkit_sidebar_collapsed', String(next));
      } catch (_) {}
      return next;
    });
  };
  return [collapsed, toggleCollapsed];
}

/**
 * Compact collapse/expand button for the sidebar header.
 */
export function SidebarToggleBtn({ collapsed, onToggle }) {
  return (
    <button
      type="button"
      className="sidebar-toggle-btn"
      onClick={onToggle}
      title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
    >
      {collapsed ? <ChevronsRight size={16} strokeWidth={1.75} /> : <ChevronsLeft size={16} strokeWidth={1.75} />}
    </button>
  );
}

/**
 * Dark-sidebar-native Winkit brand header: full mark when expanded, "it" bag icon when collapsed.
 */
export function SidebarBrand({
  collapsed,
  onToggle,
  badge = 'ADMIN',
  badgeBg = 'rgba(226,55,68,0.2)',
  badgeColor = '#fda4af',
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: collapsed ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        padding: collapsed ? '6px 0 14px' : '6px 4px 16px',
        borderBottom: '1px solid #1e293b',
        marginBottom: 10,
        gap: collapsed ? 10 : 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <img
          src="/winkit_bag_loader.png"
          alt="Winkit"
          style={{
            width: collapsed ? 30 : 28,
            height: collapsed ? 30 : 28,
            objectFit: 'contain',
            flexShrink: 0,
          }}
        />
        {!collapsed && (
          <div style={{ lineHeight: 1.05 }}>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.03em', color: '#ffffff' }}>
              Wink<span style={{ color: '#ef4444' }}>it</span>
            </div>
            <div style={{ fontSize: 9, color: '#64748b', fontWeight: 500, letterSpacing: '0.02em', marginTop: 1 }}>
              Order • Shop • Print
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {!collapsed && (
          <span className="pill" style={{ background: badgeBg, color: badgeColor, fontSize: 10 }}>
            {badge}
          </span>
        )}
        <SidebarToggleBtn collapsed={collapsed} onToggle={onToggle} />
      </div>
    </div>
  );
}
