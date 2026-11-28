import { Sparkles, Type, Volume2, Music } from 'lucide-react';
import { useSettings } from '../../store';
import { READER_THEMES, LINE_HEIGHTS } from '../../utils/reader';
import { sfx } from '../../utils/sfx';

// Pill toggle used by every boolean setting in the panel.
function ReaderToggle({ on, onClick, ariaLabel }: { on: boolean; onClick: () => void; ariaLabel?: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className={`reader-toggle w-9 h-5 rounded-full transition-colors ${on ? 'reader-toggle-on' : ''}`}
    >
      <span
        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
          on ? 'left-[18px]' : 'left-0.5'
        }`}
      />
    </button>
  );
}

// Dropdown reader-settings panel (themes, typography, audio, effects).
export function ReaderSettingsPanel() {
  const {
    fontSize, setFontSize, theme, setTheme, lineHeight, setLineHeight,
    indent, setIndent, serif, setSerif, effects, setEffects,
    sfx: sfxEnabled, setSfx, bgm: bgmEnabled, setBgm, volume: audioVol, setVolume: setAudioVol,
  } = useSettings();

  return (
    <div className="reader-panel absolute right-0 top-full mt-2 p-4 rounded-2xl shadow-2xl w-80 space-y-4 border border-cosmic-600/40 backdrop-blur-xl">
      {/* Visual effects toggle */}
      <div className="flex items-center justify-between text-xs">
        <span className="reader-text flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          星空视觉动效
        </span>
        <ReaderToggle
          on={effects}
          onClick={() => {
            sfx.playClick();
            setEffects(!effects);
          }}
        />
      </div>

      {/* SFX toggle */}
      <div className="flex items-center justify-between text-xs">
        <span className="reader-text flex items-center gap-2">
          <Volume2 className="w-3.5 h-3.5" />
          交互音效反馈
        </span>
        <ReaderToggle
          on={sfxEnabled}
          onClick={() => {
            const next = !sfxEnabled;
            setSfx(next);
            if (next) sfx.playClick();
          }}
        />
      </div>

      {/* BGM toggle */}
      <div className="flex items-center justify-between text-xs">
        <span className="reader-text flex items-center gap-2">
          <Music className="w-3.5 h-3.5" />
          宇宙环境旋律 (BGM)
        </span>
        <ReaderToggle
          on={bgmEnabled}
          onClick={() => {
            sfx.unlockAudio();
            setBgm(!bgmEnabled);
          }}
        />
      </div>

      {/* Volume Slider */}
      <div className="pt-2 border-t border-cosmic-700/40">
        <div className="text-xs reader-muted flex items-center justify-between mb-1.5">
          <span>音量</span>
          <span>{Math.round(audioVol * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={audioVol}
          onChange={(e) => setAudioVol(parseFloat(e.target.value))}
          className="w-full h-1.5 rounded-lg cursor-pointer appearance-none"
          style={{ accentColor: 'var(--r-accent)' }}
        />
      </div>

      {/* Theme options */}
      <div className="pt-2 border-t border-cosmic-700/40">
        <div className="text-xs reader-muted mb-2">主题风格</div>
        <div className="flex gap-2">
          {READER_THEMES.map((t) => (
            <button
              key={t.value}
              onClick={() => {
                sfx.playClick();
                setTheme(t.value);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                theme === t.value ? '' : 'reader-btn opacity-70 hover:opacity-100'
              }`}
              style={theme === t.value ? { boxShadow: `0 0 0 1.5px ${t.ring}`, color: 'var(--r-text)' } : undefined}
            >
              <span
                className="w-3 h-3 rounded-full border border-current shrink-0"
                style={{ background: t.dot }}
              />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Font Size */}
      <div>
        <label className="text-xs reader-muted flex items-center gap-2">
          <Type className="w-3.5 h-3.5" />
          字号 {fontSize}px
        </label>
        <input
          type="range"
          min="14"
          max="28"
          value={fontSize}
          onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
          className="w-full mt-1.5"
          style={{ accentColor: 'var(--r-accent)' }}
        />
      </div>

      {/* Line Height */}
      <div>
        <div className="text-xs reader-muted mb-1.5">行距</div>
        <div className="flex gap-1">
          {LINE_HEIGHTS.map((l) => (
            <button
              key={l.value}
              onClick={() => {
                sfx.playClick();
                setLineHeight(l.value);
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs transition-colors ${
                lineHeight === l.value ? 'reader-btn-active' : 'reader-btn'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Indent & Serif */}
      <div className="flex items-center justify-between text-xs">
        <span className="reader-text">首行缩进</span>
        <ReaderToggle
          on={indent}
          onClick={() => {
            sfx.playClick();
            setIndent(!indent);
          }}
        />
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="reader-text">衬线字体</span>
        <ReaderToggle
          on={serif}
          onClick={() => {
            sfx.playClick();
            setSerif(!serif);
          }}
        />
      </div>
    </div>
  );
}