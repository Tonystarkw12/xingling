import { m } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { otherworldData } from '../../data/otherworld';
import { useStore } from '../../store';

interface Props {
  currentIdx: number;
  onSelect: (idx: number) => void;
  onClose: () => void;
}

// Quick chapter navigator dropdown for the otherworld (境界彼方) reader.
export function OtherworldChapterList({ currentIdx, onSelect, onClose }: Props) {
  const { completedOtherworldChapters } = useStore();

  return (
    <m.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="fixed top-16 left-4 right-4 sm:left-auto sm:right-auto sm:max-w-md mx-auto z-40 p-4 rounded-2xl bg-cosmic-900/95 border border-cosmic-600/60 backdrop-blur-2xl shadow-2xl space-y-2 max-h-[75vh] overflow-y-auto"
    >
      <div className="flex items-center justify-between pb-2 border-b border-cosmic-700/60 text-xs font-bold text-text-secondary">
        <span>《境界彼方》全部章节</span>
        <button
          onClick={onClose}
          className="text-text-secondary hover:text-text-primary px-1"
        >
          ✕
        </button>
      </div>
      {otherworldData.chapters.map((c, idx) => {
        const isCurrent = idx === currentIdx;
        const isDone = completedOtherworldChapters.includes(idx);
        return (
          <button
            key={c.id}
            onClick={() => {
              onClose();
              onSelect(idx);
            }}
            className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between ${
              isCurrent
                ? 'bg-nebula-500/25 border border-nebula-400/50 text-white font-bold'
                : 'hover:bg-cosmic-700/50 text-text-secondary hover:text-text-primary'
            }`}
          >
            <div className="truncate mr-2">
              <span className="font-mono text-xs mr-2 text-nebula-400">0{c.id}</span>
              <span className="text-sm">{c.title} {c.subtitle && `· ${c.subtitle}`}</span>
            </div>
            {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          </button>
        );
      })}
    </m.div>
  );
}
