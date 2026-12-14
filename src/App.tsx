import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Volume2,
  VolumeX,
  HardDriveDownload,
  LayoutGrid,
  Layers,
  Image as ImageIcon,
  Sparkles,
  Languages,
  Ticket,
} from 'lucide-react';
import { TicketCard } from './components/TicketCard';
import { TicketInspectorModal } from './components/TicketInspectorModal';
import { TicketEditorDrawer } from './components/TicketEditorDrawer';
import { PosterStudio } from './components/PosterStudio';
import { DataManagerModal } from './components/DataManagerModal';
import { DEMO_TICKETS, createSerial } from './lib/demoData';
import { I18N } from './lib/i18n';
import { playPaperClickSound, playTearAndStampSound } from './lib/sound';
import {
  computeTicketStats,
  filterAndSortTickets,
  loadPreferences,
  loadTickets,
  parseBackupJson,
  savePreferences,
  saveTickets,
  serializeBackupJson,
  type SortOrder,
} from './lib/storage';
import { DESK_THEMES } from './lib/themes';
import type {
  AppPreferences,
  DeskTheme,
  TicketCategory,
  TicketItem,
  ViewMode,
} from './types/ticket';

const DESK_THEME_ORDER: DeskTheme[] = ['gallery', 'midnight', 'matcha', 'silver'];
const FILTER_CATEGORIES: Array<TicketCategory | 'all'> = [
  'all',
  'cinema',
  'concert',
  'exhibition',
  'flight',
  'transit',
];

export function App() {
  const [tickets, setTickets] = useState<TicketItem[]>(() => loadTickets());
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPreferences());
  const [viewMode, setViewMode] = useState<ViewMode>('flatlay');
  const [activeCategory, setActiveCategory] = useState<TicketCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketItem | null>(null);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const dict = I18N[prefs.locale];

  // Sync localStorage & document theme attribute
  useEffect(() => {
    saveTickets(tickets);
  }, [tickets]);

  useEffect(() => {
    savePreferences(prefs);
    document.documentElement.setAttribute('data-desk', prefs.deskTheme);
    document.documentElement.lang = prefs.locale === 'zh' ? 'zh-CN' : 'en';
  }, [prefs]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const stats = useMemo(() => computeTicketStats(tickets), [tickets]);

  const visibleTickets = useMemo(
    () => filterAndSortTickets(tickets, activeCategory, searchQuery, sortOrder),
    [tickets, activeCategory, searchQuery, sortOrder]
  );

  const inspectedTicket = useMemo(
    () => tickets.find((t) => t.id === inspectedId) ?? null,
    [tickets, inspectedId]
  );

  const handleToggleTear = (id: string) => {
    let becameTorn = false;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        becameTorn = !t.torn;
        return { ...t, torn: !t.torn };
      })
    );
    if (becameTorn) {
      playTearAndStampSound(prefs.soundEnabled);
      showToast(dict.toasts.torn);
    } else {
      playPaperClickSound(prefs.soundEnabled);
      showToast(dict.toasts.restoredStub);
    }
  };

  const handleUpdateNote = (
    id: string,
    patch: { note: string; companion: string; rating: number }
  ) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    playPaperClickSound(prefs.soundEnabled);
    showToast(dict.toasts.noteSaved);
  };

  const handleSaveTicket = (ticket: TicketItem, isEdit: boolean) => {
    if (isEdit) {
      setTickets((prev) => prev.map((t) => (t.id === ticket.id ? ticket : t)));
      showToast(dict.toasts.updated);
    } else {
      setTickets((prev) => [ticket, ...prev]);
      showToast(dict.toasts.created);
    }
    playPaperClickSound(prefs.soundEnabled);
  };

  const handleDuplicate = (ticket: TicketItem) => {
    const copy: TicketItem = {
      ...ticket,
      id: `stub-${Date.now()}`,
      serial: createSerial(ticket.category),
      torn: false,
      tiltDeg: Number(((Math.random() - 0.5) * 3.2).toFixed(1)),
      createdAt: Date.now(),
    };
    setTickets((prev) => [copy, ...prev]);
    setInspectedId(copy.id);
    playPaperClickSound(prefs.soundEnabled);
    showToast(dict.toasts.duplicated);
  };

  const handleDelete = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    showToast(dict.toasts.deleted);
  };

  const handleExportJson = () => {
    const json = serializeBackupJson(tickets);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stubfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(dict.toasts.exportedJson);
  };

  const handleImportJson = (text: string) => {
    try {
      const imported = parseBackupJson(text);
      setTickets(imported);
      showToast(dict.toasts.importedJson(imported.length));
    } catch {
      showToast(dict.toasts.importFailed);
    }
  };

  const handleRestoreDemo = () => {
    setTickets(DEMO_TICKETS);
    setActiveCategory('all');
    setSearchQuery('');
    showToast(dict.toasts.demoRestored);
  };

  const handleClearAll = () => {
    setTickets([]);
    setInspectedId(null);
    showToast(dict.toasts.cleared);
  };

  return (
    <div className="min-h-screen flex flex-col desk-surface-bg">
      {/* TOP STICKY EDITORIAL NAVIGATION */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'var(--desk-glass)',
          borderColor: 'var(--desk-border)',
        }}
      >
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
          <div className="flex h-14 sm:h-16 items-center justify-between gap-2">
            {/* Brand Emblem */}
            <button
              type="button"
              onClick={() => setViewMode('flatlay')}
              className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg shadow-xs transition group-hover:scale-105"
                style={{
                  backgroundColor: 'var(--desk-ink)',
                  color: 'var(--desk-bg)',
                }}
              >
                <Ticket className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-serif-editorial text-base font-bold tracking-tight">
                    {dict.brandCn}
                  </span>
                  <span
                    className="font-mono-ticket text-[11px] font-medium tracking-wider opacity-70"
                    style={{ color: 'var(--desk-ink-muted)' }}
                  >
                    {dict.brandEn}
                  </span>
                </div>
              </div>
            </button>

            {/* Desktop Segmented View Switcher */}
            <nav
              aria-label="Workspace View"
              className="hidden md:flex items-center rounded-xl border p-1 gap-0.5"
              style={{
                backgroundColor: 'var(--desk-surface)',
                borderColor: 'var(--desk-border)',
              }}
            >
              {(
                [
                  { id: 'flatlay', label: dict.views.flatlay, Icon: Layers },
                  { id: 'grid', label: dict.views.grid, Icon: LayoutGrid },
                  { id: 'poster', label: dict.views.poster, Icon: ImageIcon },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setViewMode(id);
                      playPaperClickSound(prefs.soundEnabled);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--desk-ink)' : 'transparent',
                      color: active ? 'var(--desk-bg)' : 'var(--desk-ink-muted)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Desk Theme Swatches */}
              <div
                className="hidden sm:flex items-center gap-1.5 rounded-full border px-2 py-1"
                style={{
                  backgroundColor: 'var(--desk-surface)',
                  borderColor: 'var(--desk-border)',
                }}
              >
                {DESK_THEME_ORDER.map((themeId) => {
                  const t = DESK_THEMES[themeId];
                  const active = prefs.deskTheme === themeId;
                  return (
                    <button
                      key={themeId}
                      type="button"
                      title={prefs.locale === 'zh' ? t.labelZh : t.labelEn}
                      aria-label={prefs.locale === 'zh' ? t.labelZh : t.labelEn}
                      onClick={() => setPrefs((p) => ({ ...p, deskTheme: themeId }))}
                      className="h-4 w-4 rounded-full border transition hover:scale-110 cursor-pointer"
                      style={{
                        backgroundColor: t.swatch,
                        borderColor: active ? 'var(--desk-accent)' : 'rgba(128,128,128,0.35)',
                        boxShadow: active ? '0 0 0 2px var(--desk-accent)' : undefined,
                      }}
                    />
                  );
                })}
              </div>

              {/* Sound toggle */}
              <button
                type="button"
                onClick={() =>
                  setPrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
                }
                aria-label={prefs.soundEnabled ? 'Mute tactile sound' : 'Enable tactile sound'}
                title={prefs.soundEnabled ? '音效已开启' : '音效已静音'}
                className="rounded-lg border p-2 transition hover:opacity-80 cursor-pointer"
                style={{
                  backgroundColor: 'var(--desk-surface)',
                  borderColor: 'var(--desk-border)',
                  color: prefs.soundEnabled ? 'var(--desk-ink)' : 'var(--desk-ink-muted)',
                }}
              >
                {prefs.soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
              </button>

              {/* Language toggle */}
              <button
                type="button"
                onClick={() =>
                  setPrefs((p) => ({ ...p, locale: p.locale === 'zh' ? 'en' : 'zh' }))
                }
                aria-label="Toggle Language"
                className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-mono-ticket font-semibold transition hover:opacity-80 cursor-pointer"
                style={{
                  backgroundColor: 'var(--desk-surface)',
                  borderColor: 'var(--desk-border)',
                  color: 'var(--desk-ink)',
                }}
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{prefs.locale === 'zh' ? 'EN' : '中'}</span>
              </button>

              {/* Data Backup modal button */}
              <button
                type="button"
                onClick={() => setDataModalOpen(true)}
                aria-label={dict.actions.dataBackup}
                title={dict.actions.dataBackup}
                className="rounded-lg border p-2 transition hover:opacity-80 cursor-pointer"
                style={{
                  backgroundColor: 'var(--desk-surface)',
                  borderColor: 'var(--desk-border)',
                  color: 'var(--desk-ink)',
                }}
              >
                <HardDriveDownload className="h-3.5 w-3.5" />
              </button>

              {/* Primary CTA: Press New Ticket */}
              <button
                type="button"
                onClick={() => {
                  setEditingTicket(null);
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-2 text-xs font-semibold shadow-xs transition hover:opacity-90 cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--desk-accent)',
                  color: 'var(--desk-accent-ink)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{dict.actions.newTicket}</span>
              </button>
            </div>
          </div>

          {/* Mobile Segmented Bar + Theme Swatches */}
          <div className="flex md:hidden items-center justify-between gap-2 pb-2.5">
            <nav
              aria-label="Mobile View Switcher"
              className="flex flex-1 items-center rounded-xl border p-0.5 gap-0.5"
              style={{
                backgroundColor: 'var(--desk-surface)',
                borderColor: 'var(--desk-border)',
              }}
            >
              {(
                [
                  { id: 'flatlay', label: dict.views.flatlay, Icon: Layers },
                  { id: 'grid', label: dict.views.grid, Icon: LayoutGrid },
                  { id: 'poster', label: dict.views.poster, Icon: ImageIcon },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--desk-ink)' : 'transparent',
                      color: active ? 'var(--desk-bg)' : 'var(--desk-ink-muted)',
                    }}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex sm:hidden items-center gap-1 shrink-0">
              {DESK_THEME_ORDER.map((themeId) => {
                const t = DESK_THEMES[themeId];
                const active = prefs.deskTheme === themeId;
                return (
                  <button
                    key={themeId}
                    type="button"
                    aria-label={prefs.locale === 'zh' ? t.labelZh : t.labelEn}
                    onClick={() => setPrefs((p) => ({ ...p, deskTheme: themeId }))}
                    className="h-4 w-4 rounded-full border cursor-pointer"
                    style={{
                      backgroundColor: t.swatch,
                      borderColor: active ? 'var(--desk-accent)' : 'rgba(128,128,128,0.4)',
                      boxShadow: active ? '0 0 0 1.5px var(--desk-accent)' : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 sm:px-6 py-6 sm:py-8">
        {viewMode === 'poster' ? (
          <PosterStudio
            tickets={tickets}
            dict={dict}
            locale={prefs.locale}
            onExported={() => showToast(dict.toasts.exportedPoster)}
          />
        ) : (
          <>
            {/* Editorial Header & Compact Metrics */}
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--desk-border)' }}>
              <div>
                <p
                  className="font-mono-ticket text-[10.5px] font-semibold tracking-[0.18em] uppercase mb-1.5"
                  style={{ color: 'var(--desk-accent)' }}
                >
                  2026 PERSONAL ARCHIVE · ZERO LOGIN · LOCAL FIRST
                </p>
                <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold tracking-tight">
                  {prefs.locale === 'zh' ? '2026 人生入场券' : '2026 Curated Stub Archive'}
                </h1>
                <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--desk-ink-muted)' }}>
                  {dict.tagline}
                </p>
              </div>

              {/* Clean Swiss Stats Ribbon */}
              <div className="grid grid-cols-4 gap-3 sm:gap-5 shrink-0">
                {[
                  { label: dict.stats.total, value: String(stats.total).padStart(2, '0') },
                  { label: dict.stats.admitted, value: String(stats.admitted).padStart(2, '0') },
                  { label: dict.stats.cities, value: String(stats.citiesCount).padStart(2, '0') },
                  { label: dict.stats.avgRating, value: `★ ${stats.avgRating}` },
                ].map((metric) => (
                  <div key={metric.label} className="text-left md:text-right">
                    <div className="font-mono-ticket text-lg sm:text-xl font-bold leading-none">
                      {metric.value}
                    </div>
                    <div
                      className="mt-1 text-[10.5px] truncate"
                      style={{ color: 'var(--desk-ink-muted)' }}
                    >
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Filter Pills + Search + Sort + Poster Shortcut */}
            <section className="py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {FILTER_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat;
                  const count = cat === 'all' ? stats.total : stats.byCategory[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition cursor-pointer"
                      style={{
                        borderColor: active ? 'var(--desk-ink)' : 'var(--desk-border)',
                        backgroundColor: active ? 'var(--desk-ink)' : 'var(--desk-surface)',
                        color: active ? 'var(--desk-bg)' : 'var(--desk-ink)',
                      }}
                    >
                      <span>{dict.categories[cat]}</span>
                      <span
                        className="font-mono-ticket text-[10px] opacity-70"
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search + Sort */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                    style={{ color: 'var(--desk-ink-muted)' }}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={dict.searchPlaceholder}
                    aria-label={dict.searchPlaceholder}
                    className="w-full rounded-xl border pl-8 pr-3 py-1.5 text-xs focus:outline-none"
                    style={{
                      backgroundColor: 'var(--desk-surface)',
                      borderColor: 'var(--desk-border-strong)',
                      color: 'var(--desk-ink)',
                    }}
                  />
                </div>

                <select
                  aria-label="Sort tickets"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  className="rounded-xl border px-2.5 py-1.5 text-xs font-medium focus:outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--desk-surface)',
                    borderColor: 'var(--desk-border-strong)',
                    color: 'var(--desk-ink)',
                  }}
                >
                  <option value="newest">{dict.sortNewest}</option>
                  <option value="oldest">{dict.sortOldest}</option>
                  <option value="rating">{dict.sortRating}</option>
                </select>
              </div>
            </section>

            {/* Subtle Hint Bar + Quick Jump to Poster Studio */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span style={{ color: 'var(--desk-ink-muted)' }}>{dict.flatlayHint}</span>
              <button
                type="button"
                onClick={() => setViewMode('poster')}
                className="inline-flex items-center gap-1 font-medium underline underline-offset-4 transition hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--desk-accent)' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{dict.actions.exportPoster}</span>
              </button>
            </div>

            {/* TICKET COLLECTION CANVAS */}
            {visibleTickets.length === 0 ? (
              <div
                className="my-12 rounded-2xl border border-dashed px-6 py-16 text-center"
                style={{
                  borderColor: 'var(--desk-border-strong)',
                  backgroundColor: 'var(--desk-surface)',
                }}
              >
                <Ticket
                  className="mx-auto h-8 w-8 mb-3 opacity-50"
                  style={{ color: 'var(--desk-accent)' }}
                />
                <h2 className="font-serif-editorial text-lg font-bold">{dict.emptyTitle}</h2>
                <p
                  className="mt-1.5 text-xs sm:text-sm max-w-md mx-auto"
                  style={{ color: 'var(--desk-ink-muted)' }}
                >
                  {dict.emptyDesc}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTicket(null);
                      setEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--desk-accent)',
                      color: 'var(--desk-accent-ink)',
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {dict.actions.newTicket}
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreDemo}
                    className="rounded-xl border px-4 py-2 text-xs font-medium cursor-pointer"
                    style={{
                      borderColor: 'var(--desk-border-strong)',
                      color: 'var(--desk-ink)',
                    }}
                  >
                    {dict.emptyAction}
                  </button>
                </div>
              </div>
            ) : (
              <section
                aria-label="Ticket Stub Collection"
                className={
                  viewMode === 'flatlay'
                    ? 'grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-9 py-2 px-1'
                    : 'grid grid-cols-1 lg:grid-cols-2 gap-5 py-1'
                }
              >
                {visibleTickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    flatlayTilt={viewMode === 'flatlay'}
                    onClick={() => {
                      setInspectedId(ticket.id);
                      playPaperClickSound(prefs.soundEnabled);
                    }}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      {/* MINIMALIST EDITORIAL FOOTER */}
      <footer
        className="mt-auto border-t py-5 text-center text-[11px]"
        style={{
          borderColor: 'var(--desk-border)',
          color: 'var(--desk-ink-muted)',
        }}
      >
        <div className="mx-auto max-w-6xl px-4">{dict.footerNotice}</div>
      </footer>

      {/* TICKET INSPECTOR MODAL */}
      <TicketInspectorModal
        ticket={inspectedTicket}
        dict={dict}
        deskTheme={prefs.deskTheme}
        onClose={() => setInspectedId(null)}
        onToggleTear={handleToggleTear}
        onUpdateNote={handleUpdateNote}
        onEdit={(ticket) => {
          setInspectedId(null);
          setEditingTicket(ticket);
          setEditorOpen(true);
        }}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onExportedPng={() => showToast(dict.toasts.exportedPng)}
      />

      {/* TICKET PRESS EDITOR DRAWER */}
      <TicketEditorDrawer
        open={editorOpen}
        editingTicket={editingTicket}
        dict={dict}
        locale={prefs.locale}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveTicket}
        onPhotoError={() => showToast(dict.toasts.photoFailed)}
      />

      {/* LOCAL DATA BACKUP MODAL */}
      <DataManagerModal
        open={dataModalOpen}
        dict={dict}
        ticketCount={tickets.length}
        onClose={() => setDataModalOpen(false)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onRestoreDemo={handleRestoreDemo}
        onClearAll={handleClearAll}
      />

      {/* SUBTLE FLOATING TOAST */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium shadow-xl animate-toast-in whitespace-nowrap"
          style={{
            backgroundColor: 'var(--desk-ink)',
            color: 'var(--desk-bg)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
