import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, type CategoryKey } from './design-tokens';

export type BlogPost = CollectionEntry<'blog'>;

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const TIBETAN_DIGITS = ['༠', '༡', '༢', '༣', '༤', '༥', '༦', '༧', '༨', '༩'] as const;

export function toTwoDigitParts(n: number): {
  arabic: string;
  persian: string;
  tibetan: string;
} {
  const padded = String(n).padStart(2, '0');
  const mapDigits = (table: readonly string[]) =>
    padded.replace(/\d/g, (d) => table[Number(d)] ?? d);

  return {
    arabic: padded,
    persian: mapDigits(PERSIAN_DIGITS),
    tibetan: mapDigits(TIBETAN_DIGITS),
  };
}

export function formatDateFull(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function formatDateShort(date: Date): string {
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${m}.${d}`;
}

export function estimateReadingMinutes(markdown: string): number {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#>*_~\-|]/g, ' ');

  const cjkChars = (cleaned.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  const latinWords = cleaned
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const totalUnits = cjkChars + latinWords * 1.4;
  return Math.max(1, Math.round(totalUnits / 350));
}

export function getCategoryLabel(category: CategoryKey): string {
  return CATEGORIES[category]?.label ?? '技术';
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
