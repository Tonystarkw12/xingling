import { useEffect, useRef, useState } from 'react';
import { sfx } from '../utils/sfx';
import { readScrollMap, saveScrollPosition } from '../utils/reader';

interface ReadingProgressOptions {
  /** sessionStorage key holding the scroll-position map */
  storageKey: string;
  /** per-chapter key inside that map */
  scrollKey: string;
  /** progress percentage that fires the "本章完" milestone toast */
  doneThreshold: number;
  /** visual-effects toggle — gates milestone toasts */
  effects: boolean;
  /** extra side-effect when the chapter-done milestone is reached */
  onChapterDone?: () => void;
}

/**
 * Shared reader chrome state: reading progress, auto-hide chrome on scroll,
 * milestone toasts, and per-chapter scroll-position memory.
 */
export function useReadingProgress({
  storageKey, scrollKey, doneThreshold, effects, onChapterDone,
}: ReadingProgressOptions) {
  const [progress, setProgress] = useState(0);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);
  const milestones = useRef({ half: false, done: false });
  // Keep the completion callback fresh without re-subscribing the scroll listener.
  const onDoneRef = useRef(onChapterDone);
  useEffect(() => {
    onDoneRef.current = onChapterDone;
  }, [onChapterDone]);

  // Scroll tracking, milestones, and auto-hide header
  useEffect(() => {
    milestones.current = { half: false, done: false };
    let lastY = window.scrollY;
    const fxOn = effects && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showToast = (msg: string) => {
      setToast(msg);
      sfx.playChime();
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 1800);
    };

    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      const pct = h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0;
      setProgress(pct);
      setChromeVisible(y < 120 || y < lastY);
      lastY = y;

      if (fxOn) {
        if (pct >= 50 && !milestones.current.half) {
          milestones.current.half = true;
          showToast('✦ 已过半');
        }
        if (pct >= doneThreshold && !milestones.current.done) {
          milestones.current.done = true;
          showToast('✦ 本章完');
          onDoneRef.current?.();
        }
      }

      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => {
        saveScrollPosition(storageKey, scrollKey, y);
      }, 300);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(saveTimer.current);
      window.clearTimeout(toastTimer.current);
    };
  }, [storageKey, scrollKey, doneThreshold, effects]);

  // Restore saved scroll position after mounting a chapter
  useEffect(() => {
    const saved = readScrollMap(storageKey)[scrollKey] ?? 0;
    const timer = setTimeout(() => {
      window.scrollTo({ top: saved > 100 ? saved : 0 });
    }, 80);
    return () => clearTimeout(timer);
  }, [storageKey, scrollKey]);

  return { progress, chromeVisible, toast };
}
