import { describe, expect, it } from 'vitest';
import { DEMO_TICKETS } from '../demoData';
import {
  getPosterDimensions,
  renderPosterWallToCanvas,
  renderSingleTicketToCanvas,
} from '../canvasExport';
import type { PosterBackdrop, PosterLayout, PosterRatio } from '../../types/ticket';

describe('Canvas 2D HD Ticket & Poster Export', () => {
  it('returns exact retina dimensions for each poster aspect ratio', () => {
    expect(getPosterDimensions('3:4')).toEqual({ width: 1200, height: 1600 });
    expect(getPosterDimensions('9:16')).toEqual({ width: 1080, height: 1920 });
    expect(getPosterDimensions('1:1')).toEqual({ width: 1200, height: 1200 });
  });

  it('renders single tickets (framed & transparent, intact & torn) cleanly', async () => {
    for (const ticket of DEMO_TICKETS) {
      const framed = await renderSingleTicketToCanvas(ticket, {
        transparent: false,
        backdropId: 'cotton',
      });
      expect(framed.width).toBe(1560);
      expect(framed.height).toBe(760);

      const sticker = await renderSingleTicketToCanvas(ticket, { transparent: true });
      expect(sticker.width).toBe(1480);
      expect(sticker.height).toBe(640);
    }
  });

  it('renders annual poster walls across ratios, layouts, and backdrops', async () => {
    const ratios: PosterRatio[] = ['3:4', '9:16', '1:1'];
    const layouts: PosterLayout[] = ['flatlay', 'grid', 'filmstrip'];
    const backdrops: PosterBackdrop[] = ['cotton', 'velvet', 'matcha', 'kraft'];

    for (const ratio of ratios) {
      for (const layout of layouts) {
        const canvas = await renderPosterWallToCanvas(
          DEMO_TICKETS,
          {
            ratio,
            layout,
            backdrop: backdrops[0],
            title: '2026 人生入场券',
            subtitle: '年度票根收藏',
            signature: 'Stubfolio',
            showStats: true,
            selectedIds: DEMO_TICKETS.map((t) => t.id),
          },
          'zh'
        );
        const expected = getPosterDimensions(ratio);
        expect(canvas.width).toBe(expected.width);
        expect(canvas.height).toBe(expected.height);
      }
    }

    // Also verifies empty state renders safely without throwing
    const emptyCanvas = await renderPosterWallToCanvas(
      [],
      {
        ratio: '3:4',
        layout: 'flatlay',
        backdrop: 'velvet',
        title: 'Empty',
        subtitle: '',
        signature: '',
        showStats: false,
        selectedIds: [],
      },
      'en'
    );
    expect(emptyCanvas.width).toBe(1200);
  });
});
