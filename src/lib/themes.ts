import type { DeskTheme, PaperTone, PosterBackdrop } from '../types/ticket';

export interface PaperPalette {
  id: PaperTone;
  labelZh: string;
  labelEn: string;
  bg: string;
  bgSecondary: string;
  ink: string;
  inkMuted: string;
  accent: string;
  border: string;
  stamp: string;
  isDark: boolean;
}

export const PAPER_PALETTES: Record<PaperTone, PaperPalette> = {
  ivory: {
    id: 'ivory',
    labelZh: '象牙特种纸',
    labelEn: 'Archival Ivory',
    bg: '#FBF8F1',
    bgSecondary: '#F2ECE0',
    ink: '#1E1B18',
    inkMuted: '#6D655C',
    accent: '#A85136',
    border: '#E2D9C9',
    stamp: '#B44332',
    isDark: false,
  },
  terracotta: {
    id: 'terracotta',
    labelZh: '复古砖红',
    labelEn: 'Terracotta',
    bg: '#B8543E',
    bgSecondary: '#A44733',
    ink: '#FDF7F0',
    inkMuted: '#F3D5C8',
    accent: '#F7D59C',
    border: '#CE6F59',
    stamp: '#FBE5BC',
    isDark: true,
  },
  forest: {
    id: 'forest',
    labelZh: '松林墨绿',
    labelEn: 'Pine Archive',
    bg: '#243B31',
    bgSecondary: '#1C3027',
    ink: '#F4F1E8',
    inkMuted: '#B8C8BE',
    accent: '#D8B372',
    border: '#375447',
    stamp: '#E2BE7C',
    isDark: true,
  },
  cobalt: {
    id: 'cobalt',
    labelZh: '美术馆藏蓝',
    labelEn: 'Gallery Cobalt',
    bg: '#233B63',
    bgSecondary: '#1B2F52',
    ink: '#F6F7FA',
    inkMuted: '#BAC8DF',
    accent: '#E6B87A',
    border: '#365280',
    stamp: '#F0C88F',
    isDark: true,
  },
  amber: {
    id: 'amber',
    labelZh: '胶片暖金',
    labelEn: 'Cinema Ochre',
    bg: '#F3E3C3',
    bgSecondary: '#EAD5AC',
    ink: '#2A2116',
    inkMuted: '#6F5B40',
    accent: '#A34329',
    border: '#DFC79A',
    stamp: '#A83828',
    isDark: false,
  },
  charcoal: {
    id: 'charcoal',
    labelZh: '黑胶烫金',
    labelEn: 'Vinyl Noir',
    bg: '#1E1D1B',
    bgSecondary: '#151412',
    ink: '#F4EFE6',
    inkMuted: '#ADA496',
    accent: '#DCA85E',
    border: '#35322D',
    stamp: '#E2AF64',
    isDark: true,
  },
  sage: {
    id: 'sage',
    labelZh: '青瓷薄绿',
    labelEn: 'Celadon Sage',
    bg: '#DCE5DB',
    bgSecondary: '#CFDACC',
    ink: '#1E2A22',
    inkMuted: '#57685C',
    accent: '#2D5E47',
    border: '#C1CEBF',
    stamp: '#A84232',
    isDark: false,
  },
  blush: {
    id: 'blush',
    labelZh: '樱雾粉纸',
    labelEn: 'Sakura Mist',
    bg: '#F4E4E2',
    bgSecondary: '#EBD6D3',
    ink: '#2E1E20',
    inkMuted: '#785B5F',
    accent: '#9E3E4B',
    border: '#E1C7C4',
    stamp: '#A63A48',
    isDark: false,
  },
};

export const PAPER_TONE_ORDER: PaperTone[] = [
  'ivory',
  'charcoal',
  'terracotta',
  'forest',
  'amber',
  'cobalt',
  'sage',
  'blush',
];

export interface DeskThemeConfig {
  id: DeskTheme;
  labelZh: string;
  labelEn: string;
  swatch: string;
  bg: string;
  isDark: boolean;
}

export const DESK_THEMES: Record<DeskTheme, DeskThemeConfig> = {
  gallery: {
    id: 'gallery',
    labelZh: '美术馆暖白',
    labelEn: 'Gallery Paper',
    swatch: '#F5F1E8',
    bg: '#F5F1E8',
    isDark: false,
  },
  midnight: {
    id: 'midnight',
    labelZh: '深夜放映厅',
    labelEn: 'Midnight Cinema',
    swatch: '#161514',
    bg: '#141312',
    isDark: true,
  },
  matcha: {
    id: 'matcha',
    labelZh: '京都抹茶垫',
    labelEn: 'Matcha Linen',
    swatch: '#E5ECE2',
    bg: '#E8EEE5',
    isDark: false,
  },
  silver: {
    id: 'silver',
    labelZh: '银盐暗房灰',
    labelEn: 'Silver Halide',
    swatch: '#E4E7E9',
    bg: '#E8EBEC',
    isDark: false,
  },
};

export interface PosterBackdropConfig {
  id: PosterBackdrop;
  labelZh: string;
  labelEn: string;
  bg: string;
  bgEnd: string;
  ink: string;
  inkMuted: string;
  rule: string;
  accent: string;
}

export const POSTER_BACKDROPS: Record<PosterBackdrop, PosterBackdropConfig> = {
  cotton: {
    id: 'cotton',
    labelZh: '美术馆棉纸',
    labelEn: 'Cotton Paper',
    bg: '#F6F2E9',
    bgEnd: '#EDE6D8',
    ink: '#1E1B18',
    inkMuted: '#766D62',
    rule: '#DCD2C1',
    accent: '#A85136',
  },
  velvet: {
    id: 'velvet',
    labelZh: '深夜丝绒黑',
    labelEn: 'Midnight Velvet',
    bg: '#161514',
    bgEnd: '#0E0D0C',
    ink: '#F4EFE6',
    inkMuted: '#9F9689',
    rule: '#2F2C27',
    accent: '#DCA85E',
  },
  matcha: {
    id: 'matcha',
    labelZh: '抹茶亚麻垫',
    labelEn: 'Matcha Linen',
    bg: '#E7EDE4',
    bgEnd: '#DAE4D6',
    ink: '#1E2A22',
    inkMuted: '#5D6E61',
    rule: '#C6D4C2',
    accent: '#9E4635',
  },
  kraft: {
    id: 'kraft',
    labelZh: '复古牛皮纸',
    labelEn: 'Archival Kraft',
    bg: '#DFD2BC',
    bgEnd: '#D1C0A5',
    ink: '#292017',
    inkMuted: '#6A5844',
    rule: '#BEA98D',
    accent: '#8D3624',
  },
};
