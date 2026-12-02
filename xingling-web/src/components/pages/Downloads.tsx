import { m } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Apple,
  Monitor,
  Terminal,
  Smartphone,
  Download,
  ShieldCheck,
  Rocket,
  Package,
  Cpu,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SpotlightCard } from '../ui/SpotlightCard';
import { ShinyText } from '../ui/ShinyText';
import { BlurText } from '../ui/BlurText';
import { clientPackages, clientVersion } from '../../data/downloads';
import type { ClientPlatform } from '../../data/downloads';
import { formatBytes } from '../../utils/format';
import { sfx } from '../../utils/sfx';

const PLATFORM_META: Record<
  ClientPlatform,
  {
    icon: LucideIcon;
    accent: string;
    ring: string;
    chip: string;
    spotlight: string;
    /** 静态渐变类名（Tailwind 需要在源码中可见完整类名才能生成） */
    gradient: string;
  }
> = {
  macOS: {
    icon: Apple,
    accent: 'text-star-400',
    ring: 'border-star-500/30',
    chip: 'bg-star-500/10 text-star-300 border-star-500/20',
    spotlight: 'rgba(96, 165, 250, 0.22)',
    gradient: 'from-star-500 to-nebula-500 shadow-star-500/25',
  },
  Windows: {
    icon: Monitor,
    accent: 'text-nebula-400',
    ring: 'border-nebula-500/30',
    chip: 'bg-nebula-500/10 text-nebula-300 border-nebula-500/20',
    spotlight: 'rgba(167, 139, 250, 0.22)',
    gradient: 'from-nebula-500 to-nebula-400 shadow-nebula-500/25',
  },
  Linux: {
    icon: Terminal,
    accent: 'text-aurora-400',
    ring: 'border-aurora-500/30',
    chip: 'bg-aurora-500/10 text-aurora-300 border-aurora-500/20',
    spotlight: 'rgba(52, 211, 153, 0.22)',
    gradient: 'from-aurora-500 to-aurora-400 shadow-aurora-500/25',
  },
  Android: {
    icon: Smartphone,
    accent: 'text-amber-400',
    ring: 'border-amber-500/30',
    chip: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    spotlight: 'rgba(245, 158, 11, 0.22)',
    gradient: 'from-amber-500 to-amber-400 shadow-amber-500/25',
  },
  iOS: {
    icon: Smartphone,
    accent: 'text-sky-400',
    ring: 'border-sky-500/30',
    chip: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
    spotlight: 'rgba(14, 165, 233, 0.22)',
    gradient: 'from-sky-500 to-blue-400 shadow-sky-500/25',
  },
  HarmonyOS: {
    icon: Smartphone,
    accent: 'text-rose-400',
    ring: 'border-rose-500/30',
    chip: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
    spotlight: 'rgba(244, 63, 94, 0.22)',
    gradient: 'from-rose-500 to-pink-400 shadow-rose-500/25',
  },
};

const INSTALL_GUIDES: { title: string; steps: string[] }[] = [
  {
    title: 'macOS',
    steps: [
      '下载 .dmg 磁盘映像文件',
      '双击映像，将「星灵」拖入「应用程序」文件夹',
      '首次启动请在「系统设置 → 隐私与安全性」中允许打开',
    ],
  },
  {
    title: 'Windows',
    steps: [
      '运行 x64-setup.exe 安装程序',
      '安装路径保持默认即可（默认安装至用户目录）',
      '从开始菜单启动「星灵」客户端',
    ],
  },
  {
    title: 'Linux',
    steps: [
      '下载 AppImage 文件',
      '添加执行权限：chmod +x xingling-0.1.2-linux-x86_64.AppImage',
      '直接运行，或拖入常用应用启动器',
    ],
  },
  {
    title: 'Android',
    steps: [
      '在系统设置中允许「安装未知来源应用」',
      '下载 .apk 安装包并确认安装',
      '安装完成后桌面会出现「星灵」图标',
    ],
  },
  {
    title: 'iOS',
    steps: [
      '当前 Release 提供未签名 IPA，需使用 AltStore / Sideloadly 等工具重签名',
      '按工具提示导入 IPA 并选择本机签名证书',
      '在「设置 → 通用 → VPN 与设备管理」中信任开发者',
    ],
  },
  {
    title: 'HarmonyOS',
    steps: [
      '当前 Release 提供未签名 HAP，需使用开发者工具签名后安装',
      '将 HAP 导入签名工具并配置调试证书与设备 profile',
      '通过 hdc 安装到 HarmonyOS 设备',
    ],
  },
];

export function Downloads() {
  return (
    <div className="min-h-screen px-4 py-8 max-w-5xl mx-auto relative z-10">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <Link
          to="/"
          onClick={() => sfx.playClick()}
          className="p-2.5 rounded-xl bg-cosmic-700/50 hover:bg-cosmic-600/60 border border-cosmic-600/40 text-text-primary transition-all hover:scale-105 active:scale-95 flex items-center gap-2 text-sm"
          aria-label="返回首页"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">星灵主站</span>
        </Link>

        <Link
          to="/otherworld"
          onClick={() => sfx.playClick()}
          className="px-3 py-1.5 rounded-xl bg-cosmic-700/40 hover:bg-cosmic-600/50 border border-cosmic-600/30 text-xs text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5"
        >
          <Rocket className="w-3.5 h-3.5 text-nebula-400" />
          <span>境界彼方</span>
        </Link>
      </div>

      {/* Hero Header */}
      <m.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-star-500/40 bg-star-500/10 backdrop-blur-md mb-5 shadow-sm">
          <Download className="w-3.5 h-3.5 text-star-400 animate-pulse" />
          <span className="text-xs font-medium text-star-300 tracking-wider">
            桌面与移动客户端 · v{clientVersion}
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black mb-3 tracking-tight drop-shadow-[0_0_30px_rgba(147,197,253,0.28)]">
          <ShinyText text="客户端下载" speed={5} className="font-serif tracking-wider" />
        </h1>

        <div className="flex justify-center mt-2">
          <BlurText
            text="✦ 一体化客户端 · 离线游玩 · 桌面与移动六端同步 ✦"
            delay={30}
            className="text-sm md:text-base text-text-secondary text-center font-medium"
            animateBy="words"
            direction="top"
          />
        </div>
      </m.div>

      {/* Package Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        {clientPackages.map((pkg, idx) => {
          const meta = PLATFORM_META[pkg.platform];
          const Icon = meta.icon;

          return (
            <m.div
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.08, duration: 0.6 }}
            >
              <SpotlightCard spotlightColor={meta.spotlight} className="h-full">
                <div className="p-6 h-full flex flex-col">
                  {/* Header */}
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-cosmic-700/60 border ${meta.ring} flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-6 h-6 ${meta.accent}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-text-primary">{pkg.platform}</h3>
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${meta.chip}`}
                        >
                          v{pkg.version}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary">{pkg.arch}</p>
                    </div>
                  </div>

                  {/* File meta */}
                  <div className="space-y-1.5 mb-4 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-text-secondary flex items-center gap-1.5 shrink-0">
                        <Package className="w-3.5 h-3.5" />
                        文件类型
                      </span>
                      <span className="text-text-primary font-mono truncate">{pkg.fileType}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-text-secondary flex items-center gap-1.5 shrink-0">
                        <Cpu className="w-3.5 h-3.5" />
                        体积
                      </span>
                      <span className="text-text-primary font-mono">{pkg.sizeBytes === null ? '以 Release 为准' : formatBytes(pkg.sizeBytes)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-text-secondary shrink-0">文件名</span>
                      <span className="text-text-secondary font-mono text-[11px] truncate">
                        {pkg.fileName}
                      </span>
                    </div>
                  </div>

                  {pkg.note && (
                    <p className="text-[11px] text-text-secondary/90 leading-relaxed mb-4 pt-3 border-t border-cosmic-700/60">
                      {pkg.note}
                    </p>
                  )}

                  {/* Download Button */}
                  <a
                    href={pkg.url}
                    download
                    onClick={() => sfx.playClick()}
                    className={`mt-auto px-5 py-3 rounded-xl bg-gradient-to-r ${meta.gradient} text-white font-semibold text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-95 flex items-center justify-center gap-2`}
                  >
                    <Download className="w-4 h-4" />
                    <span>下载 {pkg.platform} 客户端</span>
                  </a>
                </div>
              </SpotlightCard>
            </m.div>
          );
        })}
      </div>

      {/* Install Guides */}
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7 }}
        className="mb-12"
      >
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-aurora-400" />
          <h2 className="text-lg md:text-xl font-bold text-text-primary">安装说明</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {INSTALL_GUIDES.map((guide) => (
            <div
              key={guide.title}
              className="p-5 rounded-2xl bg-cosmic-800/50 border border-cosmic-600/40 backdrop-blur-md"
            >
              <h3 className="text-sm font-bold text-text-primary mb-3">{guide.title}</h3>
              <ol className="space-y-2">
                {guide.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-2 text-xs text-text-secondary leading-relaxed">
                    <span className="shrink-0 w-4 h-4 rounded-full bg-nebula-500/20 text-nebula-300 border border-nebula-500/30 text-[10px] font-mono flex items-center justify-center mt-px">
                      {i + 1}
                    </span>
                    <span className="break-all">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </m.div>

      {/* Footer Note */}
      <div className="pt-8 border-t border-cosmic-600/40 text-center text-xs text-text-secondary">
        <p className="mb-2">
          客户端安装包体积较大（100
          <span className="text-star-400">MB</span> 以上），下载请保持网络稳定。
        </p>
        <p className="text-text-secondary/80">
          安装包托管于 Cloudflare R2 · 支持断点续传 · 由
          <span className="text-nebula-300"> dl.xingling.201014.xyz </span>
          分发
        </p>
      </div>
    </div>
  );
}
