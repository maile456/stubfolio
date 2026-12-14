import React, { useEffect, useRef, useState } from 'react';
import { X, Upload, Trash2, Sparkles, Star } from 'lucide-react';
import { TicketCard } from './TicketCard';
import { createArchetypePreset, createSerial } from '../lib/demoData';
import { compressImageFile } from '../lib/imageUtils';
import { PAPER_PALETTES, PAPER_TONE_ORDER } from '../lib/themes';
import type { Dictionary } from '../lib/i18n';
import type { Locale, PaperTone, TicketCategory, TicketItem } from '../types/ticket';

interface TicketEditorDrawerProps {
  open: boolean;
  editingTicket: TicketItem | null;
  dict: Dictionary;
  locale: Locale;
  onClose: () => void;
  onSave: (ticket: TicketItem, isEdit: boolean) => void;
  onPhotoError: () => void;
}

const CATEGORIES: TicketCategory[] = ['cinema', 'concert', 'exhibition', 'flight', 'transit'];

export const TicketEditorDrawer: React.FC<TicketEditorDrawerProps> = ({
  open,
  editingTicket,
  dict,
  locale,
  onClose,
  onSave,
  onPhotoError,
}) => {
  const [draft, setDraft] = useState<TicketItem>(() => ({
    id: `stub-${Date.now()}`,
    createdAt: Date.now(),
    ...createArchetypePreset('cinema'),
  }));
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    if (editingTicket) {
      setDraft({ ...editingTicket });
    } else {
      setDraft({
        id: `stub-${Date.now()}`,
        createdAt: Date.now(),
        ...createArchetypePreset('cinema'),
      });
    }
  }, [open, editingTicket]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isRoute = draft.category === 'flight' || draft.category === 'transit';

  const applyPreset = (cat: TicketCategory) => {
    const preset = createArchetypePreset(cat);
    setDraft((prev) => ({
      ...prev,
      ...preset,
      coverImage: prev.coverImage,
    }));
  };

  const handleCategoryChange = (cat: TicketCategory) => {
    setDraft((prev) => ({
      ...prev,
      category: cat,
      serial: editingTicket ? prev.serial : createSerial(cat),
      originCode:
        cat === 'flight'
          ? prev.originCode || 'PVG'
          : cat === 'transit'
            ? prev.originCode || '上海虹桥'
            : prev.originCode,
      destinationCode:
        cat === 'flight'
          ? prev.destinationCode || 'HND'
          : cat === 'transit'
            ? prev.destinationCode || '杭州东'
            : prev.destinationCode,
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setDraft((prev) => ({ ...prev, coverImage: dataUrl }));
    } catch {
      onPhotoError();
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setErrorMsg(dict.editor.titleRequired);
      return;
    }
    onSave(
      {
        ...draft,
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim(),
        venue: draft.venue.trim(),
        city: draft.city.trim(),
        seat: draft.seat.trim(),
        badge: draft.badge.trim(),
        price: draft.price.trim(),
        serial: draft.serial.trim() || createSerial(draft.category),
        stampText: draft.stampText.trim() || dict.stamps[0],
        companion: draft.companion.trim(),
        note: draft.note.trim(),
      },
      Boolean(editingTicket)
    );
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--desk-bg)',
    borderColor: 'var(--desk-border-strong)',
    color: 'var(--desk-ink)',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingTicket ? dict.editor.editTitle : dict.editor.createTitle}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex h-full w-full max-w-2xl flex-col border-l shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--desk-surface)',
          borderColor: 'var(--desk-border-strong)',
          color: 'var(--desk-ink)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-4 sm:px-6 py-4"
          style={{ borderColor: 'var(--desk-border)' }}
        >
          <h2 className="font-serif-editorial text-lg font-bold tracking-tight">
            {editingTicket ? dict.editor.editTitle : dict.editor.createTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.actions.close}
            className="rounded-full p-1.5 transition hover:opacity-75 cursor-pointer"
            style={{ backgroundColor: 'var(--desk-border)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Ticket Preview Strip */}
        <div
          className="border-b px-4 sm:px-6 py-4 desk-surface-bg"
          style={{ borderColor: 'var(--desk-border)' }}
        >
          <div className="mx-auto max-w-xl">
            <TicketCard ticket={draft} interactive={false} compact />
          </div>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {/* Quick Archetype Presets (New ticket mode) */}
          {!editingTicket && (
            <div>
              <div
                className="mb-2 flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'var(--desk-ink-muted)' }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--desk-accent)' }} />
                {dict.editor.presetsTitle}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => applyPreset(cat)}
                    className="rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer hover:opacity-80"
                    style={{
                      borderColor:
                        draft.category === cat ? 'var(--desk-accent)' : 'var(--desk-border-strong)',
                      backgroundColor:
                        draft.category === cat ? 'var(--desk-accent-soft)' : 'var(--desk-bg)',
                      color: draft.category === cat ? 'var(--desk-accent)' : 'var(--desk-ink)',
                    }}
                  >
                    {dict.categories[cat]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category + Paper Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {dict.editor.categoryLabel}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className="rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
                    style={{
                      borderColor:
                        draft.category === cat ? 'var(--desk-accent)' : 'var(--desk-border)',
                      backgroundColor:
                        draft.category === cat ? 'var(--desk-accent)' : 'var(--desk-bg)',
                      color:
                        draft.category === cat ? 'var(--desk-accent-ink)' : 'var(--desk-ink)',
                    }}
                  >
                    {dict.categories[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {dict.editor.paperToneLabel}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PAPER_TONE_ORDER.map((tone: PaperTone) => {
                  const p = PAPER_PALETTES[tone];
                  const active = draft.paperTone === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      title={locale === 'zh' ? p.labelZh : p.labelEn}
                      aria-label={locale === 'zh' ? p.labelZh : p.labelEn}
                      onClick={() => setDraft((prev) => ({ ...prev, paperTone: tone }))}
                      className="h-7 w-7 rounded-full border-2 transition cursor-pointer hover:scale-110"
                      style={{
                        backgroundColor: p.bg,
                        borderColor: active ? 'var(--desk-accent)' : p.border,
                        boxShadow: active ? '0 0 0 2px var(--desk-surface), 0 0 0 4px var(--desk-accent)' : undefined,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Core Title & Subtitle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="ticket-title" className="block text-xs font-semibold mb-1">
                {dict.editor.titleLabel} *
              </label>
              <input
                id="ticket-title"
                type="text"
                value={draft.title}
                onChange={(e) => {
                  setErrorMsg('');
                  setDraft((prev) => ({ ...prev, title: e.target.value }));
                }}
                className="w-full rounded-xl border px-3 py-2 text-sm focus:outline-none"
                style={inputStyle}
              />
              {errorMsg && <p className="mt-1 text-xs text-red-500">{errorMsg}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ticket-subtitle" className="block text-xs font-semibold mb-1">
                {dict.editor.subtitleLabel}
              </label>
              <input
                id="ticket-subtitle"
                type="text"
                value={draft.subtitle}
                onChange={(e) => setDraft((prev) => ({ ...prev, subtitle: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs font-mono-ticket focus:outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Route-specific fields for Flight / Transit */}
          {isRoute && (
            <div
              className="rounded-xl border p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-3"
              style={{ borderColor: 'var(--desk-border-strong)', backgroundColor: 'var(--desk-bg)' }}
            >
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {dict.editor.originCodeLabel}
                </label>
                <input
                  type="text"
                  value={draft.originCode ?? ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, originCode: e.target.value }))}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-mono-ticket focus:outline-none"
                  style={{ ...inputStyle, backgroundColor: 'var(--desk-surface)' }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {dict.editor.destCodeLabel}
                </label>
                <input
                  type="text"
                  value={draft.destinationCode ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, destinationCode: e.target.value }))
                  }
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-mono-ticket focus:outline-none"
                  style={{ ...inputStyle, backgroundColor: 'var(--desk-surface)' }}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-semibold mb-1">
                  {dict.editor.carrierLabel}
                </label>
                <input
                  type="text"
                  value={draft.carrierCode ?? ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, carrierCode: e.target.value }))}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-mono-ticket focus:outline-none"
                  style={{ ...inputStyle, backgroundColor: 'var(--desk-surface)' }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {dict.editor.originNameLabel}
                </label>
                <input
                  type="text"
                  value={draft.originName ?? ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, originName: e.target.value }))}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                  style={{ ...inputStyle, backgroundColor: 'var(--desk-surface)' }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {dict.editor.destNameLabel}
                </label>
                <input
                  type="text"
                  value={draft.destinationName ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, destinationName: e.target.value }))
                  }
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                  style={{ ...inputStyle, backgroundColor: 'var(--desk-surface)' }}
                />
              </div>
            </div>
          )}

          {/* Venue, City, Date, Time, Seat, Badge, Price, Serial */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold mb-1">{dict.editor.venueLabel}</label>
              <input
                type="text"
                value={draft.venue}
                onChange={(e) => setDraft((prev) => ({ ...prev, venue: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.cityLabel}</label>
              <input
                type="text"
                value={draft.city}
                onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.dateLabel}</label>
              <input
                type="date"
                value={draft.date}
                onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs font-mono-ticket focus:outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.timeLabel}</label>
              <input
                type="text"
                value={draft.time}
                onChange={(e) => setDraft((prev) => ({ ...prev, time: e.target.value }))}
                placeholder="19:30"
                className="w-full rounded-xl border px-3 py-2 text-xs font-mono-ticket focus:outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.seatLabel}</label>
              <input
                type="text"
                value={draft.seat}
                onChange={(e) => setDraft((prev) => ({ ...prev, seat: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.badgeLabel}</label>
              <input
                type="text"
                value={draft.badge}
                onChange={(e) => setDraft((prev) => ({ ...prev, badge: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs font-mono-ticket focus:outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.priceLabel}</label>
              <input
                type="text"
                value={draft.price}
                onChange={(e) => setDraft((prev) => ({ ...prev, price: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs font-mono-ticket focus:outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{dict.editor.serialLabel}</label>
              <input
                type="text"
                value={draft.serial}
                onChange={(e) => setDraft((prev) => ({ ...prev, serial: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs font-mono-ticket focus:outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-semibold mb-1">{dict.editor.photoLabel}</label>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition hover:opacity-80 cursor-pointer"
                style={inputStyle}
              >
                <Upload className="h-3.5 w-3.5" />
                {dict.actions.uploadPhoto}
              </button>
              {draft.coverImage && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, coverImage: undefined }))}
                  className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs text-red-600 dark:text-red-400 cursor-pointer"
                  style={{ borderColor: 'var(--desk-border-strong)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {dict.actions.removePhoto}
                </button>
              )}
              <span className="text-[11px]" style={{ color: 'var(--desk-ink-muted)' }}>
                {dict.editor.photoHint}
              </span>
            </div>
          </div>

          {/* Stamp & Torn State */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold">{dict.editor.stampLabel}</label>
            <div className="flex flex-wrap gap-1.5">
              {dict.stamps.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, stampText: st }))}
                  className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer"
                  style={{
                    borderColor:
                      draft.stampText === st ? 'var(--desk-accent)' : 'var(--desk-border)',
                    backgroundColor:
                      draft.stampText === st ? 'var(--desk-accent-soft)' : 'transparent',
                    color: draft.stampText === st ? 'var(--desk-accent)' : 'var(--desk-ink-muted)',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <input
                type="text"
                value={draft.stampText}
                onChange={(e) => setDraft((prev) => ({ ...prev, stampText: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draft.torn}
                  onChange={(e) => setDraft((prev) => ({ ...prev, torn: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--desk-accent)]"
                />
                <span>{dict.editor.tornToggle}</span>
              </label>
            </div>
          </div>

          {/* Companion, Rating, Backside Memory Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                {dict.editor.companionLabel}
              </label>
              <input
                type="text"
                value={draft.companion}
                onChange={(e) => setDraft((prev) => ({ ...prev, companion: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
            </div>
            <div>
              <span className="block text-xs font-semibold mb-1">{dict.editor.ratingLabel}</span>
              <div className="flex items-center gap-1.5 py-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, rating: n }))}
                    aria-label={`Set rating ${n}`}
                    className="cursor-pointer transition hover:scale-110"
                  >
                    <Star
                      className="h-5 w-5"
                      style={{
                        color: 'var(--desk-accent)',
                        fill: n <= draft.rating ? 'var(--desk-accent)' : 'transparent',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">{dict.editor.noteLabel}</label>
              <textarea
                rows={3}
                value={draft.note}
                onChange={(e) => setDraft((prev) => ({ ...prev, note: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-xs leading-relaxed focus:outline-none font-serif-editorial"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Sticky Bottom Actions */}
          <div
            className="sticky bottom-0 -mx-4 sm:-mx-6 border-t px-4 sm:px-6 py-3.5 flex items-center justify-end gap-2.5"
            style={{
              backgroundColor: 'var(--desk-surface)',
              borderColor: 'var(--desk-border)',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2 text-xs font-medium transition hover:opacity-80 cursor-pointer"
              style={{ borderColor: 'var(--desk-border-strong)', color: 'var(--desk-ink)' }}
            >
              {dict.actions.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl px-5 py-2 text-xs font-semibold transition hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: 'var(--desk-accent)',
                color: 'var(--desk-accent-ink)',
              }}
            >
              {dict.actions.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
