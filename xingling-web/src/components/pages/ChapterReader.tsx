import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { volumes } from '../../data/novel';
import { useStore, useSettings } from '../../store';
import { ArrowLeft, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { sfx } from '../../utils/sfx';
import { prefersReducedMotion } from '../../utils/reader';
import { useReadingProgress } from '../../hooks/useReadingProgress';
import { Reveal } from '../reader/Reveal';
import { ReaderSettingsPanel } from '../reader/ReaderSettingsPanel';

export function ChapterReader() {
  const { volumeIndex, chapterIndex } = useParams<{ volumeIndex: string; chapterIndex: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const vIdx = parseInt(volumeIndex!, 10);
  const cIdx = parseInt(chapterIndex!, 10);
  const { markComplete } = useStore();
  const { fontSize, theme, lineHeight, indent, serif, effects } = useSettings();
  const [showSettings, setShowSettings] = useState(false);

  const { progress, chromeVisible, toast } = useReadingProgress({
    storageKey: 'xingling-scroll',
    scrollKey: `${vIdx}-${cIdx}`,
    doneThreshold: 99,
    effects,
  });

  const volume = volumes[vIdx];
  const chapter = volume?.chapters[cIdx];
  // Direction of the chapter transition: 1 next, -1 prev, 0 none.
  const dir = (location.state as { dir?: number } | null)?.dir ?? 0;
  const fx = effects && !prefersReducedMotion();

  useEffect(() => {
    useStore.getState().setProgress(vIdx, cIdx);
  }, [vIdx, cIdx]);

  // Mark as complete when navigating away
  useEffect(() => {
    return () => {
      markComplete(vIdx, cIdx);
    };
  }, [vIdx, cIdx, markComplete]);

  const hasNext = volume && cIdx < volume.chapters.length - 1;
  const hasPrev = cIdx > 0;
  const nextChapter = volume && hasNext ? volume.chapters[cIdx + 1] : null;
  const prevChapter = hasPrev ? volume!.chapters[cIdx - 1] : null;

  function gotoChapter(c: number, d: number) {
    if (fx) {
      window.dispatchEvent(new CustomEvent('xingling:warp'));
      sfx.playWarp();
    } else {
      sfx.playPageTurn();
    }
    navigate(`/read/${vIdx}/${c}`, { state: { dir: d } });
  }

  function onArticleClick(e: React.MouseEvent) {
    if (!fx) return;
    if ((e.target as HTMLElement).closest('a,button,input')) return;
    sfx.playClick();
    window.dispatchEvent(new CustomEvent('xingling:burst', { detail: { x: e.clientX, y: e.clientY } }));
  }

  // Keyboard: ←/→ switch chapters, Esc closes settings
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSettings(false);
        return;
      }
      if (showSettings) return;
      if (e.key === 'ArrowRight' && volume && cIdx < volume.chapters.length - 1) gotoChapter(cIdx + 1, 1);
      if (e.key === 'ArrowLeft' && cIdx > 0) gotoChapter(cIdx - 1, -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSettings, vIdx, cIdx, volume, navigate, effects]);

  const formattedContent = useMemo(() => {
    if (!chapter) return [];
    return chapter.content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line)
      .map((line, i) => {
        if (line.startsWith('# ') || line.startsWith('## ')) return null;
        return (
          <Reveal key={i} enabled={fx}>
            {line}
          </Reveal>
        );
      });
  }, [chapter, fx]);

  if (!chapter || !volume) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary">章节未找到</p>
      </div>
    );
  }

  return (
    <div
      className="reader-shell"
      data-theme={theme}
      data-indent={indent}
      data-font={serif ? 'serif' : 'sans'}
      data-effects={effects}
    >
      {/* Reading progress with comet head */}
      <div className={`reader-progress ${progress > 1 ? 'reader-progress-lit' : ''}`} style={{ width: `${progress}%` }} />

      {/* Milestone toast */}
      <div className="reader-toast-wrap">
        {toast && <div className="reader-toast">{toast}</div>}
      </div>

      {/* Top bar — hides on scroll down, returns on scroll up */}
      <div
        className={`reader-topbar sticky top-0 z-50 backdrop-blur-md transition-transform duration-300 ${
          chromeVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/volumes"
              onClick={() => sfx.playClick()}
              className="reader-iconbtn p-2 rounded-lg transition-colors hover:scale-105 active:scale-95"
              aria-label="返回目录"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="min-w-0">
              <p className="text-sm reader-accent truncate font-medium">《{volume.title}》</p>
              <p className="text-xs reader-muted truncate">{chapter.title}</p>
            </div>
          </div>
          <div className="relative shrink-0">
            <button
              onClick={() => {
                sfx.playClick();
                setShowSettings(!showSettings);
              }}
              className="reader-iconbtn p-2 rounded-lg transition-colors hover:scale-105 active:scale-95"
              aria-label="阅读设置"
            >
              <Settings className="w-5 h-5" />
            </button>
            {showSettings && <ReaderSettingsPanel />}
          </div>
        </div>
      </div>

      {/* Chapter Content */}
      <m.article
        key={`${vIdx}-${cIdx}`}
        initial={{ opacity: 0, y: dir ? 0 : 20, x: dir * 32 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        transition={{ duration: 0.5 }}
        onClick={onArticleClick}
        className="reader-article max-w-3xl mx-auto px-5 md:px-6 py-12"
        style={{ fontSize: `${fontSize}px`, lineHeight }}
      >
        <header
          className="text-center mb-12 pb-6 border-b"
          style={{ borderColor: 'var(--r-border)' }}
        >
          <p className="reader-muted text-sm mb-3">《{volume.title}》</p>
          <m.h1
            initial={{ opacity: 0, letterSpacing: '0.35em' }}
            animate={{ opacity: 1, letterSpacing: '0.02em' }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="text-2xl md:text-3xl font-bold reader-text"
          >
            {chapter.title}
          </m.h1>
          <div className="reader-accent reader-divider mt-4 text-sm tracking-[0.5em]">
            <span>✦</span>
            <span>✦</span>
            <span>✦</span>
          </div>
        </header>
        <div className="reader-body">{formattedContent}</div>

        {/* End-of-chapter continue card */}
        {nextChapter && (
          <button
            onMouseEnter={() => sfx.playHover()}
            onClick={() => gotoChapter(cIdx + 1, 1)}
            className="reader-btn reader-endcard block w-full text-center rounded-2xl py-5 mt-12 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] border"
            style={{ borderColor: 'var(--r-border)' }}
          >
            <span className="reader-muted text-xs block mb-1.5 font-medium tracking-wide">
              ✦ 本章已阅 · 点击继续下篇 ✦
            </span>
            <span className="reader-accent text-base font-bold flex items-center justify-center gap-1.5">
              <span>{nextChapter.title}</span>
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        )}
      </m.article>

      {/* Navigation Footer */}
      <div
        className="max-w-3xl mx-auto px-5 md:px-6 pb-16 flex items-center justify-between border-t pt-8"
        style={{ borderColor: 'var(--r-border)' }}
      >
        {prevChapter ? (
          <button
            onMouseEnter={() => sfx.playHover()}
            onClick={() => gotoChapter(cIdx - 1, -1)}
            className="reader-btn flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm font-medium">上一章</span>
          </button>
        ) : (
          <div />
        )}

        <Link
          to="/volumes"
          onMouseEnter={() => sfx.playHover()}
          onClick={() => sfx.playClick()}
          className="text-sm font-medium px-4 py-2.5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ color: 'var(--r-accent)', background: 'var(--r-btn)' }}
        >
          返回卷列表
        </Link>

        {nextChapter ? (
          <button
            onMouseEnter={() => sfx.playHover()}
            onClick={() => gotoChapter(cIdx + 1, 1)}
            className="reader-btn flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <span className="text-sm font-medium">下一章</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
