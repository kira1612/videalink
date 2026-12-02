import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell, Search, RefreshCw, Check, Activity, AlertCircle,
  CheckCircle2, XCircle, Menu, X, ArrowRight, Inbox
} from 'lucide-react';
import { dashboardApi, devicesApi } from '../../services/api';
import { getUserScopedKey } from '../../utils/dashboardPrefs';

const notifType = {
  warning: { Icon: AlertCircle, bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400' },
  success: { Icon: CheckCircle2, bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  info: { Icon: Activity, bg: 'bg-sky-500/10', text: 'text-sky-400', dot: 'bg-sky-400' },
  error: { Icon: XCircle, bg: 'bg-rose-500/10', text: 'text-rose-400', dot: 'bg-rose-400' },
};

function inferActivityType(item) {
  const txt = `${item?.type || ''} ${item?.event || ''}`.toLowerCase();
  if (txt.includes('error') || txt.includes('fail') || txt.includes('gagal')) return 'error';
  if (txt.includes('offline') || txt.includes('warn') || txt.includes('alert') || txt.includes('trigger')) return 'warning';
  if (txt.includes('online') || txt.includes('connect') || txt.includes('sync') || txt.includes('create')) return 'success';
  return 'info';
}

export default function Navbar({ title, onOpenMobileNav }) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const s = localStorage.getItem('iot_user');
      const parsed = s ? JSON.parse(s) : null;
      return parsed && typeof parsed === 'object' ? parsed : { name: 'Administrator', email: 'admin@platform.io' };
    } catch {
      return { name: 'Administrator', email: 'admin@platform.io' };
    }
  });
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState('all'); // 'all' | 'unread'
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [readIds, setReadIds] = useState(() => {
    try {
      const raw = localStorage.getItem(getUserScopedKey('iot_read_notifs'));
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const notifRef = useRef(null);

  const persistReadIds = useCallback((nextSet) => {
    try {
      localStorage.setItem(getUserScopedKey('iot_read_notifs'), JSON.stringify(Array.from(nextSet).slice(-120)));
    } catch {}
  }, []);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    if (!localStorage.getItem('iot_token')) return;
    if (showSpinner) setNotifLoading(true);
    try {
      const [actRes, devRes] = await Promise.all([
        dashboardApi.activity().catch(() => ({ data: [] })),
        devicesApi.list().catch(() => ({ data: [] })),
      ]);
      const activities = Array.isArray(actRes?.data) ? actRes.data : (actRes?.data?.data || []);
      const devices = Array.isArray(devRes?.data) ? devRes.data : (devRes?.data?.data || []);

      const items = [];
      devices
        .filter((d) => d.status === 'offline' || d.status === 'warning')
        .slice(0, 4)
        .forEach((d) => {
          items.push({
            id: `dev-status-${d.id}-${d.status}`,
            type: d.status === 'warning' ? 'warning' : 'error',
            title: `${d.name || 'Perangkat'} ${d.status === 'warning' ? 'butuh perhatian' : 'sedang offline'}`,
            body: d.type ? `Tipe ${d.type} • Periksa koneksi perangkat` : 'Periksa koneksi daya atau jaringan perangkat',
            time: 'Status live',
            to: `/app/devices/${d.id}`,
          });
        });

      activities.slice(0, 10).forEach((a, idx) => {
        items.push({
          id: `act-${a.id ?? `${a.event}-${a.device}-${a.time}-${idx}`}`,
          type: inferActivityType(a),
          title: a.event || 'Aktivitas sistem',
          body: a.device || 'Platform VideaLink',
          time: a.time || 'Baru saja',
          to: null,
        });
      });

      setNotifs(items);
    } finally {
      if (showSpinner) setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications(false);
    const iv = setInterval(() => loadNotifications(false), 30000);
    return () => clearInterval(iv);
  }, [loadNotifications]);

  const markAsRead = (id) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      persistReadIds(next);
      return next;
    });
  };

  const markAllAsRead = () => {
    setReadIds((prev) => {
      const next = new Set(prev);
      notifs.forEach((n) => next.add(n.id));
      persistReadIds(next);
      return next;
    });
  };

  const unread = notifs.filter((n) => !readIds.has(n.id)).length;
  const visibleNotifs = notifTab === 'unread' ? notifs.filter((n) => !readIds.has(n.id)) : notifs;

  useEffect(() => {
    const h = () => {
      try {
        const s = localStorage.getItem('iot_user');
        const parsed = s ? JSON.parse(s) : null;
        if (parsed && typeof parsed === 'object') setCurrentUser(parsed);
      } catch { }
    };
    window.addEventListener('user-updated', h);
    return () => window.removeEventListener('user-updated', h);
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    if (notifOpen) {
      document.addEventListener('mousedown', onDown);
      window.addEventListener('keydown', onKey);
    }
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [notifOpen]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      window.location.reload();
    }, 600);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('dev')) navigate('/app/devices');
    else if (q.includes('buck') || q.includes('data')) navigate('/app/buckets');
    else if (q.includes('end') || q.includes('hook')) navigate('/app/endpoints');
    else if (q.includes('room')) navigate('/app/rooms');
    else if (q.includes('auto')) navigate('/app/automations');
    else if (q.includes('set') || q.includes('prof')) navigate('/app/settings');
    else if (q.includes('doc') || q.includes('guide') || q.includes('panduan')) navigate('/app/guide');
    setMobileSearchOpen(false);
  };

  const initials = (currentUser?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');

  return (
    <header
      className="sticky top-0 z-30 px-4 sm:px-6 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/70 transition-colors duration-200"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="h-14 flex items-center justify-between gap-3">
        {/* ── Left: Mobile Drawer Trigger + Single Crisp Title ── */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              className="hidden sm:flex lg:hidden w-8 h-8 -ml-1 items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-colors shrink-0 cursor-pointer"
              title="Buka Menu Navigasi"
              aria-label="Buka Menu Navigasi"
            >
              <Menu size={17} />
            </button>
          )}
          <h1 className="text-[15px] font-semibold text-slate-100 tracking-[-0.015em] truncate">
            {title}
          </h1>
        </div>

        {/* ── Right: Command Search + Utility Icons + Profile Chip ── */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="sm:hidden w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-colors cursor-pointer"
            aria-label="Cari halaman"
          >
            {mobileSearchOpen ? <X size={15} /> : <Search size={15} />}
          </button>

          {/* Compact Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari halaman..."
              className="w-[180px] md:w-[220px] pl-8 pr-3 py-1.5 rounded-lg text-xs text-slate-200 placeholder-slate-500 bg-slate-900/80 border border-slate-800 hover:border-slate-700 focus:outline-none focus:border-slate-600 focus:bg-slate-900 transition-colors"
            />
          </form>

          {/* Refresh */}
          <button
            id="navbar-refresh"
            type="button"
            onClick={handleRefresh}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-colors cursor-pointer"
            title="Muat ulang"
            aria-label="Refresh data"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              id="navbar-notifications"
              type="button"
              onClick={() => {
                const next = !notifOpen;
                setNotifOpen(next);
                if (next) loadNotifications(notifs.length === 0);
              }}
              className="relative w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-colors cursor-pointer"
              aria-label={`Notifikasi${unread > 0 ? `, ${unread} belum dibaca` : ''}`}
            >
              <Bell size={15} />
              {unread > 0 && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary-400 ring-2 ring-slate-950" />
              )}
            </button>

            {notifOpen && (
              <div
                className="absolute right-0 top-10 w-[min(calc(100vw-1.5rem),340px)] rounded-xl overflow-hidden bg-slate-950/95 backdrop-blur-xl border border-slate-800 shadow-[0_18px_48px_rgba(0,0,0,0.5)] z-50"
                style={{ animation: 'fadeInDown 0.14s ease-out' }}
              >
                {/* Header */}
                <div className="px-4 pt-3 pb-2 border-b border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-slate-100 tracking-tight">Notifikasi</span>
                      {unread > 0 && (
                        <span className="text-[11px] font-mono tabular-nums text-slate-400">
                          {unread}
                        </span>
                      )}
                    </div>
                    {unread > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-[11px] text-slate-400 hover:text-slate-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check size={12} /> Tandai dibaca
                      </button>
                    )}
                  </div>

                  {/* Clean Underline Filter Tabs */}
                  <div className="flex items-center gap-4 text-xs -mb-2">
                    {[
                      { id: 'all', label: 'Semua' },
                      { id: 'unread', label: `Belum dibaca${unread > 0 ? ` (${unread})` : ''}` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setNotifTab(tab.id)}
                        className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                          notifTab === tab.id
                            ? 'border-slate-200 text-slate-100 font-medium'
                            : 'border-transparent text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Body */}
                <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-800/60">
                  {notifLoading ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500">
                      Memuat aktivitas terbaru...
                    </div>
                  ) : visibleNotifs.length === 0 ? (
                    <div className="px-4 py-9 flex flex-col items-center justify-center text-center">
                      <Inbox size={18} className="text-slate-600 mb-2" />
                      <p className="text-xs font-medium text-slate-300">
                        {notifTab === 'unread' ? 'Semua notifikasi sudah dibaca' : 'Belum ada notifikasi'}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Status perangkat dan log aktivitas akan muncul di sini.
                      </p>
                    </div>
                  ) : (
                    visibleNotifs.map((n) => {
                      const t = notifType[n.type] || notifType.info;
                      const isRead = readIds.has(n.id);
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markAsRead(n.id);
                            if (n.to) {
                              setNotifOpen(false);
                              navigate(n.to);
                            }
                          }}
                          className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-900/70 transition-colors cursor-pointer ${isRead ? 'opacity-60' : ''}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${isRead ? 'bg-slate-700' : t.dot}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-xs font-medium text-slate-100 truncate">{n.title}</p>
                              <span className="text-[10px] text-slate-500 shrink-0 tabular-nums">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5 leading-snug truncate">{n.body}</p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Footer */}
                <div className="px-4 py-2.5 border-t border-slate-800/80 bg-slate-950/80 flex items-center justify-between text-[11px]">
                  <Link
                    to="/app/settings"
                    onClick={() => setNotifOpen(false)}
                    className="text-slate-400 hover:text-slate-100 transition-colors inline-flex items-center gap-1"
                  >
                    Pengaturan notifikasi <ArrowRight size={11} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => loadNotifications(true)}
                    className="text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    Segarkan
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:block w-px h-4 bg-slate-800 mx-0.5" />

          {/* Clean Profile Chip (replaces duplicate User + Settings links) */}
          <Link
            to="/app/settings"
            className="hidden sm:flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
            title="Profil & Pengaturan"
          >
            <span className="w-6 h-6 rounded-md bg-slate-800 border border-slate-700/80 text-[10px] font-semibold text-slate-200 flex items-center justify-center shrink-0">
              {initials}
            </span>
            <span className="hidden md:inline text-xs font-medium text-slate-200 truncate max-w-[128px]">
              {currentUser?.name || 'Akun'}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Expandable Quick Search */}
      {mobileSearchOpen && (
        <form onSubmit={handleSearchSubmit} className="sm:hidden relative pb-3">
          <Search
            size={13}
            className="absolute left-3 top-[13px] text-slate-500 pointer-events-none"
          />
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari halaman (devices, buckets, settings)..."
            className="w-full h-9 pl-8 pr-3 rounded-lg text-xs text-slate-100 placeholder-slate-500 bg-slate-900 border border-slate-800 focus:outline-none focus:border-slate-600"
          />
        </form>
      )}
    </header>
  );
}
