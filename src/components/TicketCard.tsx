import React, { useMemo } from 'react';
import { Film, Music2, Landmark, Plane, TrainFront, Star } from 'lucide-react';
import { generateBarcodeBars } from '../lib/barcode';
import { PAPER_PALETTES } from '../lib/themes';
import type { TicketCategory, TicketItem } from '../types/ticket';

interface TicketCardProps {
  ticket: TicketItem;
  interactive?: boolean;
  flatlayTilt?: boolean;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

const CATEGORY_META: Record<
  TicketCategory,
  { eyebrow: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  cinema: { eyebrow: 'CINEMA ARCHIVE · 电影', Icon: Film },
  concert: { eyebrow: 'LIVE STAGE · 演出', Icon: Music2 },
  exhibition: { eyebrow: 'MUSEUM PASS · 展览', Icon: Landmark },
  flight: { eyebrow: 'BOARDING PASS · 航旅', Icon: Plane },
  transit: { eyebrow: 'RAILWAY PASS · 铁道', Icon: TrainFront },
};

export const TicketCard: React.FC<TicketCardProps> = ({
  ticket,
  interactive = true,
  flatlayTilt = false,
  compact = false,
  onClick,
  className = '',
}) => {
  const palette = PAPER_PALETTES[ticket.paperTone] ?? PAPER_PALETTES.ivory;
  const meta = CATEGORY_META[ticket.category];
  const CategoryIcon = meta.Icon;

  const barcodeBars = useMemo(
    () => generateBarcodeBars(ticket.serial, 100),
    [ticket.serial]
  );

  const isRouteTicket =
    (ticket.category === 'flight' || ticket.category === 'transit') &&
    Boolean(ticket.originCode && ticket.destinationCode);

  const tiltStyle: React.CSSProperties | undefined = flatlayTilt
    ? { transform: `rotate(${ticket.tiltDeg}deg)` }
    : undefined;

  return (
    <div
      role={interactive && onClick ? 'button' : undefined}
      tabIndex={interactive && onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (interactive && onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      style={tiltStyle}
      aria-label={`${ticket.title} — ${ticket.venue}`}
      className={[
        'group relative w-full select-none text-left ticket-drop-shadow',
        interactive && onClick
          ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-accent)] rounded-xl'
          : '',
        flatlayTilt ? 'hover:!rotate-0 hover:-translate-y-1.5' : interactive ? 'hover:-translate-y-1' : '',
        className,
      ].join(' ')}
    >
      <div className="relative flex w-full items-stretch">
        {/* MAIN TICKET BODY (74%) */}
        <div
          className="ticket-main-mask relative flex-1 min-w-0 rounded-l-[13px] overflow-hidden border-y border-l transition-colors"
          style={{
            backgroundColor: palette.bg,
            color: palette.ink,
            borderColor: palette.border,
          }}
        >
          {/* Paper grain overlay */}
          <div className="pointer-events-none absolute inset-0 ticket-paper-grain opacity-85" />

          {/* Archetype structural left decoration */}
          {ticket.category === 'cinema' && (
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-4 sm:w-5 flex flex-col justify-between py-2.5 px-1"
              style={{ backgroundColor: palette.bgSecondary }}
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <span
                  key={idx}
                  className="block h-2.5 w-full rounded-[2px]"
                  style={{
                    backgroundColor: palette.isDark
                      ? 'rgba(255,255,255,0.16)'
                      : 'rgba(30,27,24,0.16)',
                  }}
                />
              ))}
            </div>
          )}

          {ticket.category === 'exhibition' && (
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-2"
              style={{ backgroundColor: palette.accent }}
            />
          )}

          {ticket.category === 'transit' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-[5px] border"
              style={{ borderColor: palette.border, opacity: 0.75 }}
            />
          )}

          {/* Main inner content */}
          <div
            className={[
              'relative z-10 flex h-full flex-col justify-between',
              compact ? 'py-2.5 pr-3' : 'py-3.5 sm:py-4 pr-3.5 sm:pr-5',
              ticket.category === 'cinema'
                ? compact
                  ? 'pl-6'
                  : 'pl-7 sm:pl-8'
                : ticket.category === 'exhibition'
                  ? compact
                    ? 'pl-4'
                    : 'pl-5 sm:pl-6'
                  : compact
                    ? 'pl-3.5'
                    : 'pl-4 sm:pl-5',
            ].join(' ')}
          >
            {/* Header Row: Archetype Eyebrow + Format Pill */}
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 font-mono-ticket text-[9.5px] sm:text-[10px] font-semibold tracking-[0.09em] uppercase truncate"
                style={{ color: palette.accent }}
              >
                <CategoryIcon className="h-3 w-3 shrink-0" />
                <span className="truncate">{meta.eyebrow}</span>
              </span>
              {ticket.badge && (
                <span
                  className="shrink-0 rounded px-1.5 py-0.5 font-mono-ticket text-[9px] sm:text-[9.5px] font-semibold tracking-wider uppercase border"
                  style={{
                    borderColor: palette.border,
                    color: palette.ink,
                    backgroundColor: palette.isDark
                      ? 'rgba(255,255,255,0.05)'
                      : 'rgba(30,27,24,0.03)',
                  }}
                >
                  {ticket.badge}
                </span>
              )}
            </div>

            {/* Hero Body + Optional Photo */}
            <div className={compact ? 'my-2 flex items-center gap-2.5' : 'my-3 sm:my-3.5 flex items-center gap-3'}>
              <div className="min-w-0 flex-1">
                {isRouteTicket ? (
                  <div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span
                        className={[
                          'font-bold tracking-tight leading-none',
                          ticket.category === 'flight'
                            ? compact
                              ? 'font-mono-ticket text-xl'
                              : 'font-mono-ticket text-2xl sm:text-[32px]'
                            : compact
                              ? 'font-serif-editorial text-lg'
                              : 'font-serif-editorial text-xl sm:text-2xl',
                        ].join(' ')}
                      >
                        {ticket.originCode}
                      </span>

                      <div className="flex-1 flex flex-col items-center min-w-[44px]">
                        {ticket.carrierCode && (
                          <span
                            className="font-mono-ticket text-[8.5px] sm:text-[9.5px] truncate max-w-full mb-0.5"
                            style={{ color: palette.inkMuted }}
                          >
                            {ticket.carrierCode}
                          </span>
                        )}
                        <div className="w-full flex items-center gap-1">
                          <span
                            className="flex-1 border-t border-dashed"
                            style={{ borderColor: palette.accent }}
                          />
                          {ticket.category === 'flight' ? (
                            <Plane
                              className="h-3 w-3 shrink-0 rotate-45"
                              style={{ color: palette.accent }}
                            />
                          ) : (
                            <TrainFront
                              className="h-3 w-3 shrink-0"
                              style={{ color: palette.accent }}
                            />
                          )}
                          <span
                            className="flex-1 border-t border-dashed"
                            style={{ borderColor: palette.accent }}
                          />
                        </div>
                      </div>

                      <span
                        className={[
                          'font-bold tracking-tight leading-none',
                          ticket.category === 'flight'
                            ? compact
                              ? 'font-mono-ticket text-xl'
                              : 'font-mono-ticket text-2xl sm:text-[32px]'
                            : compact
                              ? 'font-serif-editorial text-lg'
                              : 'font-serif-editorial text-xl sm:text-2xl',
                        ].join(' ')}
                      >
                        {ticket.destinationCode}
                      </span>
                    </div>

                    <div
                      className="mt-1 flex items-center justify-between text-[10px] sm:text-[11px]"
                      style={{ color: palette.inkMuted }}
                    >
                      <span className="truncate">{ticket.originName || ticket.city}</span>
                      <span className="truncate text-right">{ticket.destinationName}</span>
                    </div>

                    <p
                      className="mt-1.5 truncate text-[11px] font-medium"
                      style={{ color: palette.inkMuted }}
                    >
                      {ticket.venue || ticket.subtitle}
                    </p>
                  </div>
                ) : (
                  <div>
                    <h3
                      className={[
                        'font-serif-editorial font-bold leading-snug tracking-tight line-clamp-1',
                        compact ? 'text-base' : 'text-[18px] sm:text-[21px]',
                      ].join(' ')}
                    >
                      {ticket.title}
                    </h3>
                    {ticket.subtitle && (
                      <p
                        className="mt-0.5 truncate font-mono-ticket text-[9.5px] sm:text-[10.5px] tracking-wide"
                        style={{ color: palette.inkMuted }}
                      >
                        {ticket.subtitle}
                      </p>
                    )}

                    {/* Subtle concert soundwave or archival rule */}
                    <div
                      className="my-2 flex items-center gap-1.5 border-t pt-2"
                      style={{ borderColor: palette.border }}
                    >
                      {ticket.category === 'concert' && (
                        <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-2.5 shrink-0">
                          {[45, 90, 60, 100, 50].map((pct, i) => (
                            <span
                              key={i}
                              className="w-[2px] rounded-full"
                              style={{ height: `${pct}%`, backgroundColor: palette.accent }}
                            />
                          ))}
                        </span>
                      )}
                      <p className="truncate text-[11.5px] sm:text-xs font-medium">
                        {ticket.venue}
                        {ticket.city ? ` · ${ticket.city}` : ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional User Photo Thumbnail */}
              {ticket.coverImage && (
                <div
                  className={[
                    'shrink-0 overflow-hidden rounded-md border',
                    compact ? 'h-14 w-12' : 'h-[72px] w-[58px] sm:h-20 sm:w-16',
                  ].join(' ')}
                  style={{ borderColor: palette.border }}
                >
                  <img
                    src={ticket.coverImage}
                    alt={ticket.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Footer Metadata Grid */}
            <div
              className="grid grid-cols-3 sm:grid-cols-4 gap-2 border-t pt-2"
              style={{ borderColor: palette.border }}
            >
              <div className="min-w-0">
                <div
                  className="font-mono-ticket text-[8.5px] font-semibold tracking-wider uppercase"
                  style={{ color: palette.inkMuted }}
                >
                  DATE
                </div>
                <div className="font-mono-ticket text-[10.5px] sm:text-[11.5px] font-semibold truncate">
                  {ticket.date.replace(/-/g, '.')}
                </div>
              </div>
              <div className="min-w-0">
                <div
                  className="font-mono-ticket text-[8.5px] font-semibold tracking-wider uppercase"
                  style={{ color: palette.inkMuted }}
                >
                  TIME
                </div>
                <div className="font-mono-ticket text-[10.5px] sm:text-[11.5px] font-semibold truncate">
                  {ticket.time || '--:--'}
                </div>
              </div>
              <div className="min-w-0">
                <div
                  className="font-mono-ticket text-[8.5px] font-semibold tracking-wider uppercase"
                  style={{ color: palette.inkMuted }}
                >
                  SEAT
                </div>
                <div className="text-[10.5px] sm:text-[11.5px] font-semibold truncate">
                  {ticket.seat || 'GENERAL'}
                </div>
              </div>
              <div className="hidden sm:block min-w-0">
                <div
                  className="font-mono-ticket text-[8.5px] font-semibold tracking-wider uppercase"
                  style={{ color: palette.inkMuted }}
                >
                  {ticket.price ? 'FARE' : 'RATING'}
                </div>
                <div
                  className="font-mono-ticket text-[11px] font-semibold truncate"
                  style={{ color: ticket.price ? palette.ink : palette.accent }}
                >
                  {ticket.price || `${ticket.rating}.0 ★`}
                </div>
              </div>
            </div>
          </div>

          {/* Perforated seam edge on right of main body */}
          {!ticket.torn && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-2.5 bottom-2.5 border-r-[1.5px] border-dashed"
              style={{ borderColor: palette.border }}
            />
          )}

          {/* Rubber Ink Stamp when punched / torn */}
          {ticket.torn && (
            <div
              aria-label={`Stamped: ${ticket.stampText}`}
              className={[
                'pointer-events-none absolute z-20 -rotate-[11deg] rounded-md border-2 px-2 py-1 text-center opacity-85',
                isRouteTicket
                  ? 'left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2'
                  : 'right-3 sm:right-5 top-1/2 -translate-y-1/2',
              ].join(' ')}
              style={{
                borderColor: palette.stamp,
                color: palette.stamp,
                backgroundColor: palette.isDark
                  ? 'rgba(0,0,0,0.16)'
                  : 'rgba(255,255,255,0.28)',
              }}
            >
              <div
                className="rounded-[3px] border px-1.5 py-0.5"
                style={{ borderColor: palette.stamp }}
              >
                <div className="text-[10px] sm:text-[11px] font-bold tracking-wider whitespace-nowrap leading-tight">
                  {ticket.stampText || 'ADMITTED'}
                </div>
                <div className="font-mono-ticket text-[8px] font-semibold tracking-widest opacity-90">
                  {ticket.date.replace(/-/g, '.')}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* DETACHABLE RIGHT STUB (26%) */}
        <div
          className={[
            'ticket-stub-mask relative shrink-0 rounded-r-[13px] overflow-hidden border-y border-r flex flex-col items-center justify-between transition-transform duration-300 ease-out',
            compact ? 'w-[84px] py-2.5 px-2' : 'w-[96px] sm:w-[126px] py-3.5 px-2.5 sm:px-3',
            ticket.torn
              ? 'translate-x-2 translate-y-0.5 rotate-[3.2deg] border-l border-dashed'
              : '',
          ].join(' ')}
          style={{
            backgroundColor: palette.bgSecondary,
            color: palette.ink,
            borderColor: palette.border,
          }}
        >
          <div className="pointer-events-none absolute inset-0 ticket-paper-grain opacity-80" />

          <div className="relative z-10 w-full text-center">
            <div
              className="font-mono-ticket text-[8px] sm:text-[9px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: palette.inkMuted }}
            >
              ADMIT ONE
            </div>
            <div className="mt-1 flex items-center justify-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-2.5 w-2.5"
                  style={{
                    color: palette.accent,
                    fill: i < ticket.rating ? palette.accent : 'transparent',
                    opacity: i < ticket.rating ? 1 : 0.3,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Crisp deterministic SVG barcode */}
          <div className="relative z-10 w-full my-1.5">
            <svg
              viewBox="0 0 100 34"
              preserveAspectRatio="none"
              className="w-full h-10 sm:h-12"
              aria-hidden="true"
            >
              {barcodeBars.map((bar, idx) => (
                <rect
                  key={idx}
                  x={bar.x}
                  y={0}
                  width={Math.max(0.7, bar.width)}
                  height={34}
                  fill={palette.ink}
                />
              ))}
            </svg>
            <div
              className="mt-1 truncate text-center font-mono-ticket text-[8px] sm:text-[9px] font-semibold tracking-wider"
              style={{ color: palette.ink }}
            >
              {ticket.serial}
            </div>
          </div>

          <div className="relative z-10 w-full text-center">
            <div
              className="truncate font-mono-ticket text-[8.5px] sm:text-[9.5px]"
              style={{ color: palette.inkMuted }}
            >
              {ticket.date.slice(5).replace('-', '/')}
              {ticket.city ? ` · ${ticket.city}` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
