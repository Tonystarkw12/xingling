import type { ReaderTheme } from '../store';

// Reader theme options shared by all readers.
export const READER_THEMES: { label: string; value: ReaderTheme; dot: string; ring: string }[] = [
  { label: '深空', value: 'space', dot: '#0a0e27', ring: '#a78bfa' },
  { label: '纸墨', value: 'sepia', dot: '#efe3c6', ring: '#8a7a63' },
  { label: '纯黑', value: 'ink', dot: '#000000', ring: '#c8cdd8' },
];

export const LINE_HEIGHTS = [
  { label: '紧凑', value: 1.8 },
  { label: '标准', value: 2.05 },
  { label: '宽松', value: 2.3 },
];

export function readScrollMap(storageKey: string): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey) || '{}');
  } catch {
    return {};
  }
}

export function saveScrollPosition(storageKey: string, key: string, y: number): void {
  try {
    const map = readScrollMap(storageKey);
    map[key] = y;
    sessionStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    /* storage unavailable */
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
