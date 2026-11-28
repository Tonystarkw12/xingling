import { m } from 'framer-motion';
import { Settings } from 'lucide-react';
import { useSettings } from '../../store';
import { READER_THEMES, LINE_HEIGHTS } from '../../utils/reader';
import { sfx } from '../../utils/sfx';

// Modal reader-settings panel for the otherworld (境界彼方) reader.
export function OtherworldSettingsModal({ onClose }: { onClose: () => void }) {
  const {
    fontSize, setFontSize, theme, setTheme, lineHeight, setLineHeight,
    indent, setIndent, serif, setSerif, effects, setEffects,
    sfx: sfxEnabled, setSfx,
  } = useSettings();

  return (
    <m.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="fixed top-16 right-4 sm:right-8 z-40 w-80 p-5 rounded-2xl bg-cosmic-900/95 border border-cosmic-600/60 backdrop-blur-2xl shadow-2xl space-y-4"
    >
      <div className="flex items-center justify-between border-b border-cosmic-700/60 pb-2">
        <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
          <Settings className="w-3.5 h-3.5 text-nebula-400" /> 阅读偏好设置
        </span>
        <button
          onClick={onClose}
          className="text-xs text-text-secondary hover:text-text-primary"
        >
          ✕
        </button>
      </div>

      {/* Theme */}
      <div className="space-y-1.5">
        <span className="text-xs text-text-secondary">背景主题</span>
        <div className="grid grid-cols-3 gap-2">
          {READER_THEMES.map((t) => (
            <button
              key={t.value}
              onClick={() => {
                sfx.playClick();
                setTheme(t.value);
              }}
              className={`py-1.5 px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 border transition-all ${
                theme === t.value
                  ? 'border-nebula-400 bg-nebula-500/20 text-white font-semibold'
                  : 'border-cosmic-700/60 hover:border-cosmic-500 text-text-secondary'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.dot }} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Font Size */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-text-secondary">
          <span>字号</span>
          <span className="font-mono">{fontSize}px</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sfx.playClick();
              setFontSize(Math.max(14, fontSize - 1));
            }}
            className="px-3 py-1 rounded-lg bg-cosmic-700/50 hover:bg-cosmic-600 text-xs font-bold text-text-primary"
          >
            A-
          </button>
          <input
            type="range"
            min="14"
            max="26"
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
            className="flex-1 accent-nebula-400"
          />
          <button
            onClick={() => {
              sfx.playClick();
              setFontSize(Math.min(26, fontSize + 1));
            }}
            className="px-3 py-1 rounded-lg bg-cosmic-700/50 hover:bg-cosmic-600 text-xs font-bold text-text-primary"
          >
            A+
          </button>
        </div>
      </div>

      {/* Line Height */}
      <div className="space-y-1.5">
        <span className="text-xs text-text-secondary">行高间距</span>
        <div className="grid grid-cols-3 gap-2">
          {LINE_HEIGHTS.map((lh) => (
            <button
              key={lh.label}
              onClick={() => {
                sfx.playClick();
                setLineHeight(lh.value);
              }}
              className={`py-1 rounded-lg text-xs border transition-all ${
                lineHeight === lh.value
                  ? 'border-nebula-400 bg-nebula-500/20 text-white font-semibold'
                  : 'border-cosmic-700/60 text-text-secondary hover:border-cosmic-500'
              }`}
            >
              {lh.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-cosmic-700/60">
        <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={indent}
            onChange={(e) => setIndent(e.target.checked)}
            className="accent-nebula-400 rounded"
          />
          <span>首行缩进</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={serif}
            onChange={(e) => setSerif(e.target.checked)}
            className="accent-nebula-400 rounded"
          />
          <span>衬线字体</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={effects}
            onChange={(e) => setEffects(e.target.checked)}
            className="accent-nebula-400 rounded"
          />
          <span>动效渲染</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={sfxEnabled}
            onChange={(e) => setSfx(e.target.checked)}
            className="accent-nebula-400 rounded"
          />
          <span>音效反馈</span>
        </label>
      </div>
    </m.div>
  );
}
