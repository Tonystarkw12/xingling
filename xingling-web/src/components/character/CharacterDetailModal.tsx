import { m, AnimatePresence } from 'framer-motion';
import { X, Zap, Heart } from 'lucide-react';
import type { Character } from '../../data/characters';
import { DecryptedText } from '../ui/DecryptedText';
import { sfx } from '../../utils/sfx';

interface Props {
  character: Character | null;
  onClose: () => void;
}

// Detail modal shown when a character card is clicked.
export function CharacterDetailModal({ character, onClose }: Props) {
  const selected = character;
  return (
    <AnimatePresence>
      {selected && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          onClick={() => {
            sfx.playClick();
            onClose();
          }}
        >
          <m.div
            initial={{ scale: 0.92, y: 15 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 15 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-cosmic-800/95 rounded-2xl border border-cosmic-600/60 max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-nebula-500 to-star-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0 shadow-lg shadow-nebula-500/25">
                  {selected.name[0]}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                    <span>{selected.name}</span>
                    {selected.alias && (
                      <span className="text-sm text-text-secondary font-normal">
                        ({selected.alias})
                      </span>
                    )}
                  </h2>
                  <div className="text-sm text-nebula-400 font-medium">
                    <DecryptedText
                      text={`${selected.race} · ${selected.role}`}
                      speed={30}
                      maxIterations={6}
                      animateOn="mount"
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  sfx.playClick();
                  onClose();
                }}
                className="p-1.5 rounded-xl bg-cosmic-700/50 hover:bg-cosmic-700 text-text-secondary hover:text-text-primary transition-colors"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-text-primary/95 leading-relaxed mb-4 text-sm md:text-base">
              {selected.description}
            </p>

            {selected.abilities && (
              <div className="flex items-center gap-2.5 mb-4 p-3.5 rounded-xl bg-cosmic-700/40 border border-cosmic-600/30">
                <Zap className="w-4 h-4 text-nebula-400 flex-shrink-0 animate-pulse" />
                <span className="text-xs text-nebula-400 font-bold uppercase tracking-wider">
                  权能:
                </span>
                <span className="text-xs text-text-primary font-medium">
                  {selected.abilities}
                </span>
              </div>
            )}

            {selected.relationships && selected.relationships.length > 0 && (
              <div className="flex items-start gap-2.5 mb-4 p-3.5 rounded-xl bg-cosmic-700/40 border border-cosmic-600/30">
                <Heart className="w-4 h-4 text-aurora-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-xs text-aurora-400 font-bold uppercase tracking-wider">
                    人物羁绊:
                  </span>
                  <ul className="text-xs text-text-secondary mt-1.5 space-y-1">
                    {selected.relationships.map((rel) => (
                      <li key={rel} className="leading-relaxed">
                        · {rel}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-cosmic-700/50">
              <span className="text-xs text-text-secondary font-medium">登场卷轴:</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selected.volumes.map((v) => (
                  <span
                    key={v}
                    className="px-2.5 py-0.5 rounded-full bg-cosmic-700/80 text-text-secondary text-xs font-mono border border-cosmic-600/40"
                  >
                    第{v}卷
                  </span>
                ))}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
