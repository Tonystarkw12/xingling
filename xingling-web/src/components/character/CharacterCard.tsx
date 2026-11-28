import { m } from 'framer-motion';
import type { Character } from '../../data/characters';
import { SpotlightCard } from '../ui/SpotlightCard';
import { sfx } from '../../utils/sfx';

const RACE_SPOTLIGHTS: Record<string, string> = {
  '安吉拉': 'rgba(250, 204, 21, 0.25)', // Gold
  '卡普拉': 'rgba(244, 114, 182, 0.25)', // Pink
  '泰坦': 'rgba(249, 115, 22, 0.25)',   // Orange
  '精灵': 'rgba(52, 211, 153, 0.25)',   // Emerald
  '人类': 'rgba(96, 165, 250, 0.25)',   // Sky
};

// Card in the character grid; opens the detail modal on click.
export function CharacterCard({ char, idx, onSelect }: { char: Character; idx: number; onSelect: (name: string) => void }) {
  const spotlight = RACE_SPOTLIGHTS[char.race] || 'rgba(167, 139, 250, 0.22)';
  return (
    <m.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.02 }}
      onClick={() => {
        sfx.playCardSelect();
        onSelect(char.name);
      }}
      className="cursor-pointer"
    >
      <SpotlightCard
        spotlightColor={spotlight}
        className="p-5 h-full flex flex-col justify-between border-cosmic-600/40 hover:border-nebula-400/50"
      >
        <div>
          <div className="flex items-center gap-3.5 mb-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-nebula-500 to-star-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-md shadow-nebula-500/20">
              {char.name[0]}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-text-primary truncate">
                {char.name}
              </h3>
              <p className="text-xs text-nebula-400 font-medium">
                {char.race} · {char.role}
              </p>
            </div>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed line-clamp-2">
            {char.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-cosmic-700/40">
          {char.isSideStory && (
            <span className="px-2 py-0.5 rounded-full bg-nebula-500/20 text-nebula-300 text-[11px] font-mono border border-nebula-500/30">
              外传 · 境界彼方
            </span>
          )}
          {char.volumes.filter((v) => v > 0).slice(0, 5).map((v) => (
            <span
              key={v}
              className="px-2 py-0.5 rounded-full bg-cosmic-700/60 text-text-secondary text-[11px] font-mono border border-cosmic-600/30"
            >
              第{v}卷
            </span>
          ))}
          {char.volumes.length > 5 && (
            <span className="text-[11px] text-text-secondary self-center">
              +{char.volumes.length - 5}
            </span>
          )}
        </div>
      </SpotlightCard>
    </m.div>
  );
}
