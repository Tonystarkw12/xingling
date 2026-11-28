import { useState } from 'react';
import { Link } from 'react-router-dom';
import { characters, races } from '../../data/characters';
import { ArrowLeft } from 'lucide-react';
import { ShinyText } from '../ui/ShinyText';
import { sfx } from '../../utils/sfx';
import { CharacterCard } from '../character/CharacterCard';
import { CharacterDetailModal } from '../character/CharacterDetailModal';

export function CharacterBook() {
  const [selectedRace, setSelectedRace] = useState<string | null>(null);
  const [novelFilter, setNovelFilter] = useState<'all' | 'main' | 'otherworld'>('all');
  const [selectedChar, setSelectedChar] = useState<string | null>(null);

  const filtered = characters
    .filter((c) => {
      if (novelFilter === 'main' && c.isSideStory) return false;
      if (novelFilter === 'otherworld' && !c.isSideStory) return false;
      if (selectedRace && c.race !== selectedRace) return false;
      return true;
    });

  const selected = characters.find((character) => character.name === selectedChar) ?? null;

  return (
    <div className="min-h-screen px-4 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          to="/"
          onClick={() => sfx.playClick()}
          className="p-2.5 rounded-xl bg-cosmic-700/50 hover:bg-cosmic-600/60 border border-cosmic-600/40 text-text-primary transition-all hover:scale-105 active:scale-95"
          aria-label="返回首页"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-2">
            <ShinyText text="人物图鉴" speed={6} />
            <span className="text-xs font-mono font-normal text-star-400 px-2.5 py-0.5 rounded-full bg-star-500/10 border border-star-500/20">
              {characters.length} CHARACTERS
            </span>
          </h1>
          <p className="text-text-secondary text-sm mt-0.5">
            探索星灵世界中的众生相 · 四大种族与千年来交织的命运
          </p>
        </div>
      </div>

            {/* Novel Source Switcher */}
      <div className="flex items-center gap-2 mb-4 p-1 rounded-2xl bg-cosmic-800/60 border border-cosmic-600/40 w-fit">
        <button
          onClick={() => {
            sfx.playClick();
            setNovelFilter('all');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            novelFilter === 'all'
              ? 'bg-nebula-500 text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          全部角色 ({characters.length})
        </button>
        <button
          onClick={() => {
            sfx.playClick();
            setNovelFilter('main');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            novelFilter === 'main'
              ? 'bg-nebula-500 text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          正传 (16卷)
        </button>
        <button
          onClick={() => {
            sfx.playClick();
            setNovelFilter('otherworld');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            novelFilter === 'otherworld'
              ? 'bg-gradient-to-r from-nebula-500 to-star-500 text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <span>外传 · 境界彼方</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/20">6</span>
        </button>
      </div>
      {/* Race Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => {
            sfx.playClick();
            setSelectedRace(null);
          }}
          className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
            !selectedRace
              ? 'bg-gradient-to-r from-nebula-500 to-star-500 text-white shadow-md shadow-nebula-500/30 scale-105'
              : 'bg-cosmic-700/50 text-text-secondary hover:bg-cosmic-600/60 hover:text-text-primary border border-cosmic-600/40'
          }`}
        >
          全部 ({characters.length})
        </button>
        {races.map((race) => {
          const count = characters.filter((c) => c.race === race.name).length;
          if (count === 0) return null;
          const isSelected = selectedRace === race.name;
          return (
            <button
              key={race.name}
              onClick={() => {
                sfx.playClick();
                setSelectedRace(race.name);
              }}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
                isSelected
                  ? 'bg-nebula-500 text-white shadow-md shadow-nebula-500/30 scale-105'
                  : 'bg-cosmic-700/50 text-text-secondary hover:bg-cosmic-600/60 hover:text-text-primary border border-cosmic-600/40'
              }`}
            >
              {race.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Character Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((char, idx) => (
          <CharacterCard
            key={char.name}
            char={char}
            idx={idx}
            onSelect={setSelectedChar}
          />
        ))}
      </div>

      {/* Character Detail Modal */}
      <CharacterDetailModal
        character={selected}
        onClose={() => setSelectedChar(null)}
      />
    </div>
  );
}
