import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useAuth, API } from '../context/AuthContext';
import { useWS } from '../context/WSContext';
import { useToast } from '../context/ToastContext';
import { useLocale } from '../context/LocaleContext';
import { formatDistanceToNow } from 'date-fns';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { on } = useWS();
  const toast = useToast();
  const router = useRouter();
  const { locale, localeLabels, setLocale, t } = useLocale();
  const localeOrder = ['en', 'ru', 'kk'];
  const cycleLocale = () => {
    const nextIndex = (localeOrder.indexOf(locale) + 1) % localeOrder.length;
    setLocale(localeOrder[nextIndex]);
  };
  const [notifs, setNotifs]       = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMenu,  setShowMenu]    = useState(false);
  const [search, setSearch]         = useState('');
  const [results, setResults]       = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const notifRef = useRef(null);
  const menuRef  = useRef(null);
  const unread   = notifs.filter(n => !n.is_read).length;

  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isDark = document.documentElement.classList.contains('dark');
    setDark(isDark);
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setDark(false);
    } else {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setDark(true);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifs();
    return on('notification', n => setNotifs(p => [{ ...n, is_read: false }, ...p]));
  }, [user]);

  useEffect(() => {
    const h = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (menuRef.current  && !menuRef.current.contains(e.target))  setShowMenu(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const fetchNotifs = async () => {
    try { const r = await axios.get(`${API}/api/notifications`, { withCredentials: true }); setNotifs(r.data || []); } catch {}
  };

  const handleSearch = async e => {
    const q = e.target.value; setSearch(q);
    if (q.length < 2) { setResults([]); setShowSearch(false); return; }
    try { const r = await axios.get(`${API}/api/users/search?q=${q}`, { withCredentials: true }); setResults(r.data || []); setShowSearch(true); } catch {}
  };

  const markRead = async id => {
    await axios.put(`${API}/api/notifications/${id}/read`, {}, { withCredentials: true });
    setNotifs(p => p.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAll = async () => {
    await axios.put(`${API}/api/notifications/read-all`, {}, { withCredentials: true });
    setNotifs(p => p.map(n => ({ ...n, is_read: true })));
  };

  const handleAcceptFollow = async (n) => {
    try {
      await axios.post(`${API}/api/follow/${n.reference_id}/accept`, {}, { withCredentials: true });
      setNotifs(p => p.filter(not => not.id !== n.id));
      toast.success(t('followRequestAccepted'));
    } catch { toast.error(t('failed')); }
  };

  const handleDeclineFollow = async (n) => {
    try {
      await axios.post(`${API}/api/follow/${n.reference_id}/decline`, {}, { withCredentials: true });
      setNotifs(p => p.filter(not => not.id !== n.id));
    } catch { toast.error(t('failed')); }
  };

  if (!user) return null;
  const p = router.pathname;

  return (
    <nav className="bg-white dark:bg-[#09090b] border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-50 shadow-sm transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-3">
        {/* LOGO: nexus industrial style */}
        <Link href="/" className="font-black text-2xl text-zinc-900 dark:text-white shrink-0 tracking-tighter mr-2">
          Nexus
        </Link>

        {/* SEARCH: Zinc colors */}
        <div className="relative flex-1 max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input value={search} onChange={handleSearch}
            onBlur={() => setTimeout(() => setShowSearch(false), 200)}
            placeholder={t('searchPeople')}
            className="w-full bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 dark:focus:border-zinc-100 transition-all" />
          {showSearch && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden z-50 anim-scale">
              {results.map(u => (
                <Link key={u.id} href={`/profile/${u.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                  onClick={() => { setShowSearch(false); setSearch(''); }}>
                  <img src={u.avatar ? `${API}${u.avatar}` : '/default-avatar.png'} className="w-9 h-9 rounded-full border border-zinc-200 dark:border-zinc-700" alt="" />
                  <div>
                    <p className="text-sm font-bold dark:text-zinc-100">{u.first_name} {u.last_name}</p>
                    {u.nickname && <p className="text-xs text-zinc-500">@{u.nickname}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* NAV TABS: Black active state */}
        <div className="hidden md:flex items-center gap-1 mx-2">
          {[['/', '🏠', t('home')], ['/groups', '👥', t('groups')], ['/chat', '💬', t('chat')]].map(([href, icon, label]) => (
            <Link key={href} href={href}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-all
                ${(href === '/' ? p === '/' : p.startsWith(href))
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100'}`}>
              <span className="text-base">{icon}</span> {label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* LOCALE: btn-secondary style */}
          <button type="button" onClick={cycleLocale}
            className="btn btn-secondary !px-3 !py-1 !text-xs uppercase tracking-widest"
            title={t('switchLanguage')}>
            {localeLabels[locale]}
          </button>

          {/* THEME TOGGLE */}
          <button onClick={toggleTheme} className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors" title={t('toggleTheme')}>
            {dark ? '☀️' : '🌙'}
          </button>

          {/* NOTIFICATIONS */}
          <div className="relative" ref={notifRef}>
            <button onClick={() => { setShowNotifs(!showNotifs); setShowMenu(false); }}
              className={`relative p-2 rounded-lg transition-all ${showNotifs ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
              </svg>
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-[10px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center border-2 border-white dark:border-zinc-900 anim-scale">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden z-50 anim-scale">
                <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                  <span className="font-bold text-sm dark:text-zinc-100">{t('notifications')}</span>
                  {unread > 0 && <button onClick={markAll} className="text-xs text-zinc-900 dark:text-white hover:underline font-bold">{t('markAllRead')}</button>}
                </div>
                <div className="max-h-96 overflow-y-auto scrollbar-modern">
                  {notifs.length === 0
                    ? <div className="text-center py-10 text-zinc-400 text-sm">🔔<br/>{t('noNotifications')}</div>
                    : notifs.map(n => (
                      <div key={n.id}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 border-b border-zinc-50 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors ${!n.is_read ? 'bg-zinc-50 dark:bg-zinc-800/50' : ''}`}>
                        <button onClick={async () => { await markRead(n.id); setShowNotifs(false); router.push(n.type === 'follow_request' ? `/profile/${n.reference_id}` : `/groups/${n.reference_id}`); }}
                          className="flex items-start gap-3 flex-1 text-left">
                          {n.from_user
                            ? <img src={n.from_user.avatar ? `${API}${n.from_user.avatar}` : '/default-avatar.png'} className="w-10 h-10 rounded-full border border-zinc-100 mt-0.5" alt="" />
                            : <div className="w-10 h-10 bg-zinc-900 text-white rounded-full flex items-center justify-center text-sm shrink-0">🔔</div>
                          }
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-zinc-900 dark:text-zinc-100 leading-snug">{n.content}</p>
                            <p className="text-[10px] uppercase font-black text-zinc-400 mt-1">{n.created_at && formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}</p>
                          </div>
                          {!n.is_read && <div className="w-2 h-2 bg-zinc-900 dark:bg-white rounded-full mt-2 shrink-0" />}
                        </button>
                        {n.type === 'follow_request' && (
                          <div className="flex flex-col gap-1 ml-2">
                            <button onClick={async (e) => { e.stopPropagation(); await handleAcceptFollow(n); }}
                              className="btn btn-primary !px-2 !py-1 !text-[10px]">{t('accept')}</button>
                            <button onClick={async (e) => { e.stopPropagation(); await handleDeclineFollow(n); }}
                              className="btn btn-secondary !px-2 !py-1 !text-[10px]">{t('decline')}</button>
                          </div>
                        )}
                      </div>
                    ))
                  }
                </div>
              </div>
            )}
          </div>

          {/* USER MENU */}
          <div className="relative" ref={menuRef}>
            <button onClick={() => { setShowMenu(!showMenu); setShowNotifs(false); }}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
              <img src={user.avatar ? `${API}${user.avatar}` : '/default-avatar.png'} className="w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-700" alt="" />
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 hidden md:block">{user.first_name}</span>
              <svg className="w-4 h-4 text-zinc-400 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
              </svg>
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden z-50 anim-scale">
                <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                  <p className="font-bold text-sm dark:text-zinc-100">{user.first_name} {user.last_name}</p>
                  <p className="text-xs text-zinc-500">{user.email}</p>
                </div>
                <div className="py-1">
                  <Link href={`/profile/${user.id}`} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors" onClick={() => setShowMenu(false)}>👤 My Profile</Link>
                  <hr className="border-zinc-100 dark:border-zinc-800 mx-2 my-1" />
                  <button onClick={logout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
                    🚪 Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}