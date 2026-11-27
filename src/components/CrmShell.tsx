'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Icon, type IconName } from './Icons';
import { NotificationsBell } from './NotificationsBell';
import { CommandPalette, ShortcutHelp, type PaletteCommand } from './CommandPalette';

type NavItem = { label: string; href: string; icon: IconName; keywords?: string };

/**
 * The sidebar is grouped by the work it supports rather than by the order modules were built, so a
 * staff member looking for tonight's cover or an overdue policy does not have to scan twenty-three
 * equally weighted links.
 */
const NAV_SECTIONS: { label: string; items: NavItem[] }[] = [
  { label: 'Overview', items: [{ label: 'Dashboard', href: '/crm/dashboard', icon: 'home', keywords: 'home overview' }] },
  { label: 'People and care', items: [
    { label: 'Referrals', href: '/crm/referrals', icon: 'clipboard', keywords: 'intake pipeline triage' },
    { label: 'Clients', href: '/crm/clients', icon: 'users', keywords: 'residents people' },
    { label: 'Placements', href: '/crm/placements', icon: 'key', keywords: 'move in rooms' },
    { label: 'Appointments', href: '/crm/appointments', icon: 'clock', keywords: 'visits meetings' },
    { label: 'Calendar', href: '/crm/calendar', icon: 'calendar', keywords: 'week diary' }
  ] },
  { label: 'Safety and quality', items: [
    { label: 'Incidents', href: '/crm/incidents', icon: 'alert', keywords: 'safeguarding' },
    { label: 'Concerns', href: '/crm/concerns', icon: 'alert', keywords: 'safeguarding worry' },
    { label: 'Complaints', href: '/crm/complaints', icon: 'clipboard' },
    { label: 'Compliance', href: '/crm/compliance', icon: 'shield', keywords: 'gas safety fire certificates' },
    { label: 'Policies', href: '/crm/policies', icon: 'file' }
  ] },
  { label: 'Property and operations', items: [
    { label: 'Properties', href: '/crm/properties', icon: 'building', keywords: 'homes rooms' },
    { label: 'Repairs', href: '/crm/maintenance', icon: 'settings', keywords: 'maintenance' },
    { label: 'Rota', href: '/crm/rota', icon: 'calendar', keywords: 'shifts cover' },
    { label: 'Tasks', href: '/crm/tasks', icon: 'check', keywords: 'to do' }
  ] },
  { label: 'Governance', items: [
    { label: 'Billing', href: '/crm/billing', icon: 'chart', keywords: 'invoices housing benefit' },
    { label: 'Reports', href: '/crm/reports', icon: 'chart' },
    { label: 'Documents', href: '/crm/documents', icon: 'file' },
    { label: 'Services', href: '/crm/settings/services', icon: 'clipboard' },
    { label: 'Content', href: '/crm/content', icon: 'file', keywords: 'website news' },
    { label: 'Governance', href: '/crm/governance', icon: 'shield', keywords: 'data subject retention' },
    { label: 'Audit log', href: '/crm/audit', icon: 'shield' },
    { label: 'Users and roles', href: '/crm/users', icon: 'users', keywords: 'staff invite' },
    { label: 'Settings', href: '/crm/settings', icon: 'settings' }
  ] }
];

const ALL_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);
const GO_KEYS: Record<string, string> = { d: '/crm/dashboard', r: '/crm/referrals', c: '/crm/clients', t: '/crm/tasks', a: '/crm/calendar', p: '/crm/properties', i: '/crm/incidents' };
const THEME_KEY = 'sn-crm-theme';
const COLLAPSE_KEY = 'sn-crm-collapsed';

/** The longest matching href wins, so /crm/referrals/new reads as Referrals and not as Calendar. */
function activeItem(pathname: string): NavItem | null {
  return ALL_ITEMS
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((left, right) => right.href.length - left.href.length)[0] ?? null;
}

function readStored(key: string) { try { return window.localStorage.getItem(key); } catch { return null; } }
const PREF_EVENT = 'sn:crm-pref';
function store(key: string, value: string) { try { window.localStorage.setItem(key, value); } catch { /* private mode */ } window.dispatchEvent(new Event(PREF_EVENT)); }
function subscribePrefs(listener: () => void) {
  window.addEventListener(PREF_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => { window.removeEventListener(PREF_EVENT, listener); window.removeEventListener('storage', listener); };
}
function themeSnapshot(): 'light' | 'dark' {
  const saved = readStored(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
const collapsedSnapshot = () => readStored(COLLAPSE_KEY) === '1';
function isTyping(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  return !!element && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName));
}

// Applied before hydration so a dark-theme user never sees a flash of the light theme.
const PRE_PAINT = `(function(){try{var a=document.currentScript.parentElement;var t=localStorage.getItem('${THEME_KEY}');if(!t&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)t='dark';a.setAttribute('data-theme',t==='dark'?'dark':'light');if(localStorage.getItem('${COLLAPSE_KEY}')==='1')a.classList.add('is-collapsed');}catch(e){}})();`;

export function CrmShell({ children, userName = 'Development admin', role = 'Organisation administrator' }: { children: React.ReactNode; userName?: string; role?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  // The drawer is open only while the current path still equals the path it was opened on, so any
  // navigation — a link, the browser Back button, a redirect — closes it without an effect.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);
  // Device preferences: null on the server, read from localStorage in the browser. The pre-paint
  // script has already applied them to the DOM, so hydration never flashes the wrong theme.
  const theme = useSyncExternalStore(subscribePrefs, themeSnapshot, () => null);
  const collapsed = useSyncExternalStore(subscribePrefs, collapsedSnapshot, () => null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  const active = activeItem(pathname);
  const section = NAV_SECTIONS.find((group) => group.items.some((item) => item.href === active?.href));

  const toggleTheme = useCallback(() => {
    store(THEME_KEY, themeSnapshot() === 'dark' ? 'light' : 'dark');
  }, []);
  const toggleCollapsed = useCallback(() => {
    store(COLLAPSE_KEY, collapsedSnapshot() ? '0' : '1');
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuPath(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Global shortcuts: Ctrl/⌘K, "/", "?", and two-key sequences such as G then R.
  useEffect(() => {
    let pending: string | null = null;
    let timer = 0;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen((value) => !value); return; }
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target) || paletteOpen) return;
      const key = event.key.toLowerCase();
      if (pending) {
        const sequence = pending; pending = null; window.clearTimeout(timer);
        if (sequence === 'g' && GO_KEYS[key]) { event.preventDefault(); router.push(GO_KEYS[key]); return; }
        if (sequence === 'n' && key === 'r') { event.preventDefault(); router.push('/crm/referrals/new'); return; }
      }
      if (event.key === '/') { event.preventDefault(); setPaletteOpen(true); return; }
      if (event.key === '?') { event.preventDefault(); setHelpOpen(true); return; }
      if (key === 'g' || key === 'n') { pending = key; timer = window.setTimeout(() => { pending = null; }, 1200); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(timer); };
  }, [router, paletteOpen]);

  const commands = useMemo<PaletteCommand[]>(() => [
    { id: 'new-referral', label: 'Record a new referral', group: 'Quick actions', icon: 'plus', href: '/crm/referrals/new', keywords: 'create add intake', shortcut: 'N R' },
    { id: 'new-client', label: 'Add a client', group: 'Quick actions', icon: 'plus', href: '/crm/clients#new', keywords: 'create resident' },
    { id: 'new-task', label: 'Create a task', group: 'Quick actions', icon: 'plus', href: '/crm/tasks#new', keywords: 'to do' },
    { id: 'new-incident', label: 'Log an incident', group: 'Quick actions', icon: 'alert', href: '/crm/incidents#new', keywords: 'safeguarding report' },
    { id: 'new-appointment', label: 'Book an appointment', group: 'Quick actions', icon: 'calendar', href: '/crm/appointments#new' },
    { id: 'toggle-theme', label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme', group: 'Preferences', icon: theme === 'dark' ? 'sun' : 'moon', run: toggleTheme, keywords: 'dark mode appearance' },
    { id: 'toggle-sidebar', label: collapsed ? 'Expand sidebar' : 'Collapse sidebar', group: 'Preferences', icon: 'sidebar', run: toggleCollapsed },
    { id: 'shortcuts', label: 'Keyboard shortcuts', group: 'Preferences', icon: 'keyboard', run: () => setHelpOpen(true), shortcut: '?' },
    ...ALL_ITEMS.map((item) => ({ id: `go-${item.href}`, label: item.label, group: 'Go to', icon: item.icon, href: item.href, keywords: item.keywords }))
  ], [theme, collapsed, toggleTheme, toggleCollapsed]);

  const link = (item: NavItem) => <Link className={active?.href === item.href ? 'active' : ''} key={item.href} href={item.href} aria-current={active?.href === item.href ? 'page' : undefined} onClick={closeMenu} title={collapsed ? item.label : undefined}><Icon name={item.icon} size={18} /><span>{item.label}</span></Link>;

  const classes = ['crm-app', collapsed ? 'is-collapsed' : ''].filter(Boolean).join(' ');
  return <div id="crm-app" className={classes} data-theme={theme ?? undefined} suppressHydrationWarning>
    <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
    <aside className={`crm-sidebar${menuOpen ? ' is-open' : ''}`} id="crm-sidebar">
      <button type="button" className="sidebar-collapse" onClick={toggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><Icon name="chevron-left" size={14} /></button>
      <div className="crm-brand">
        <Image src="/images/safe-nest-mark-light.png" alt="" width={274} height={256} priority />
        <span className="crm-brand-text"><strong>Safe Nest</strong><small>Operations</small></span>
        <button type="button" className="crm-menu-close" onClick={closeMenu} aria-label="Close navigation"><Icon name="close" size={18} /></button>
      </div>
      <button type="button" className="sidebar-search" onClick={() => setPaletteOpen(true)} title="Search (Ctrl K)"><Icon name="search" size={16} /><span>Search or jump to…</span><kbd>Ctrl K</kbd></button>
      <nav className="crm-nav" aria-label="CRM navigation">
        {NAV_SECTIONS.map((group) => <div className="crm-nav-group" key={group.label}><p className="nav-label">{group.label}</p>{group.items.map(link)}</div>)}
      </nav>
      <div className="sidebar-footer">
        <div className="avatar avatar-small" aria-hidden="true">{userName.slice(0, 1)}</div>
        <div><strong>{userName}</strong><span>{role}</span></div>
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} /></button>
        <a href="/api/auth/logout" aria-label="Sign out" title="Sign out"><Icon name="logout" size={16} /></a>
      </div>
    </aside>
    {menuOpen && <button type="button" className="crm-scrim" aria-label="Close navigation" onClick={closeMenu} />}
    <main className="crm-main" id="main">
      <header className="crm-topbar">
        <div className="crm-topbar-leading">
          <button type="button" className="crm-menu-toggle" onClick={() => setMenuPath(pathname)} aria-label="Open navigation" aria-controls="crm-sidebar" aria-expanded={menuOpen}><Icon name="menu" size={18} /></button>
          <div className="crm-breadcrumb">Safe Nest <span>/</span> {section?.label ?? 'Operations'}{active && <><span>/</span> <strong>{active.label}</strong></>}</div>
        </div>
        <div className="crm-top-actions">
          <button type="button" className="topbar-search" onClick={() => setPaletteOpen(true)} aria-label="Search records"><Icon name="search" size={16} /><span>Search records…</span><span className="kbd">Ctrl K</span></button>
          <button type="button" className="icon-button" onClick={() => setHelpOpen(true)} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)"><Icon name="keyboard" size={19} /></button>
          <NotificationsBell />
          <div className="avatar" title={userName} aria-hidden="true">{userName.slice(0, 1)}</div>
        </div>
      </header>
      {children}
    </main>
    {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} commands={commands} />}
    {helpOpen && <ShortcutHelp onClose={closeHelp} />}
  </div>;
}
