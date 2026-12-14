export interface BarcodeBar {
  x: number;
  width: number;
}

/**
 * Deterministically encodes any serial string into a crisp high-contrast
 * ticket barcode pattern (guard bars + encoded data modules) for both
 * inline SVG and Canvas 2D HD export.
 */
export function generateBarcodeBars(serial: string, totalWidth = 100): BarcodeBar[] {
  const input = (serial || 'SF-2026-0001').trim().toUpperCase();

  // Compute deterministic 32-bit FNV-1a seed + character stream
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  // Generate sequence of alternating bar/gap weights (units 1..3)
  const weights: number[] = [1, 1, 2, 1]; // start guard
  const targetModules = 34;

  let state = hash >>> 0;
  for (let i = 0; i < targetModules; i += 1) {
    const chCode = input.charCodeAt(i % input.length);
    state = (Math.imul(state, 1664525) + 1013904223 + chCode) >>> 0;
    const isBar = i % 2 === 0;
    const raw = (state >>> 24) % 10;
    if (isBar) {
      weights.push(raw < 4 ? 1 : raw < 8 ? 2 : 3);
    } else {
      weights.push(raw < 5 ? 1 : 2);
    }
  }

  weights.push(1, 2, 1, 1); // end guard

  const sumUnits = weights.reduce((acc, w) => acc + w, 0);
  const scale = totalWidth / sumUnits;

  const bars: BarcodeBar[] = [];
  let cursor = 0;
  for (let i = 0; i < weights.length; i += 1) {
    const w = weights[i] * scale;
    if (i % 2 === 0) {
      bars.push({ x: Number(cursor.toFixed(3)), width: Number(w.toFixed(3)) });
    }
    cursor += w;
  }

  return bars;
}
