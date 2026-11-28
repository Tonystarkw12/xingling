import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { m, AnimatePresence } from 'framer-motion';
import { otherworldData, type OtherworldChapter } from '../../data/otherworld';
import { useStore, useSettings } from '../../store';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Settings,
  Compass,
  CheckCircle2,
  Terminal,
} from 'lucide-react';
import { sfx } from '../../utils/sfx';
import { prefersReducedMotion } from '../../utils/reader';
import { useReadingProgress } from '../../hooks/useReadingProgress';
import { Reveal } from '../reader/Reveal';
import { OtherworldSettingsModal } from '../reader/OtherworldSettingsModal';
import { OtherworldChapterList } from '../reader/OtherworldChapterList';

export function OtherworldReader() {
  const { chapterIndex } = useParams<{ chapterIndex: string }>();
  const navigate = useNavigate();
  const cIdx = parseInt(chapterIndex ?? '0', 10);
  const totalChapters = otherworldData.chapters.length;

  const validIdx = Math.max(0, Math.min(totalChapters - 1, isNaN(cIdx) ? 0 : cIdx));
  const chapter: OtherworldChapter = otherworldData.chapters[validIdx];

  const { fontSize, theme, lineHeight, indent, serif, effects } = useSettings();
  const { markOtherworldComplete, setOtherworldProgress } = useStore();

  const [showSettings, setShowSettings] = useState(false);
  const [showChapterList, setShowChapterList] = useState(false);

  const { progress, chromeVisible, toast } = useReadingProgress({
    storageKey: 'xingling-otherworld-scroll',
    scrollKey: `chapter-${validIdx}`,
    doneThreshold: 98,
    effects,
    onChapterDone: () => markOtherworldComplete(validIdx),
  });

  const fx = effects && !prefersReducedMotion();

  // Set store progress
  useEffect(() => {
    setOtherworldProgress(validIdx);
  }, [validIdx, setOtherworldProgress]);

  const goToChapter = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= totalChapters) return;
    sfx.playPageTurn();
    navigate(`/otherworld/read/${nextIdx}`);
  };

  const paragraphs = useMemo(() => {
    return chapter.paragraphs.map((p) => p.trim()).filter(Boolean);
  }, [chapter]);

  // Dynamic theme styles
  const themeClass =
    theme === 'sepia'
      ? 'theme-sepia'
      : theme === 'ink'
      ? 'theme-ink'
      : 'theme-space';

  return (
    <div className={`min-h-screen relative transition-colors duration-300 ${themeClass}`}>
      {/* Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-cosmic-900/50 z-50">
        <div
          className="h-full bg-gradient-to-r from-nebula-500 via-star-500 to-aurora-400 transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Floating Header */}
      <header
        className={`fixed top-1 left-0 right-0 z-40 transition-transform duration-300 ${
          chromeVisible ? 'translate-y-0' : '-translate-y-24'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 py-2 flex items-center justify-between backdrop-blur-xl bg-cosmic-900/80 border-b border-cosmic-700/50 rounded-b-2xl shadow-lg">
          <div className="flex items-center gap-2">
            <Link
              to="/otherworld"
              onClick={() => sfx.playClick()}
              className="p-2 rounded-lg hover:bg-cosmic-700/60 text-text-secondary hover:text-text-primary transition-colors"
              aria-label="返回外传目录"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <button
              onClick={() => {
                sfx.playClick();
                setShowChapterList((prev) => !prev);
              }}
              className="text-left px-2.5 py-1 rounded-lg hover:bg-cosmic-700/50 transition-colors"
            >
              <div className="text-[10px] font-mono text-nebula-400 flex items-center gap-1">
                <span>外传 · 第 {chapter.id} / {totalChapters} 章</span>
              </div>
              <div className="text-sm font-bold text-text-primary truncate max-w-[180px] sm:max-w-xs">
                {chapter.title} {chapter.subtitle && `· ${chapter.subtitle}`}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => {
                sfx.playClick();
                setShowSettings((s) => !s);
              }}
              className={`p-2 rounded-lg transition-colors ${
                showSettings
                  ? 'bg-nebula-500/20 text-nebula-300'
                  : 'hover:bg-cosmic-700/60 text-text-secondary hover:text-text-primary'
              }`}
              aria-label="阅读设置"
            >
              <Settings className="w-5 h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-1 font-mono text-xs text-text-secondary px-2">
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        </div>
      </header>

      {/* Chapter Dropdown / Quick Navigator */}
      <AnimatePresence>
        {showChapterList && (
          <OtherworldChapterList
            currentIdx={validIdx}
            onSelect={goToChapter}
            onClose={() => setShowChapterList(false)}
          />
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <OtherworldSettingsModal onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>

      {/* Main Reader Body */}
      <main className="max-w-3xl mx-auto px-5 pt-28 pb-24 relative z-10">
        {/* Chapter Header Card */}
        <div className="text-center mb-12 pb-8 border-b border-cosmic-700/40">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nebula-500/10 border border-nebula-500/20 text-nebula-300 text-xs font-mono mb-4">
            <Compass className="w-3.5 h-3.5" />
            <span>外传 · 第 {chapter.id} 章</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 text-text-primary tracking-tight">
            {chapter.title}
          </h1>

          {chapter.subtitle && (
            <h2 className="text-lg sm:text-xl text-text-secondary font-medium mb-4">
              {chapter.subtitle}
            </h2>
          )}

          <div className="flex items-center justify-center gap-4 text-xs text-text-secondary font-mono">
            <span>{chapter.wordCount} 字</span>
            <span>·</span>
            <span>约 {chapter.readingTimeMinutes} 分钟</span>
          </div>

          {chapter.quote && (
            <div className="mt-6 p-4 rounded-xl bg-cosmic-800/40 border-l-2 border-nebula-400 text-xs text-text-secondary text-left italic">
              {chapter.quote}
            </div>
          )}
        </div>

        {/* Paragraphs with custom styling */}
        <div
          className={`space-y-6 ${serif ? 'font-serif' : 'font-sans'}`}
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: lineHeight,
          }}
        >
          {paragraphs.map((p, pIdx) => {
            // Check if this paragraph is a ship log title like 【航行日志 025】
            if (p.startsWith('【航行日志')) {
              return (
                <div
                  key={pIdx}
                  className="my-6 p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 shadow-md shadow-cyan-950/20 flex items-center gap-2.5 text-cyan-300 font-mono text-sm"
                >
                  <Terminal className="w-4 h-4 text-cyan-400 animate-pulse shrink-0" />
                  <span className="font-bold tracking-wider">{p}</span>
                </div>
              );
            }

            // Check if it's a quote starting with >
            if (p.startsWith('> ')) {
              return (
                <blockquote
                  key={pIdx}
                  className="my-4 p-4 rounded-xl bg-cosmic-800/50 border-l-4 border-nebula-400 text-text-primary/90 italic text-sm"
                >
                  {p.replace(/^>\s*/, '')}
                </blockquote>
              );
            }

            return (
              <Reveal key={pIdx} enabled={fx}>
                <span className={indent ? 'inline-block text-indent-2' : ''}>
                  {p}
                </span>
              </Reveal>
            );
          })}
        </div>

        {/* Chapter Finished Card */}
        <div className="mt-16 pt-8 border-t border-cosmic-700/60 text-center space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-nebula-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>— 本章完结 · 境界彼方 —</span>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-4 pt-4">
            {validIdx > 0 ? (
              <button
                onClick={() => goToChapter(validIdx - 1)}
                className="flex-1 p-4 rounded-xl bg-cosmic-800/60 hover:bg-cosmic-700/70 border border-cosmic-600/40 text-left transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <div className="text-[11px] font-mono text-text-secondary flex items-center gap-1 mb-1">
                  <ChevronLeft className="w-3.5 h-3.5" /> 上一章
                </div>
                <div className="text-sm font-bold text-text-primary truncate">
                  {otherworldData.chapters[validIdx - 1].title}
                </div>
              </button>
            ) : (
              <div className="flex-1" />
            )}

            {validIdx < totalChapters - 1 ? (
              <button
                onClick={() => goToChapter(validIdx + 1)}
                className="flex-1 p-4 rounded-xl bg-gradient-to-r from-nebula-600/80 to-star-600/80 hover:from-nebula-500 hover:to-star-500 border border-nebula-400/40 text-right transition-all hover:scale-[1.02] active:scale-[0.98] text-white shadow-lg shadow-nebula-500/20"
              >
                <div className="text-[11px] font-mono text-nebula-200 flex items-center justify-end gap-1 mb-1">
                  下一章 <ChevronRight className="w-3.5 h-3.5" />
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {otherworldData.chapters[validIdx + 1].title}
                </div>
              </button>
            ) : (
              <button
                onClick={() => {
                  sfx.playClick();
                  navigate('/otherworld');
                }}
                className="flex-1 p-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-right transition-all text-white shadow-lg"
              >
                <div className="text-[11px] font-mono text-emerald-100 flex items-center justify-end gap-1 mb-1">
                  外传完结 <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-sm font-bold text-white truncate">
                  返回外传全景
                </div>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-cosmic-800/90 border border-nebula-400/50 text-nebula-300 text-xs font-medium shadow-2xl backdrop-blur-md flex items-center gap-2"
          >
            <span>{toast}</span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
