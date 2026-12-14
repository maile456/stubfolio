import { describe, expect, it } from 'vitest';
import { generateBarcodeBars } from '../barcode';
import { DEMO_TICKETS, createArchetypePreset } from '../demoData';
import {
  computeTicketStats,
  filterAndSortTickets,
  parseBackupJson,
  sanitizeTicket,
  serializeBackupJson,
} from '../storage';
import type { TicketCategory } from '../../types/ticket';

describe('generateBarcodeBars', () => {
  it('generates deterministic bars strictly within totalWidth', () => {
    const a = generateBarcodeBars('SF-2611-0809', 120);
    const b = generateBarcodeBars('SF-2611-0809', 120);
    const c = generateBarcodeBars('JL-0894-14A', 120);

    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a.length).toBeGreaterThan(10);
    for (const bar of a) {
      expect(bar.x).toBeGreaterThanOrEqual(0);
      expect(bar.width).toBeGreaterThan(0);
      expect(bar.x + bar.width).toBeLessThanOrEqual(120.05);
    }
  });
});

describe('storage & ticket helpers', () => {
  it('round-trips JSON backup and rejects malformed payloads', () => {
    const json = serializeBackupJson(DEMO_TICKETS);
    const parsed = parseBackupJson(json);
    expect(parsed).toHaveLength(DEMO_TICKETS.length);
    expect(parsed[0].title).toBe(DEMO_TICKETS[0].title);

    expect(() => parseBackupJson('not json')).toThrow();
    expect(() => parseBackupJson('{"foo":"bar"}')).toThrow();
  });

  it('sanitizes fields safely and strips non-data-url images', () => {
    const clean = sanitizeTicket({
      title: '  午夜巴黎  ',
      category: 'invalid-cat',
      paperTone: 'unknown-tone',
      rating: 99,
      tiltDeg: 50,
      coverImage: 'https://evil.example/tracker.png',
    });

    expect(clean).not.toBeNull();
    expect(clean?.title).toBe('午夜巴黎');
    expect(clean?.category).toBe('cinema');
    expect(clean?.paperTone).toBe('ivory');
    expect(clean?.rating).toBe(5);
    expect(clean?.tiltDeg).toBe(4);
    expect(clean?.coverImage).toBeUndefined();
    expect(sanitizeTicket({ title: '   ' })).toBeNull();
  });

  it('computes accurate archive statistics', () => {
    const stats = computeTicketStats(DEMO_TICKETS);
    expect(stats.total).toBe(8);
    expect(stats.admitted).toBe(6);
    expect(stats.citiesCount).toBe(6);
    expect(stats.byCategory.cinema).toBe(2);
    expect(stats.byCategory.concert).toBe(2);
    expect(stats.byCategory.exhibition).toBe(2);
    expect(stats.byCategory.flight).toBe(1);
    expect(stats.byCategory.transit).toBe(1);
    expect(Number(stats.avgRating)).toBeGreaterThan(4.5);
  });

  it('filters by category/search and sorts properly', () => {
    const exhibitions = filterAndSortTickets(DEMO_TICKETS, 'exhibition', '', 'newest');
    expect(exhibitions).toHaveLength(2);
    expect(exhibitions[0].date >= exhibitions[1].date).toBe(true);

    const searchResult = filterAndSortTickets(DEMO_TICKETS, 'all', '莫奈', 'newest');
    expect(searchResult).toHaveLength(1);
    expect(searchResult[0].id).toBe('demo-exhibition-chichu');

    const oldest = filterAndSortTickets(DEMO_TICKETS, 'all', '', 'oldest');
    expect(oldest[0].date <= oldest[oldest.length - 1].date).toBe(true);
  });

  it('creates valid presets for every ticket archetype', () => {
    const categories: TicketCategory[] = [
      'cinema',
      'concert',
      'exhibition',
      'flight',
      'transit',
    ];
    for (const cat of categories) {
      const preset = createArchetypePreset(cat);
      expect(preset.category).toBe(cat);
      expect(preset.title.length).toBeGreaterThan(0);
      expect(preset.serial.length).toBeGreaterThan(5);
    }
  });
});
