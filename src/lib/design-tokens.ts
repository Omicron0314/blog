export const SITE = {
  title: '白令白 · Omicron0314',
  shortTitle: 'Omicron0314',
  subtitle: '技术、文化与日常的个人随笔，保持打字机般的克制与秩序。',
  description: '白令白 (Omicron0314) 的极简个人博客，记录系统折腾、算法工程、历史地理与阅读笔记。',
  author: '白令白',
  handle: 'Omicron0314',
  siteUrl: 'https://blog.omicron0314.com',
  email: 'www@omicron0314.com',
  github: 'https://github.com/Omicron0314',
  x: 'https://x.com/nagisakaoru0314',
  telegram: 'https://t.me/omicron0314',
  rev: 'REV. 1984 / 2026',
  revShort: '1984 / 2026',
} as const;

export const CATEGORIES = {
  tech: { key: 'tech', label: '技术', index: '02' },
  culture: { key: 'culture', label: '文化', index: '03' },
  daily: { key: 'daily', label: '日常', index: '04' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;

export const DESIGN_STORAGE_KEY = 'omicron-design-prefs';

export const DEFAULT_DESIGN_PREFS = {
  theme: 'light',
  palette: 'stitch',
  typo: 'serif',
  texture: 'plain',
  keycap: 'stitch',
  numerals: 'persian',
  motif: 'persian',
  sound: 'off',
} as const;

export type DesignPrefs = {
  theme: 'light' | 'dark';
  palette: 'stitch' | 'isfahan' | 'thangka' | 'blueprint84';
  typo: 'serif' | 'noto-serif' | 'editorial-mix' | 'typewriter-80s';
  texture: 'plain' | 'grid' | 'grain';
  keycap: 'flat' | 'stitch' | 'sa';
  numerals: 'persian' | 'arabic' | 'tibetan';
  motif: 'persian' | 'tibetan' | 'fourpoint';
  sound: 'off' | 'on';
};

export const PALETTE_OPTIONS = [
  { id: 'stitch', label: '丝路青金·原稿', desc: 'Stitch 基准 (#002444 / #FDF9F1 / #B85D3B)' },
  { id: 'isfahan', label: '伊斯法罕松石', desc: '波斯穹顶青 (#0F4C5C / #F8F5EE / #A8581B)' },
  { id: 'thangka', label: '藏地朱砂经卷', desc: '寺院绛朱与矿金 (#6E1E1B / #F6EFE2 / #8C6218)' },
  { id: 'blueprint84', label: '1984 蓝图琥珀', desc: '工程蓝图与 CRT 琥珀 (#1741CC / #F4F5F7 / #C85A17)' },
] as const;

export const TYPO_OPTIONS = [
  { id: 'serif', label: '仿宋古籍 (Stitch)', desc: 'FangSong + Cormorant + Spline Sans Mono' },
  { id: 'noto-serif', label: '思源纯宋', desc: 'Noto Serif SC + Cormorant + Spline Mono' },
  { id: 'editorial-mix', label: '刊物混排', desc: 'Noto Serif SC 标题 + 无衬线正文 + IBM Mono' },
  { id: 'typewriter-80s', label: '80s 打字机', desc: 'IBM Plex Mono 全局等宽排印' },
] as const;
