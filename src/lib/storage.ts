import { DEMO_TICKETS } from './demoData';
import type {
  AppPreferences,
  DeskTheme,
  Locale,
  PaperTone,
  TicketCategory,
  TicketItem,
} from '../types/ticket';

export const TICKETS_STORAGE_KEY = 'stubfolio_tickets_v1';
export const PREFS_STORAGE_KEY = 'stubfolio_prefs_v1';

const VALID_CATEGORIES = new Set<TicketCategory>([
  'cinema',
  'concert',
  'exhibition',
  'flight',
  'transit',
]);

const VALID_TONES = new Set<PaperTone>([
  'ivory',
  'terracotta',
  'forest',
  'cobalt',
  'amber',
  'charcoal',
  'sage',
  'blush',
]);

const VALID_DESK_THEMES = new Set<DeskTheme>([
  'gallery',
  'midnight',
  'matcha',
  'silver',
]);

export function sanitizeTicket(raw: unknown, index = 0): TicketItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim() : '';
  if (!title) return null;

  const category: TicketCategory = VALID_CATEGORIES.has(obj.category as TicketCategory)
    ? (obj.category as TicketCategory)
    : 'cinema';

  const paperTone: PaperTone = VALID_TONES.has(obj.paperTone as PaperTone)
    ? (obj.paperTone as PaperTone)
    : 'ivory';

  const ratingRaw = typeof obj.rating === 'number' ? obj.rating : 5;
  const rating = Math.min(5, Math.max(1, Math.round(ratingRaw)));

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : `stub-${Date.now()}-${index}`,
    category,
    paperTone,
    title,
    subtitle: typeof obj.subtitle === 'string' ? obj.subtitle : '',
    venue: typeof obj.venue === 'string' ? obj.venue : '',
    city: typeof obj.city === 'string' ? obj.city : '',
    date:
      typeof obj.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.date)
        ? obj.date
        : new Date().toISOString().slice(0, 10),
    time: typeof obj.time === 'string' ? obj.time : '19:30',
    seat: typeof obj.seat === 'string' ? obj.seat : '',
    badge: typeof obj.badge === 'string' ? obj.badge : 'ADMIT ONE',
    price: typeof obj.price === 'string' ? obj.price : '',
    serial:
      typeof obj.serial === 'string' && obj.serial.trim()
        ? obj.serial.trim()
        : `SF-2026-${String(index + 1).padStart(4, '0')}`,
    originCode: typeof obj.originCode === 'string' ? obj.originCode : undefined,
    originName: typeof obj.originName === 'string' ? obj.originName : undefined,
    destinationCode:
      typeof obj.destinationCode === 'string' ? obj.destinationCode : undefined,
    destinationName:
      typeof obj.destinationName === 'string' ? obj.destinationName : undefined,
    carrierCode: typeof obj.carrierCode === 'string' ? obj.carrierCode : undefined,
    torn: Boolean(obj.torn),
    stampText:
      typeof obj.stampText === 'string' && obj.stampText.trim()
        ? obj.stampText
        : '已检票 ADMITTED',
    rating,
    companion: typeof obj.companion === 'string' ? obj.companion : '',
    note: typeof obj.note === 'string' ? obj.note : '',
    coverImage:
      typeof obj.coverImage === 'string' && obj.coverImage.startsWith('data:image/')
        ? obj.coverImage
        : undefined,
    tiltDeg:
      typeof obj.tiltDeg === 'number' && Number.isFinite(obj.tiltDeg)
        ? Math.max(-4, Math.min(4, obj.tiltDeg))
        : ((index % 2 === 0 ? -1 : 1) * 1.2),
    createdAt:
      typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt)
        ? obj.createdAt
        : Date.now() - index * 1000,
  };
}

export function loadTickets(): TicketItem[] {
  try {
    const raw = window.localStorage.getItem(TICKETS_STORAGE_KEY);
    if (raw === null) return DEMO_TICKETS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEMO_TICKETS;
    return parsed
      .map((item, idx) => sanitizeTicket(item, idx))
      .filter((item): item is TicketItem => item !== null);
  } catch {
    return DEMO_TICKETS;
  }
}

export function saveTickets(tickets: TicketItem[]): void {
  try {
    window.localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
  } catch {
    // Gracefully handle quota errors without crashing UI
  }
}

export function loadPreferences(): AppPreferences {
  const defaults: AppPreferences = {
    deskTheme: 'gallery',
    locale: 'zh',
    soundEnabled: true,
  };
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      deskTheme: VALID_DESK_THEMES.has(parsed.deskTheme as DeskTheme)
        ? (parsed.deskTheme as DeskTheme)
        : defaults.deskTheme,
      locale: parsed.locale === 'en' ? ('en' as Locale) : 'zh',
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : defaults.soundEnabled,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage failures
  }
}

export function serializeBackupJson(tickets: TicketItem[]): string {
  return JSON.stringify(
    {
      app: 'stubfolio',
      version: 1,
      exportedAt: new Date().toISOString(),
      tickets,
    },
    null,
    2
  );
}

export function parseBackupJson(jsonText: string): TicketItem[] {
  const parsed = JSON.parse(jsonText);
  const rawList = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.tickets)
      ? parsed.tickets
      : null;

  if (!rawList) {
    throw new Error('Invalid Stubfolio JSON archive');
  }

  const sanitized = rawList
    .map((item: unknown, idx: number) => sanitizeTicket(item, idx))
    .filter((item: TicketItem | null): item is TicketItem => item !== null);

  if (sanitized.length === 0 && rawList.length > 0) {
    throw new Error('No valid ticket records found');
  }

  return sanitized;
}

export interface TicketStats {
  total: number;
  admitted: number;
  citiesCount: number;
  avgRating: string;
  byCategory: Record<TicketCategory, number>;
}

export function computeTicketStats(tickets: TicketItem[]): TicketStats {
  const byCategory: Record<TicketCategory, number> = {
    cinema: 0,
    concert: 0,
    exhibition: 0,
    flight: 0,
    transit: 0,
  };
  const cities = new Set<string>();
  let admitted = 0;
  let ratingSum = 0;

  for (const t of tickets) {
    byCategory[t.category] += 1;
    if (t.torn) admitted += 1;
    if (t.city.trim()) cities.add(t.city.trim());
    ratingSum += t.rating;
  }

  return {
    total: tickets.length,
    admitted,
    citiesCount: cities.size,
    avgRating: tickets.length > 0 ? (ratingSum / tickets.length).toFixed(1) : '—',
    byCategory,
  };
}

export type SortOrder = 'newest' | 'oldest' | 'rating';

export function filterAndSortTickets(
  tickets: TicketItem[],
  category: TicketCategory | 'all',
  query: string,
  sortOrder: SortOrder
): TicketItem[] {
  const q = query.trim().toLowerCase();
  const filtered = tickets.filter((t) => {
    if (category !== 'all' && t.category !== category) return false;
    if (!q) return true;
    const haystack = [
      t.title,
      t.subtitle,
      t.venue,
      t.city,
      t.badge,
      t.seat,
      t.note,
      t.companion,
      t.originCode ?? '',
      t.destinationCode ?? '',
      t.carrierCode ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return [...filtered].sort((a, b) => {
    if (sortOrder === 'rating') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.date.localeCompare(a.date);
    }
    if (sortOrder === 'oldest') {
      return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
    }
    return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
  });
}
