'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

type Summary = { openReferrals: number; openIncidents: number; overdueTasks: number; unfilledShifts: number; total: number };

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Summary | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/crm/notifications').then((res) => (res.ok ? res.json() : null)).then((json) => { if (!cancelled && json) setData(json); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onClick(event: MouseEvent) { if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false); }
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') setOpen(false); }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const items = data ? [
    { label: 'Referrals awaiting triage', count: data.openReferrals, href: '/crm/referrals' },
    { label: 'Open incidents', count: data.openIncidents, href: '/crm/incidents' },
    { label: 'Overdue tasks', count: data.overdueTasks, href: '/crm/tasks' },
    { label: 'Unfilled upcoming shifts', count: data.unfilledShifts, href: '/crm/rota' }
  ].filter((item) => item.count > 0) : [];

  return <div ref={rootRef} className="popover-wrap">
    <button className="icon-button" aria-label="Notifications" aria-expanded={open} onClick={() => setOpen((value) => !value)} style={{ position: 'relative' }}>
      <Icon name="bell" />
      {data && data.total > 0 && <span className="icon-badge">{data.total > 99 ? '99+' : data.total}</span>}
    </button>
    {open && <div role="menu" className="popover">
      <p className="popover-title">Needs attention</p>
      {items.length === 0 && <p className="popover-empty">Nothing needs your attention right now.</p>}
      {items.map((item) => <Link role="menuitem" key={item.href} href={item.href} onClick={() => setOpen(false)} className="popover-item"><span>{item.label}</span><strong>{item.count}</strong></Link>)}
    </div>}
  </div>;
}
