export type TicketCategory =
  | 'cinema'
  | 'concert'
  | 'exhibition'
  | 'flight'
  | 'transit';

export type PaperTone =
  | 'ivory'
  | 'terracotta'
  | 'forest'
  | 'cobalt'
  | 'amber'
  | 'charcoal'
  | 'sage'
  | 'blush';

export type DeskTheme = 'gallery' | 'midnight' | 'matcha' | 'silver';

export type ViewMode = 'flatlay' | 'grid' | 'poster';

export type Locale = 'zh' | 'en';

export type PosterRatio = '3:4' | '9:16' | '1:1';

export type PosterLayout = 'flatlay' | 'grid' | 'filmstrip';

export type PosterBackdrop = 'cotton' | 'velvet' | 'matcha' | 'kraft';

export interface TicketItem {
  id: string;
  category: TicketCategory;
  paperTone: PaperTone;
  title: string;
  subtitle: string;
  venue: string;
  city: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  seat: string;
  badge: string; // e.g. IMAX 4K, LIVE ACOUSTIC, TIMED ENTRY, ECONOMY, 1-DAY PASS
  price: string; // e.g. ¥88, FREE, ¥1,680
  serial: string; // e.g. SF-2611-0809
  // Optional route fields for flight / transit
  originCode?: string;
  originName?: string;
  destinationCode?: string;
  destinationName?: string;
  carrierCode?: string; // e.g. JL 894 or G7307
  // Tactile / keepsake metadata
  torn: boolean;
  stampText: string;
  rating: number; // 1..5
  companion: string;
  note: string;
  coverImage?: string; // optional base64 JPEG data URL
  tiltDeg: number; // deterministic organic desk angle
  createdAt: number;
}

export interface PosterConfig {
  ratio: PosterRatio;
  layout: PosterLayout;
  backdrop: PosterBackdrop;
  title: string;
  subtitle: string;
  signature: string;
  showStats: boolean;
  selectedIds: string[]; // empty means all tickets (up to layout max)
}

export interface AppPreferences {
  deskTheme: DeskTheme;
  locale: Locale;
  soundEnabled: boolean;
}
