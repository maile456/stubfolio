import React, { useEffect, useRef, useState } from 'react';
import { Download, Check, Sparkles } from 'lucide-react';
import { renderPosterWallToCanvas, triggerCanvasDownload } from '../lib/canvasExport';
import { POSTER_BACKDROPS } from '../lib/themes';
import type { Dictionary } from '../lib/i18n';
import type {
  Locale,
  PosterBackdrop,
  PosterConfig,
  PosterLayout,
  PosterRatio,
  TicketItem,
} from '../types/ticket';

interface PosterStudioProps {
  tickets: TicketItem[];
  dict: Dictionary;
  locale: Locale;
  onExported: () => void;
}

const RATIOS: PosterRatio[] = ['3:4', '9:16', '1:1'];
const LAYOUTS: PosterLayout[] = ['flatlay', 'grid', 'filmstrip'];
const BACKDROPS: PosterBackdrop[] = ['cotton', 'velvet', 'matcha', 'kraft'];

export const PosterStudio: React.FC<PosterStudioProps> = ({
  tickets,
  dict,
  locale,
  onExported,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  const [config, setConfig] = useState<PosterConfig>(() => ({
    ratio: '3:4',
    layout: 'flatlay',
    backdrop: 'cotton',
    title: locale === 'zh' ? '2026 人生入场券' : '2026 TICKET ARCHIVE',
    subtitle:
      locale === 'zh'
        ? '每一张纸质票根，都是认真生活过的证据'
        : 'Screenings, concerts, galleries & departures worth keeping',
    signature: locale === 'zh' ? '票迹 Stubfolio · 我的 2026 纸质切片' : 'Collected with Stubfolio',
    showStats: true,
    selectedIds: tickets.map((t) => t.id),
  }));

  // Sync new tickets cleanly if all previous were selected
  useEffect(() => {
    setConfig((prev) => {
      const validIds = prev.selectedIds.filter((id) => tickets.some((t) => t.id === id));
      if (validIds.length === 0 && tickets.length > 0) {
        return { ...prev, selectedIds: tickets.map((t) => t.id) };
      }
      return { ...prev, selectedIds: validIds };
    });
  }, [tickets]);

  // Live Canvas render whenever config or tickets change
  useEffect(() => {
    let active = true;
    const render = async () => {
      if (!canvasRef.current || !active) return;
      await renderPosterWallToCanvas(tickets, config, locale, canvasRef.current);
    };
    render();
    return () => {
      active = false;
    };
  }, [tickets, config, locale]);

  const toggleTicketId = (id: string) => {
    setConfig((prev) => {
      const exists = prev.selectedIds.includes(id);
      return {
        ...prev,
        selectedIds: exists
          ? prev.selectedIds.filter((item) => item !== id)
          : [...prev.selectedIds, id],
      };
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const exportCanvas = await renderPosterWallToCanvas(tickets, config, locale);
      triggerCanvasDownload(
        exportCanvas,
        `stubfolio-poster-${config.ratio.replace(':', 'x')}-${config.layout}.png`
      );
      onExported();
    } finally {
      setDownloading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--desk-bg)',
    borderColor: 'var(--desk-border-strong)',
    color: 'var(--desk-ink)',
  };

  return (
    <section aria-label={dict.poster.studioTitle} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: Live WYSIWYG Canvas Preview */}
      <div
        className="lg:col-span-7 rounded-2xl border p-4 sm:p-6 flex flex-col items-center"
        style={{
          backgroundColor: 'var(--desk-surface)',
          borderColor: 'var(--desk-border)',
        }}
      >
        <div className="w-full flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif-editorial text-lg font-bold">{dict.poster.studioTitle}</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--desk-ink-muted)' }}>
              {dict.poster.ratioHint[config.ratio]}
            </p>
          </div>
          <span
            className="hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--desk-accent-soft)',
              color: 'var(--desk-accent)',
            }}
          >
            <Sparkles className="h-3 w-3" />
            2x HD PNG
          </span>
        </div>

        <div className="w-full flex justify-center">
          <div
            className="overflow-hidden rounded-xl border shadow-xl"
            style={{
              borderColor: 'var(--desk-border-strong)',
              maxWidth: config.ratio === '9:16' ? '340px' : '460px',
              width: '100%',
            }}
          >
            <canvas
              ref={canvasRef}
              className="block w-full h-auto"
              aria-label="Annual Ticket Wall Poster Preview"
            />
          </div>
        </div>

        <p
          className="mt-4 text-center text-[11px]"
          style={{ color: 'var(--desk-ink-muted)' }}
        >
          {dict.poster.previewNote}
        </p>
      </div>

      {/* RIGHT: Art Direction Controls */}
      <div
        className="lg:col-span-5 rounded-2xl border p-4 sm:p-5 space-y-5"
        style={{
          backgroundColor: 'var(--desk-surface)',
          borderColor: 'var(--desk-border)',
        }}
      >
        {/* Aspect Ratio */}
        <div>
          <label className="block text-xs font-semibold mb-2">{dict.poster.ratioLabel}</label>
          <div className="grid grid-cols-3 gap-2">
            {RATIOS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setConfig((prev) => ({ ...prev, ratio: r }))}
                className="rounded-xl border py-2 text-xs font-mono-ticket font-semibold transition cursor-pointer"
                style={{
                  borderColor:
                    config.ratio === r ? 'var(--desk-accent)' : 'var(--desk-border-strong)',
                  backgroundColor:
                    config.ratio === r ? 'var(--desk-accent)' : 'var(--desk-bg)',
                  color: config.ratio === r ? 'var(--desk-accent-ink)' : 'var(--desk-ink)',
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Layout */}
        <div>
          <label className="block text-xs font-semibold mb-2">{dict.poster.layoutLabel}</label>
          <div className="grid grid-cols-3 gap-2">
            {LAYOUTS.map((layout) => {
              const label =
                layout === 'flatlay'
                  ? dict.poster.layoutFlatlay
                  : layout === 'grid'
                    ? dict.poster.layoutGrid
                    : dict.poster.layoutFilmstrip;
              return (
                <button
                  key={layout}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, layout }))}
                  className="rounded-xl border px-2 py-2 text-xs font-medium transition cursor-pointer"
                  style={{
                    borderColor:
                      config.layout === layout ? 'var(--desk-accent)' : 'var(--desk-border-strong)',
                    backgroundColor:
                      config.layout === layout ? 'var(--desk-accent-soft)' : 'var(--desk-bg)',
                    color:
                      config.layout === layout ? 'var(--desk-accent)' : 'var(--desk-ink)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desk Backdrop */}
        <div>
          <label className="block text-xs font-semibold mb-2">{dict.poster.backdropLabel}</label>
          <div className="grid grid-cols-2 gap-2">
            {BACKDROPS.map((bId) => {
              const b = POSTER_BACKDROPS[bId];
              const active = config.backdrop === bId;
              return (
                <button
                  key={bId}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, backdrop: bId }))}
                  className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--desk-accent)' : 'var(--desk-border-strong)',
                    backgroundColor: active ? 'var(--desk-accent-soft)' : 'var(--desk-bg)',
                    color: 'var(--desk-ink)',
                  }}
                >
                  <span
                    className="h-4 w-4 rounded-full border shrink-0"
                    style={{ backgroundColor: b.bg, borderColor: b.rule }}
                  />
                  <span className="truncate">{locale === 'zh' ? b.labelZh : b.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Copy inputs */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">{dict.poster.titleLabel}</label>
            <input
              type="text"
              value={config.title}
              onChange={(e) => setConfig((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{dict.poster.subtitleLabel}</label>
            <input
              type="text"
              value={config.subtitle}
              onChange={(e) => setConfig((prev) => ({ ...prev, subtitle: e.target.value }))}
              className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
              style={inputStyle}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {dict.poster.signatureLabel}
            </label>
            <input
              type="text"
              value={config.signature}
              onChange={(e) => setConfig((prev) => ({ ...prev, signature: e.target.value }))}
              className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
              style={inputStyle}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={config.showStats}
              onChange={(e) => setConfig((prev) => ({ ...prev, showStats: e.target.checked }))}
              className="h-4 w-4 accent-[var(--desk-accent)]"
            />
            <span>{dict.poster.showStatsLabel}</span>
          </label>
        </div>

        {/* Select Tickets to Include */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold">
              {dict.poster.selectTicketsLabel} ({config.selectedIds.length}/{tickets.length})
            </label>
            <button
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  selectedIds:
                    prev.selectedIds.length === tickets.length ? [] : tickets.map((t) => t.id),
                }))
              }
              className="text-[11px] font-medium underline underline-offset-2 cursor-pointer"
              style={{ color: 'var(--desk-accent)' }}
            >
              {dict.poster.selectAll}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
            {tickets.map((t) => {
              const selected = config.selectedIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTicketId(t.id)}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] transition cursor-pointer max-w-full"
                  style={{
                    borderColor: selected ? 'var(--desk-accent)' : 'var(--desk-border)',
                    backgroundColor: selected ? 'var(--desk-accent-soft)' : 'var(--desk-bg)',
                    color: selected ? 'var(--desk-accent)' : 'var(--desk-ink-muted)',
                  }}
                >
                  {selected && <Check className="h-3 w-3 shrink-0" />}
                  <span className="truncate max-w-[140px]">{t.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Export CTA */}
        <button
          type="button"
          disabled={downloading || config.selectedIds.length === 0}
          onClick={handleDownload}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
          style={{
            backgroundColor: 'var(--desk-accent)',
            color: 'var(--desk-accent-ink)',
          }}
        >
          <Download className="h-4 w-4" />
          <span>{downloading ? dict.poster.downloading : dict.poster.downloadBtn}</span>
        </button>
      </div>
    </section>
  );
};
