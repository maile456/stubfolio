import React, { useState, useEffect } from 'react';
import {
  X,
  Scissors,
  RotateCcw,
  Repeat2,
  Download,
  Sticker,
  Pencil,
  Copy,
  Trash2,
  Star,
  Check,
  MapPin,
  Users,
} from 'lucide-react';
import { TicketCard } from './TicketCard';
import { PAPER_PALETTES } from '../lib/themes';
import type { Dictionary } from '../lib/i18n';
import type { DeskTheme, TicketItem } from '../types/ticket';
import { renderSingleTicketToCanvas, triggerCanvasDownload } from '../lib/canvasExport';

interface TicketInspectorModalProps {
  ticket: TicketItem | null;
  dict: Dictionary;
  deskTheme: DeskTheme;
  onClose: () => void;
  onToggleTear: (id: string) => void;
  onUpdateNote: (id: string, patch: { note: string; companion: string; rating: number }) => void;
  onEdit: (ticket: TicketItem) => void;
  onDuplicate: (ticket: TicketItem) => void;
  onDelete: (id: string) => void;
  onExportedPng: () => void;
}

export const TicketInspectorModal: React.FC<TicketInspectorModalProps> = ({
  ticket,
  dict,
  deskTheme,
  onClose,
  onToggleTear,
  onUpdateNote,
  onEdit,
  onDuplicate,
  onDelete,
  onExportedPng,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [noteDraft, setNoteDraft] = useState('');
  const [companionDraft, setCompanionDraft] = useState('');
  const [ratingDraft, setRatingDraft] = useState(5);
  const [exporting, setExporting] = useState<'framed' | 'sticker' | null>(null);

  useEffect(() => {
    if (ticket) {
      setNoteDraft(ticket.note);
      setCompanionDraft(ticket.companion);
      setRatingDraft(ticket.rating);
      setFlipped(false);
      setTilt({ rx: 0, ry: 0 });
    }
  }, [ticket?.id]);

  useEffect(() => {
    if (!ticket) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [ticket, onClose]);

  if (!ticket) return null;

  const palette = PAPER_PALETTES[ticket.paperTone] ?? PAPER_PALETTES.ivory;

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (flipped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-py * 8).toFixed(2)), ry: Number((px * 9).toFixed(2)) });
  };

  const handleExport = async (transparent: boolean) => {
    setExporting(transparent ? 'sticker' : 'framed');
    try {
      const backdropMap: Record<DeskTheme, 'cotton' | 'velvet' | 'matcha' | 'kraft'> = {
        gallery: 'cotton',
        midnight: 'velvet',
        matcha: 'matcha',
        silver: 'cotton',
      };
      const canvas = await renderSingleTicketToCanvas(ticket, {
        transparent,
        backdropId: backdropMap[deskTheme],
      });
      const safeSlug = ticket.serial.replace(/[^a-zA-Z0-9-_]/g, '');
      triggerCanvasDownload(
        canvas,
        `stubfolio-${safeSlug || 'ticket'}${transparent ? '-sticker' : ''}.png`
      );
      onExportedPng();
    } finally {
      setExporting(null);
    }
  };

  const handleSaveBackNote = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateNote(ticket.id, {
      note: noteDraft.trim(),
      companion: companionDraft.trim(),
      rating: ratingDraft,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ticket.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl border p-4 sm:p-6 shadow-2xl my-auto"
        style={{
          backgroundColor: 'var(--desk-surface)',
          borderColor: 'var(--desk-border-strong)',
          color: 'var(--desk-ink)',
        }}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border"
              style={{
                borderColor: 'var(--desk-border-strong)',
                color: ticket.torn ? 'var(--desk-accent)' : 'var(--desk-ink-muted)',
                backgroundColor: ticket.torn ? 'var(--desk-accent-soft)' : 'transparent',
              }}
            >
              {ticket.torn ? dict.inspector.tornBadge : dict.inspector.untornBadge}
            </span>
            {ticket.city && (
              <span
                className="hidden sm:inline-flex items-center gap-1 text-xs"
                style={{ color: 'var(--desk-ink-muted)' }}
              >
                <MapPin className="h-3.5 w-3.5" />
                {ticket.city}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.actions.close}
            className="rounded-full p-1.5 transition hover:opacity-75 cursor-pointer"
            style={{
              backgroundColor: 'var(--desk-border)',
              color: 'var(--desk-ink)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3D Interactive Ticket Flip Stage */}
        <div
          className="flip-scene py-2 sm:py-4"
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          <div
            className="transition-transform duration-200 ease-out"
            style={
              !flipped
                ? {
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  }
                : undefined
            }
          >
            <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
              {/* FRONT FACE */}
              <div className="flip-face">
                <TicketCard ticket={ticket} interactive={false} />
              </div>

              {/* BACK FACE — Tactile Paper Memory Note */}
              <div className="flip-face-back">
                <form
                  onSubmit={handleSaveBackNote}
                  className="h-full w-full rounded-[13px] border p-4 sm:p-5 flex flex-col justify-between overflow-y-auto"
                  style={{
                    backgroundColor: palette.bg,
                    color: palette.ink,
                    borderColor: palette.border,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 border-b pb-2" style={{ borderColor: palette.border }}>
                    <span
                      className="font-mono-ticket text-[10px] font-semibold tracking-[0.14em] uppercase"
                      style={{ color: palette.accent }}
                    >
                      {dict.inspector.backTitle}
                    </span>
                    <span className="font-mono-ticket text-[10px]" style={{ color: palette.inkMuted }}>
                      {ticket.serial}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-2.5">
                    <div>
                      <label className="block text-[10px] font-medium mb-1 opacity-75">
                        <Users className="inline h-3 w-3 mr-1" />
                        {dict.inspector.companionLabel}
                      </label>
                      <input
                        type="text"
                        value={companionDraft}
                        onChange={(e) => setCompanionDraft(e.target.value)}
                        className="w-full rounded-md border px-2.5 py-1 text-xs focus:outline-none"
                        style={{
                          backgroundColor: palette.bgSecondary,
                          borderColor: palette.border,
                          color: palette.ink,
                        }}
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] font-medium mb-1 opacity-75">
                        {dict.inspector.ratingLabel}
                      </span>
                      <div className="flex items-center gap-1 py-1">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() => setRatingDraft(starVal)}
                            aria-label={`Rate ${starVal}`}
                            className="cursor-pointer transition hover:scale-110"
                          >
                            <Star
                              className="h-4 w-4"
                              style={{
                                color: palette.accent,
                                fill: starVal <= ratingDraft ? palette.accent : 'transparent',
                              }}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col">
                    <label className="block text-[10px] font-medium mb-1 opacity-75">
                      {dict.inspector.noteLabel}
                    </label>
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder={dict.inspector.notePlaceholder}
                      className="w-full flex-1 resize-none rounded-md border px-2.5 py-1.5 text-xs leading-relaxed focus:outline-none font-serif-editorial"
                      style={{
                        backgroundColor: palette.bgSecondary,
                        borderColor: palette.border,
                        color: palette.ink,
                      }}
                    />
                  </div>

                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition hover:opacity-90 cursor-pointer"
                      style={{
                        backgroundColor: palette.accent,
                        color: palette.isDark ? '#1A1714' : '#FCFBF8',
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {dict.inspector.saveNote}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] mt-1 mb-4" style={{ color: 'var(--desk-ink-muted)' }}>
          {dict.inspector.hint3d}
        </p>

        {/* Preview of backside note when looking at front */}
        {!flipped && ticket.note && (
          <div
            className="mb-4 rounded-xl border px-4 py-3 text-xs sm:text-[13px] leading-relaxed font-serif-editorial"
            style={{
              backgroundColor: 'var(--desk-bg)',
              borderColor: 'var(--desk-border)',
              color: 'var(--desk-ink)',
            }}
          >
            <span className="opacity-50 mr-1">“</span>
            {ticket.note}
            <span className="opacity-50 ml-1">”</span>
            {ticket.companion && (
              <span
                className="ml-2 inline-block font-sans text-[11px]"
                style={{ color: 'var(--desk-ink-muted)' }}
              >
                — {ticket.companion}
              </span>
            )}
          </div>
        )}

        {/* Primary Tactile Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onToggleTear(ticket.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition cursor-pointer hover:opacity-90"
            style={{
              backgroundColor: 'var(--desk-accent)',
              color: 'var(--desk-accent-ink)',
            }}
          >
            {ticket.torn ? <RotateCcw className="h-3.5 w-3.5" /> : <Scissors className="h-3.5 w-3.5" />}
            <span>{ticket.torn ? dict.actions.restoreStub : dict.actions.tearStub}</span>
          </button>

          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition cursor-pointer hover:opacity-80"
            style={{
              borderColor: 'var(--desk-border-strong)',
              backgroundColor: 'var(--desk-bg)',
              color: 'var(--desk-ink)',
            }}
          >
            <Repeat2 className="h-3.5 w-3.5" />
            <span>{flipped ? dict.actions.flipToFront : dict.actions.flipToBack}</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport(false)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition cursor-pointer hover:opacity-80 disabled:opacity-50"
            style={{
              borderColor: 'var(--desk-border-strong)',
              backgroundColor: 'var(--desk-bg)',
              color: 'var(--desk-ink)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{dict.actions.exportSingleFramed}</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition cursor-pointer hover:opacity-80 disabled:opacity-50"
            style={{
              borderColor: 'var(--desk-border-strong)',
              backgroundColor: 'var(--desk-bg)',
              color: 'var(--desk-ink)',
            }}
          >
            <Sticker className="h-3.5 w-3.5" />
            <span>{dict.actions.exportSingleTransparent}</span>
          </button>
        </div>

        {/* Secondary Utility Row */}
        <div
          className="mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--desk-border)' }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(ticket)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--desk-ink)' }}
            >
              <Pencil className="h-3.5 w-3.5" />
              {dict.actions.edit}
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(ticket)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--desk-ink-muted)' }}
            >
              <Copy className="h-3.5 w-3.5" />
              {dict.actions.duplicate}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onDelete(ticket.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 transition hover:bg-red-500/10 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {dict.actions.delete}
          </button>
        </div>
      </div>
    </div>
  );
};
