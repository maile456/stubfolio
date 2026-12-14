import { generateBarcodeBars } from './barcode';
import { computeTicketStats } from './storage';
import { PAPER_PALETTES, POSTER_BACKDROPS } from './themes';
import type { Locale, PosterConfig, PosterRatio, TicketItem } from '../types/ticket';

const SERIF_STACK = '"Noto Serif SC", "Songti SC", Georgia, serif';
const SANS_STACK = 'Inter, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const MONO_STACK = '"JetBrains Mono", "SF Mono", Consolas, monospace';

export function getPosterDimensions(ratio: PosterRatio): { width: number; height: number } {
  switch (ratio) {
    case '9:16':
      return { width: 1080, height: 1920 };
    case '1:1':
      return { width: 1200, height: 1200 };
    case '3:4':
    default:
      return { width: 1200, height: 1600 };
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function createSeededRandom(seedStr: string): () => number {
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Draws either a whole ticket with top/bottom circular punch notches at `splitX`,
 * or just the left main half / right stub half for a physically torn effect.
 */
function traceNotchedBodyPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  notchX: number,
  notchR: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + notchX - notchR, y);
  ctx.arc(x + notchX, y, notchR, Math.PI, 0, true);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + notchX + notchR, y + h);
  ctx.arc(x + notchX, y + h, notchR, 0, Math.PI, true);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function traceLeftHalfPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  notchR: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - notchR, y);
  ctx.arc(x + w, y, notchR, Math.PI, Math.PI / 2, true);
  ctx.lineTo(x + w, y + h - notchR);
  ctx.arc(x + w, y + h, notchR, -Math.PI / 2, Math.PI, true);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function traceRightStubPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  notchR: number
): void {
  ctx.beginPath();
  ctx.moveTo(x, y + notchR);
  ctx.arc(x, y, notchR, Math.PI / 2, 0, true);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + notchR, y + h);
  ctx.arc(x, y + h, notchR, 0, -Math.PI / 2, true);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

function drawPaperGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: string,
  isDark: boolean,
  density = 240
): void {
  const rand = createSeededRandom(seed);
  ctx.save();
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.032)' : 'rgba(30,24,18,0.028)';
  for (let i = 0; i < density; i += 1) {
    const gx = x + rand() * w;
    const gy = y + rand() * h;
    const size = 0.8 + rand() * 1.4;
    ctx.fillRect(gx, gy, size, size);
  }
  ctx.restore();
}

function drawRubberStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  date: string,
  color: string,
  scale: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.globalAlpha = 0.84;

  const w = 158 * scale;
  const h = 58 * scale;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * scale;
  drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, 8 * scale);
  ctx.stroke();

  ctx.lineWidth = 1 * scale;
  drawRoundedRectPath(
    ctx,
    -w / 2 + 4 * scale,
    -h / 2 + 4 * scale,
    w - 8 * scale,
    h - 8 * scale,
    5 * scale
  );
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${15 * scale}px ${SANS_STACK}`;
  ctx.fillText(truncateText(ctx, text.toUpperCase(), w - 22 * scale), 0, -7 * scale);

  ctx.font = `600 ${10.5 * scale}px ${MONO_STACK}`;
  ctx.fillText(date.replace(/-/g, '.'), 0, 13 * scale);

  ctx.restore();
}

/**
 * Core physical ticket drawing primitive onto any Canvas 2D context at arbitrary rect.
 */
export function drawTicketOnContext(
  ctx: CanvasRenderingContext2D,
  ticket: TicketItem,
  x: number,
  y: number,
  w: number,
  h: number,
  coverImg?: HTMLImageElement | null,
  withShadow = true
): void {
  const palette = PAPER_PALETTES[ticket.paperTone] ?? PAPER_PALETTES.ivory;
  const s = w / 760; // normalized scale relative to 760x308 canonical unit
  const r = 14 * s;
  const notchR = 12 * s;
  const splitX = Math.round(w * 0.745);
  const stubW = w - splitX;

  const drawMainContent = () => {
    // Paper fill & subtle fiber grain
    ctx.fillStyle = palette.bg;
    ctx.fillRect(x, y, splitX + 4, h);
    drawPaperGrain(ctx, x, y, splitX, h, `${ticket.id}-main`, palette.isDark, 180);

    // Archetype structural framing
    if (ticket.category === 'cinema') {
      // Left 35mm film sprocket strip
      const stripW = 24 * s;
      ctx.fillStyle = palette.bgSecondary;
      ctx.fillRect(x, y, stripW, h);
      ctx.fillStyle = palette.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(30,27,24,0.16)';
      const holeCount = 7;
      const holeH = 16 * s;
      const holeW = 9 * s;
      const gap = (h - 24 * s - holeCount * holeH) / (holeCount - 1);
      for (let i = 0; i < holeCount; i += 1) {
        drawRoundedRectPath(
          ctx,
          x + (stripW - holeW) / 2,
          y + 12 * s + i * (holeH + gap),
          holeW,
          holeH,
          2.5 * s
        );
        ctx.fill();
      }
    } else if (ticket.category === 'exhibition') {
      // Gallery vertical spine bar
      ctx.fillStyle = palette.accent;
      ctx.fillRect(x, y, 10 * s, h);
    } else if (ticket.category === 'transit') {
      // Classic vintage railway double hairline frame
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1.4 * s;
      drawRoundedRectPath(ctx, x + 12 * s, y + 12 * s, splitX - 24 * s, h - 24 * s, 6 * s);
      ctx.stroke();
    }

    const padL =
      ticket.category === 'cinema'
        ? 42 * s
        : ticket.category === 'exhibition'
          ? 30 * s
          : 28 * s;
    const padT = 24 * s;
    const contentW = splitX - padL - 22 * s;
    const hasPhoto = Boolean(coverImg);
    const photoW = hasPhoto ? 108 * s : 0;
    const photoGap = hasPhoto ? 18 * s : 0;
    const textW = contentW - photoW - photoGap;

    // Top eyebrow row: category label + format/tier badge
    const categoryLabelMap: Record<TicketItem['category'], string> = {
      cinema: 'CINEMA ARCHIVE · 电影',
      concert: 'LIVE PERFORMANCE · 演出',
      exhibition: 'MUSEUM PASS · 展览',
      flight: 'BOARDING PASS · 航旅',
      transit: 'RAILWAY PASS · 铁道',
    };

    ctx.fillStyle = palette.accent;
    ctx.font = `600 ${11 * s}px ${MONO_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(categoryLabelMap[ticket.category], x + padL, y + padT);

    // Right badge pill inside main body
    if (ticket.badge) {
      ctx.font = `600 ${10 * s}px ${MONO_STACK}`;
      const badgeW = Math.min(130 * s, ctx.measureText(ticket.badge).width + 18 * s);
      const badgeX = x + splitX - 20 * s - badgeW;
      const badgeY = y + padT - 3 * s;
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1.1 * s;
      drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, 20 * s, 4 * s);
      ctx.stroke();
      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'center';
      ctx.fillText(
        truncateText(ctx, ticket.badge, badgeW - 10 * s),
        badgeX + badgeW / 2,
        badgeY + 4.5 * s
      );
      ctx.textAlign = 'left';
    }

    // Optional uploaded still/photo on right side of main body
    if (hasPhoto && coverImg) {
      const px = x + splitX - 22 * s - photoW;
      const py = y + 54 * s;
      const ph = h - 104 * s;
      ctx.save();
      drawRoundedRectPath(ctx, px, py, photoW, ph, 6 * s);
      ctx.clip();
      const imgAspect = coverImg.width / Math.max(1, coverImg.height);
      const boxAspect = photoW / Math.max(1, ph);
      let sw = coverImg.width;
      let sh = coverImg.height;
      let sx = 0;
      let sy = 0;
      if (imgAspect > boxAspect) {
        sw = coverImg.height * boxAspect;
        sx = (coverImg.width - sw) / 2;
      } else {
        sh = coverImg.width / boxAspect;
        sy = (coverImg.height - sh) / 2;
      }
      ctx.drawImage(coverImg, sx, sy, sw, sh, px, py, photoW, ph);
      ctx.restore();

      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1 * s;
      drawRoundedRectPath(ctx, px, py, photoW, ph, 6 * s);
      ctx.stroke();
    }

    // Center hero block: Flight/Transit route vs Editorial Title
    if (
      (ticket.category === 'flight' || ticket.category === 'transit') &&
      ticket.originCode &&
      ticket.destinationCode
    ) {
      const routeY = y + 54 * s;
      ctx.fillStyle = palette.ink;
      ctx.font =
        ticket.category === 'flight'
          ? `700 ${40 * s}px ${MONO_STACK}`
          : `700 ${28 * s}px ${SERIF_STACK}`;
      ctx.fillText(ticket.originCode, x + padL, routeY);

      const originW = ctx.measureText(ticket.originCode).width;
      const destW = ctx.measureText(ticket.destinationCode).width;
      const destX = x + padL + Math.max(originW + 96 * s, textW - destW);
      ctx.fillText(ticket.destinationCode, destX, routeY);

      // Dotted route line & small arrow/plane
      const lineStart = x + padL + originW + 14 * s;
      const lineEnd = destX - 14 * s;
      const lineMidY = routeY + (ticket.category === 'flight' ? 22 * s : 16 * s);
      if (lineEnd > lineStart + 18 * s) {
        ctx.save();
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 1.6 * s;
        ctx.setLineDash([4 * s, 4 * s]);
        ctx.beginPath();
        ctx.moveTo(lineStart, lineMidY);
        ctx.lineTo(lineEnd, lineMidY);
        ctx.stroke();
        ctx.restore();

        // Carrier pill above mid-point
        if (ticket.carrierCode) {
          ctx.fillStyle = palette.inkMuted;
          ctx.font = `500 ${10 * s}px ${MONO_STACK}`;
          ctx.textAlign = 'center';
          ctx.fillText(
            truncateText(ctx, ticket.carrierCode, lineEnd - lineStart),
            (lineStart + lineEnd) / 2,
            lineMidY - 16 * s
          );
          ctx.textAlign = 'left';
        }
      }

      // Origin & Destination subnames
      ctx.fillStyle = palette.inkMuted;
      ctx.font = `500 ${11.5 * s}px ${SANS_STACK}`;
      ctx.fillText(
        truncateText(ctx, ticket.originName || ticket.city, textW * 0.45),
        x + padL,
        routeY + 46 * s
      );
      ctx.textAlign = 'right';
      ctx.fillText(
        truncateText(ctx, ticket.destinationName || '', textW * 0.45),
        destX + destW,
        routeY + 46 * s
      );
      ctx.textAlign = 'left';

      // Venue / subtitle line below route
      ctx.fillStyle = palette.inkMuted;
      ctx.font = `500 ${12 * s}px ${SANS_STACK}`;
      ctx.fillText(
        truncateText(ctx, ticket.venue || ticket.subtitle, textW),
        x + padL,
        routeY + 72 * s
      );
    } else {
      // Cinema / Concert / Exhibition editorial typography
      const titleY = y + 54 * s;
      ctx.fillStyle = palette.ink;
      ctx.font = `700 ${26 * s}px ${SERIF_STACK}`;
      ctx.fillText(truncateText(ctx, ticket.title, textW), x + padL, titleY);

      if (ticket.subtitle) {
        ctx.fillStyle = palette.inkMuted;
        ctx.font = `500 ${11.5 * s}px ${MONO_STACK}`;
        ctx.fillText(truncateText(ctx, ticket.subtitle, textW), x + padL, titleY + 36 * s);
      }

      // Subtle ornamental divider for concert/exhibition
      const divY = titleY + 62 * s;
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1 * s;
      ctx.beginPath();
      ctx.moveTo(x + padL, divY);
      ctx.lineTo(x + padL + textW, divY);
      ctx.stroke();

      // Venue & city line
      ctx.fillStyle = palette.ink;
      ctx.font = `500 ${13 * s}px ${SANS_STACK}`;
      const venueLine = ticket.city ? `${ticket.venue} · ${ticket.city}` : ticket.venue;
      ctx.fillText(truncateText(ctx, venueLine, textW), x + padL, divY + 12 * s);
    }

    // Bottom metadata strip: DATE / TIME / SEAT / FARE + Rating stars
    const metaY = y + h - 68 * s;
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1 * s;
    ctx.beginPath();
    ctx.moveTo(x + padL, metaY - 10 * s);
    ctx.lineTo(x + splitX - 20 * s, metaY - 10 * s);
    ctx.stroke();

    const cols = [
      { label: 'DATE', value: ticket.date.replace(/-/g, '.') },
      { label: 'TIME', value: ticket.time || '--:--' },
      { label: 'SEAT', value: ticket.seat || 'GENERAL' },
      { label: ticket.price ? 'FARE' : 'RATE', value: ticket.price || '★'.repeat(ticket.rating) },
    ];
    const colW = (splitX - padL - 20 * s) / cols.length;
    cols.forEach((col, i) => {
      const cx = x + padL + i * colW;
      ctx.fillStyle = palette.inkMuted;
      ctx.font = `600 ${9.5 * s}px ${MONO_STACK}`;
      ctx.fillText(col.label, cx, metaY);

      ctx.fillStyle = i === 3 && !ticket.price ? palette.accent : palette.ink;
      ctx.font = `600 ${13 * s}px ${i < 2 ? MONO_STACK : SANS_STACK}`;
      ctx.fillText(truncateText(ctx, col.value, colW - 8 * s), cx, metaY + 16 * s);
    });

    // Rubber stamp when ticket is torn/admitted
    if (ticket.torn) {
      const isRoute =
        (ticket.category === 'flight' || ticket.category === 'transit') &&
        Boolean(ticket.originCode && ticket.destinationCode);
      drawRubberStamp(
        ctx,
        isRoute ? x + splitX * 0.52 : x + splitX - 115 * s,
        y + h * 0.5,
        ticket.stampText || 'ADMITTED',
        ticket.date,
        palette.stamp,
        s
      );
    }
  };

  const drawStubContent = (ox: number, oy: number) => {
    ctx.fillStyle = palette.bgSecondary;
    ctx.fillRect(ox, oy, stubW, h);
    drawPaperGrain(ctx, ox, oy, stubW, h, `${ticket.id}-stub`, palette.isDark, 70);

    // Top tiny header
    ctx.fillStyle = palette.inkMuted;
    ctx.font = `600 ${9.5 * s}px ${MONO_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('ADMIT ONE', ox + stubW / 2, oy + 20 * s);

    // Star rating
    ctx.fillStyle = palette.accent;
    ctx.font = `600 ${12 * s}px ${SANS_STACK}`;
    ctx.fillText('★'.repeat(ticket.rating) + '☆'.repeat(5 - ticket.rating), ox + stubW / 2, oy + 38 * s);

    // Barcode rotated vertically or centered cleanly horizontally
    const bcPad = 24 * s;
    const bcW = stubW - bcPad * 2;
    const bcH = 88 * s;
    const bcX = ox + bcPad;
    const bcY = oy + 72 * s;
    const bars = generateBarcodeBars(ticket.serial, bcW);
    ctx.fillStyle = palette.ink;
    for (const bar of bars) {
      ctx.fillRect(bcX + bar.x, bcY, Math.max(1, bar.width), bcH);
    }

    // Serial string
    ctx.fillStyle = palette.ink;
    ctx.font = `600 ${11 * s}px ${MONO_STACK}`;
    ctx.fillText(truncateText(ctx, ticket.serial, stubW - 20 * s), ox + stubW / 2, bcY + bcH + 12 * s);

    // Mini seat & date
    ctx.fillStyle = palette.inkMuted;
    ctx.font = `500 ${10 * s}px ${MONO_STACK}`;
    ctx.fillText(ticket.date.slice(5).replace('-', '/'), ox + stubW / 2, oy + h - 46 * s);
    ctx.fillText(truncateText(ctx, ticket.city || 'STUBFOLIO', stubW - 22 * s), ox + stubW / 2, oy + h - 28 * s);
    ctx.textAlign = 'left';
  };

  if (ticket.torn) {
    // Draw left main body
    ctx.save();
    if (withShadow) {
      ctx.shadowColor = 'rgba(20, 16, 12, 0.22)';
      ctx.shadowBlur = 24 * s;
      ctx.shadowOffsetY = 10 * s;
    }
    traceLeftHalfPath(ctx, x, y, splitX, h, r, notchR);
    ctx.fillStyle = palette.bg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    traceLeftHalfPath(ctx, x, y, splitX, h, r, notchR);
    ctx.clip();
    drawMainContent();
    ctx.restore();

    // Subtle border & torn edge perforations on left body
    ctx.save();
    traceLeftHalfPath(ctx, x, y, splitX, h, r, notchR);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();
    ctx.restore();

    // Draw slightly offset + tilted torn right stub
    ctx.save();
    const stubX = x + splitX + 10 * s;
    const stubY = y + 3 * s;
    ctx.translate(stubX, stubY + h / 2);
    ctx.rotate(0.055);
    ctx.translate(-stubX, -(stubY + h / 2));

    if (withShadow) {
      ctx.shadowColor = 'rgba(20, 16, 12, 0.22)';
      ctx.shadowBlur = 20 * s;
      ctx.shadowOffsetY = 10 * s;
    }
    traceRightStubPath(ctx, stubX, stubY, stubW, h, r, notchR);
    ctx.fillStyle = palette.bgSecondary;
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.save();
    traceRightStubPath(ctx, stubX, stubY, stubW, h, r, notchR);
    ctx.clip();
    drawStubContent(stubX, stubY);
    ctx.restore();

    traceRightStubPath(ctx, stubX, stubY, stubW, h, r, notchR);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();
    ctx.restore();
  } else {
    // Whole intact ticket
    ctx.save();
    if (withShadow) {
      ctx.shadowColor = 'rgba(20, 16, 12, 0.22)';
      ctx.shadowBlur = 26 * s;
      ctx.shadowOffsetY = 12 * s;
    }
    traceNotchedBodyPath(ctx, x, y, w, h, r, splitX, notchR);
    ctx.fillStyle = palette.bg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    traceNotchedBodyPath(ctx, x, y, w, h, r, splitX, notchR);
    ctx.clip();
    drawMainContent();
    drawStubContent(x + splitX, y);

    // Perforated dashed tear line
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.8 * s;
    ctx.setLineDash([5 * s, 5 * s]);
    ctx.beginPath();
    ctx.moveTo(x + splitX, y + notchR + 4 * s);
    ctx.lineTo(x + splitX, y + h - notchR - 4 * s);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    traceNotchedBodyPath(ctx, x, y, w, h, r, splitX, notchR);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();
    ctx.restore();
  }
}

export interface SingleTicketExportOptions {
  transparent?: boolean;
  backdropId?: PosterConfig['backdrop'];
}

export async function renderSingleTicketToCanvas(
  ticket: TicketItem,
  options: SingleTicketExportOptions = {}
): Promise<HTMLCanvasElement> {
  const transparent = Boolean(options.transparent);
  const width = transparent ? 1480 : 1560;
  const height = transparent ? 640 : 760;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (!transparent) {
    const backdrop = POSTER_BACKDROPS[options.backdropId ?? 'cotton'];
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, backdrop.bg);
    grad.addColorStop(1, backdrop.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    drawPaperGrain(ctx, 0, 0, width, height, `single-${ticket.id}`, backdrop.id === 'velvet', 900);

    // Archival hairline frame
    ctx.strokeStyle = backdrop.rule;
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, width - 72, height - 72);

    // Subtle footer caption
    ctx.fillStyle = backdrop.inkMuted;
    ctx.font = `500 18px ${MONO_STACK}`;
    ctx.textAlign = 'left';
    ctx.fillText(`STUBFOLIO · ${ticket.date.replace(/-/g, '.')}`, 68, height - 56);
    ctx.textAlign = 'right';
    ctx.fillText(ticket.note ? `“${truncateText(ctx, ticket.note, 680)}”` : ticket.venue, width - 68, height - 56);
    ctx.textAlign = 'left';
  }

  const coverImg = ticket.coverImage ? await loadImage(ticket.coverImage) : null;
  const ticketW = 1280;
  const ticketH = 516;
  const tx = Math.round((width - ticketW) / 2 - (ticket.torn ? 8 : 0));
  const ty = Math.round((height - ticketH) / 2 - (transparent ? 0 : 12));

  drawTicketOnContext(ctx, ticket, tx, ty, ticketW, ticketH, coverImg, true);
  return canvas;
}

export async function renderPosterWallToCanvas(
  allTickets: TicketItem[],
  config: PosterConfig,
  locale: Locale = 'zh',
  targetCanvas?: HTMLCanvasElement | null
): Promise<HTMLCanvasElement> {
  const { width, height } = getPosterDimensions(config.ratio);
  const canvas = targetCanvas ?? document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const backdrop = POSTER_BACKDROPS[config.backdrop] ?? POSTER_BACKDROPS.cotton;
  const isDark = backdrop.id === 'velvet';

  // Background paper gradient + tactile paper grain
  const grad = ctx.createLinearGradient(0, 0, width * 0.4, height);
  grad.addColorStop(0, backdrop.bg);
  grad.addColorStop(1, backdrop.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  drawPaperGrain(ctx, 0, 0, width, height, `poster-${config.backdrop}-${config.ratio}`, isDark, 1400);

  // Filmstrip outer sprocket tracks if filmstrip layout
  if (config.layout === 'filmstrip') {
    const railW = 46;
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(25,20,14,0.045)';
    ctx.fillRect(0, 0, railW, height);
    ctx.fillRect(width - railW, 0, railW, height);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(25,20,14,0.13)';
    for (let y = 32; y < height - 32; y += 54) {
      drawRoundedRectPath(ctx, 13, y, 20, 28, 4);
      ctx.fill();
      drawRoundedRectPath(ctx, width - 33, y, 20, 28, 4);
      ctx.fill();
    }
  } else {
    // Editorial hairline border
    ctx.strokeStyle = backdrop.rule;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(38, 38, width - 76, height - 76);
  }

  const chosenTickets =
    config.selectedIds.length > 0
      ? allTickets.filter((t) => config.selectedIds.includes(t.id))
      : allTickets;

  const maxCount =
    config.layout === 'filmstrip'
      ? config.ratio === '9:16'
        ? 5
        : config.ratio === '1:1'
          ? 3
          : 4
      : config.ratio === '1:1'
        ? 6
        : 8;

  const ticketsToDraw = chosenTickets.slice(0, maxCount);

  // Preload uploaded photos in parallel
  const coverMap = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    ticketsToDraw.map(async (t) => {
      if (t.coverImage) {
        coverMap.set(t.id, await loadImage(t.coverImage));
      }
    })
  );

  // Editorial Header
  const headerTop = config.ratio === '1:1' ? 76 : 92;
  const sideMargin = config.layout === 'filmstrip' ? 84 : 78;

  ctx.fillStyle = backdrop.accent;
  ctx.font = `600 18px ${MONO_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('STUBFOLIO · CURATED TICKET ARCHIVE', width / 2, headerTop);

  ctx.fillStyle = backdrop.ink;
  ctx.font = `700 ${config.ratio === '1:1' ? 50 : 58}px ${SERIF_STACK}`;
  ctx.fillText(
    truncateText(ctx, config.title || '2026 人生入场券', width - sideMargin * 2),
    width / 2,
    headerTop + 34
  );

  ctx.fillStyle = backdrop.inkMuted;
  ctx.font = `400 22px ${SANS_STACK}`;
  ctx.fillText(
    truncateText(
      ctx,
      config.subtitle ||
        (locale === 'zh' ? '那些值得反复翻看的散场与出发' : 'Screenings, stages, galleries & departures'),
      width - sideMargin * 2
    ),
    width / 2,
    headerTop + 106
  );

  let contentTop = headerTop + 154;

  // Optional Stats Ribbon
  if (config.showStats) {
    const stats = computeTicketStats(chosenTickets);
    const statItems =
      locale === 'zh'
        ? [
            `${stats.total} 张票根`,
            `${stats.admitted} 次检票`,
            `${stats.citiesCount} 座城市`,
            `★ ${stats.avgRating}`,
          ]
        : [
            `${stats.total} STUBS`,
            `${stats.admitted} PUNCHED`,
            `${stats.citiesCount} CITIES`,
            `★ ${stats.avgRating}`,
          ];

    const ribbonY = contentTop + 8;
    ctx.strokeStyle = backdrop.rule;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sideMargin + 40, ribbonY);
    ctx.lineTo(width - sideMargin - 40, ribbonY);
    ctx.moveTo(sideMargin + 40, ribbonY + 46);
    ctx.lineTo(width - sideMargin - 40, ribbonY + 46);
    ctx.stroke();

    ctx.fillStyle = backdrop.ink;
    ctx.font = `600 19px ${MONO_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(statItems.join('   ·   '), width / 2, ribbonY + 14);
    contentTop = ribbonY + 74;
  } else {
    contentTop += 16;
  }

  const footerSpace = 96;
  const availH = height - contentTop - footerSpace;
  const availW = width - sideMargin * 2;

  if (ticketsToDraw.length === 0) {
    ctx.fillStyle = backdrop.inkMuted;
    ctx.font = `500 26px ${SANS_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      locale === 'zh' ? '请勾选至少一张票根以生成年度海报墙' : 'Select at least one stub to render your poster',
      width / 2,
      contentTop + availH / 2
    );
  } else if (config.layout === 'filmstrip') {
    const count = ticketsToDraw.length;
    const gapY = 26;
    const maxTicketH = Math.min(280, (availH - gapY * (count - 1)) / count);
    const ticketW = Math.min(availW - 24, maxTicketH * 2.46);
    const ticketH = ticketW / 2.46;
    const totalBlockH = count * ticketH + (count - 1) * gapY;
    const startY = contentTop + (availH - totalBlockH) / 2;

    ticketsToDraw.forEach((ticket, i) => {
      const tx = Math.round((width - ticketW) / 2);
      const ty = Math.round(startY + i * (ticketH + gapY));
      drawTicketOnContext(ctx, ticket, tx, ty, ticketW, ticketH, coverMap.get(ticket.id), true);
    });
  } else {
    // 2-column grid or organic art-directed flatlay
    const cols = ticketsToDraw.length <= 3 ? 1 : 2;
    const rows = Math.ceil(ticketsToDraw.length / cols);
    const gapX = config.layout === 'flatlay' ? 30 : 28;
    const gapY = config.layout === 'flatlay' ? 28 : 26;

    const cellW = (availW - gapX * (cols - 1)) / cols;
    const cellH = (availH - gapY * (rows - 1)) / rows;
    const aspect = 2.45;

    let ticketW = cellW * (config.layout === 'flatlay' ? 0.96 : 0.98);
    let ticketH = ticketW / aspect;
    if (ticketH > cellH * 0.92) {
      ticketH = cellH * 0.92;
      ticketW = ticketH * aspect;
    }

    const totalGridW = cols * ticketW + (cols - 1) * gapX;
    const totalGridH = rows * ticketH + (rows - 1) * gapY;
    const startX = (width - totalGridW) / 2;
    const startY = contentTop + (availH - totalGridH) / 2;

    const flatlayAngles = [-0.048, 0.042, 0.036, -0.052, -0.034, 0.046, 0.032, -0.04];

    ticketsToDraw.forEach((ticket, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * (ticketW + gapX) + ticketW / 2;
      const cy = startY + row * (ticketH + gapY) + ticketH / 2;

      ctx.save();
      if (config.layout === 'flatlay') {
        const angle = flatlayAngles[idx % flatlayAngles.length];
        const nudgeY = col === 1 ? 8 : -6;
        ctx.translate(cx, cy + nudgeY);
        ctx.rotate(angle);
        ctx.translate(-ticketW / 2, -ticketH / 2);
        drawTicketOnContext(ctx, ticket, 0, 0, ticketW, ticketH, coverMap.get(ticket.id), true);
      } else {
        drawTicketOnContext(
          ctx,
          ticket,
          cx - ticketW / 2,
          cy - ticketH / 2,
          ticketW,
          ticketH,
          coverMap.get(ticket.id),
          true
        );
      }
      ctx.restore();
    });
  }

  // Footer
  const footerY = height - 66;
  ctx.strokeStyle = backdrop.rule;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sideMargin, footerY - 18);
  ctx.lineTo(width - sideMargin, footerY - 18);
  ctx.stroke();

  ctx.fillStyle = backdrop.inkMuted;
  ctx.font = `500 18px ${SANS_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    truncateText(
      ctx,
      config.signature || (locale === 'zh' ? '票迹 Stubfolio · 我的纸质时光切片' : 'Collected with Stubfolio'),
      width * 0.6
    ),
    sideMargin,
    footerY
  );

  ctx.font = `600 16px ${MONO_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText('ARCHIVE · 2026', width - sideMargin, footerY + 2);
  ctx.textAlign = 'left';

  return canvas;
}

export function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string): void {
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
