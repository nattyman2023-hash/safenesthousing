'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon, type IconName } from './Icons';

export type PaletteCommand = { id: string; label: string; hint?: string; group: string; icon: IconName; href?: string; run?: () => void; keywords?: string; shortcut?: string };
type SearchResult = { type: string; id: string; title: string; subtitle?: string; href: string; restricted?: boolean };

/**
 * Ctrl/⌘ K command palette: jump to any module, run quick actions, and find records. Record search
 * goes through the same audited /api/crm/search endpoint as the search page, debounced and only
 * from three characters, so the audit log records deliberate searches rather than keystrokes.
 *
 * The parent mounts this only while it is open, so every opening starts from a clean state.
 */
export function CommandPalette({ onClose, commands }: { onClose: () => void; commands: PaletteCommand[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  // Results remember which term produced them, so a stale response can never show for a new query.
  const [found, setFound] = useState<{ term: string; results: SearchResult[] }>({ term: '', results: [] });
  const term = query.trim();
  const wantsRecords = term.length >= 3;
  const records = useMemo(() => (wantsRecords && found.term === term ? found.results : []), [wantsRecords, found, term]);
  const searching = wantsRecords && found.term !== term;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  useEffect(() => {
    if (!wantsRecords) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/crm/search?q=${encodeURIComponent(term)}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { results: [] }))
        .then((json: { results?: SearchResult[] }) => setFound({ term, results: (json.results ?? []).slice(0, 8) }))
        .catch(() => { if (!controller.signal.aborted) setFound({ term, results: [] }); });
    }, 500);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, wantsRecords]);

  const items = useMemo(() => {
    const lower = term.toLowerCase();
    const matched = lower ? commands.filter((command) => `${command.label} ${command.group} ${command.keywords ?? ''}`.toLowerCase().includes(lower)) : commands;
    const recordItems: PaletteCommand[] = records.map((record) => ({ id: `record-${record.type}-${record.id}`, label: record.title, hint: [record.type, record.subtitle, record.restricted ? 'Restricted' : ''].filter(Boolean).join(' · '), group: 'Records', icon: record.restricted ? 'lock' : 'file', href: record.href }));
    const searchAll: PaletteCommand[] = term.length >= 2 ? [{ id: 'search-all', label: `Search all records for “${term}”`, group: 'Records', icon: 'search', href: `/crm/search?q=${encodeURIComponent(term)}` }] : [];
    return [...recordItems, ...matched, ...searchAll];
  }, [commands, term, records]);

  const active = Math.min(selected, Math.max(0, items.length - 1));
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [active]);

  const run = (item: PaletteCommand | undefined) => {
    if (!item) return;
    onClose();
    if (item.run) item.run();
    else if (item.href) router.push(item.href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setSelected(Math.min(items.length - 1, active + 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setSelected(Math.max(0, active - 1)); }
    else if (event.key === 'Enter') { event.preventDefault(); run(items[active]); }
    else if (event.key === 'Escape') { event.preventDefault(); onClose(); }
  };

  let lastGroup = '';
  return <div className="palette-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}>
      <div className="palette-input"><Icon name="search" size={19} /><input ref={inputRef} value={query} onChange={(event) => { setQuery(event.target.value); setSelected(0); }} placeholder="Search records, pages and actions…" aria-label="Search records, pages and actions" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined} />{searching && <span className="palette-item-text"><small>Searching…</small></span>}</div>
      <div className="palette-list" id="palette-list" role="listbox" ref={listRef}>
        {items.length === 0 && <p className="palette-empty">{wantsRecords && !searching ? 'No matches. Try a reference, name or property.' : 'Type to search.'}</p>}
        {items.map((item, index) => {
          const heading = item.group !== lastGroup ? <p className="palette-group" key={`group-${item.group}-${index}`} role="presentation">{item.group}</p> : null;
          lastGroup = item.group;
          return [heading, <button type="button" key={item.id} id={`palette-${item.id}`} role="option" aria-selected={index === active} className="palette-item" onMouseMove={() => setSelected(index)} onClick={() => run(item)}>
            <span className="palette-item-icon"><Icon name={item.icon} size={16} /></span>
            <span className="palette-item-text">{item.label}{item.hint && <small>{item.hint}</small>}</span>
            {item.shortcut && <kbd>{item.shortcut}</kbd>}
          </button>];
        })}
      </div>
      <div className="palette-footer"><span><span className="kbd">↑</span> <span className="kbd">↓</span> to move</span><span><span className="kbd">Enter</span> to open</span><span><span className="kbd">Esc</span> to close</span><span><span className="kbd">?</span> shortcuts</span></div>
    </div>
  </div>;
}

export function ShortcutHelp({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const rows: [string, string[]][] = [['Open command palette', ['Ctrl', 'K']], ['Search', ['/']], ['Go to dashboard', ['G', 'D']], ['Go to referrals', ['G', 'R']], ['Go to clients', ['G', 'C']], ['Go to tasks', ['G', 'T']], ['Go to calendar', ['G', 'A']], ['Go to properties', ['G', 'P']], ['Go to incidents', ['G', 'I']], ['New referral', ['N', 'R']], ['Show shortcuts', ['?']]];
  return <div className="confirm-dialog" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="confirm-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="shortcut-title">
      <h2 id="shortcut-title">Keyboard shortcuts</h2>
      <ul className="shortcut-list">{rows.map(([label, keys]) => <li key={label}><span>{label}</span><span>{keys.map((key) => <span className="kbd" key={key}>{key}</span>)}</span></li>)}</ul>
      <div className="confirm-dialog-actions"><button type="button" className="crm-button crm-button-secondary" onClick={onClose} autoFocus>Close</button></div>
    </div>
  </div>;
}
