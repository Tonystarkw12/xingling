/**
 * 客户端安装包与大体积资源清单。
 *
 * 为什么这些资源不在 `public/` 里：
 * Cloudflare Pages 单个静态资源上限为 25 MiB，而安装包普遍超过 100 MiB、
 * 宣传短片超过 100 MiB，直接放进构建产物会导致部署失败。
 * 因此统一托管在 Cloudflare R2，通过自定义域名 dl.xingling.201014.xyz 直连，
 * 并由 R2 负责大文件分段传输（Range）与缓存。
 */

/** 大体积资源分发源（R2 自定义域名） */
export const ASSET_ORIGIN = 'https://dl.xingling.201014.xyz';

export type ClientPlatform = 'macOS' | 'Windows' | 'Linux' | 'Android';

export interface ClientPackage {
  id: string;
  /** 平台名称 */
  platform: ClientPlatform;
  /** 平台副标题，如 "Apple Silicon" */
  arch: string;
  /** 版本号 */
  version: string;
  /** 仓库内原始文件名 */
  fileName: string;
  /** 文件字节数 */
  sizeBytes: number;
  /** 文件类型说明，如 "Apple 磁盘映像" */
  fileType: string;
  /** 补充提示 */
  note?: string;
  /** 下载直链 */
  url: string;
}

/** 四端安装包清单（版本 0.1.2） */
export const clientPackages: ClientPackage[] = [
  {
    id: 'macos-arm64',
    platform: 'macOS',
    arch: 'Apple Silicon (aarch64)',
    version: '0.1.2',
    fileName: 'xingling-0.1.2-macos-arm64.dmg',
    sizeBytes: 105610920,
    fileType: 'Apple 磁盘映像 (.dmg)',
    note: 'Apple Silicon 原生构建，双击映像后拖入应用程序目录即可。',
    url: `${ASSET_ORIGIN}/clients/xingling-0.1.2-macos-arm64.dmg`,
  },
  {
    id: 'windows-x64',
    platform: 'Windows',
    arch: 'Windows x64',
    version: '0.1.2',
    fileName: 'xingling-0.1.2-windows-x64-setup.exe',
    sizeBytes: 106127028,
    fileType: 'NSIS 安装程序 (.exe)',
    note: 'Windows 10/11 64 位。运行安装程序后可从开始菜单启动「星灵」。',
    url: `${ASSET_ORIGIN}/clients/xingling-0.1.2-windows-x64-setup.exe`,
  },
  {
    id: 'linux-x86_64',
    platform: 'Linux',
    arch: 'Linux x86_64 (amd64)',
    version: '0.1.2',
    fileName: 'xingling-0.1.2-linux-x86_64.AppImage',
    sizeBytes: 182589944,
    fileType: 'AppImage 可执行镜像',
    note: '赋予执行权限后双击运行：chmod +x *.AppImage && ./xingling-0.1.2-linux-x86_64.AppImage',
    url: `${ASSET_ORIGIN}/clients/xingling-0.1.2-linux-x86_64.AppImage`,
  },
  {
    id: 'android',
    platform: 'Android',
    arch: 'Android 通用 (arm64 / armeabi-v7a)',
    version: '1.0',
    fileName: 'xingling-0.1.2-android.apk',
    sizeBytes: 145568540,
    fileType: 'Android 安装包 (.apk)',
    note: '调试签名版本，需在系统设置中允许「安装未知来源应用」后安装。',
    url: `${ASSET_ORIGIN}/clients/xingling-0.1.2-android.apk`,
  },
];

/** 客户端安装包统一版本号（用于页面展示） */
export const clientVersion = '0.1.2';

/** 《境界彼方》官方动态有声短片 */
export const otherworldPromo = {
  src: `${ASSET_ORIGIN}/videos/otherworld-promo.mp4`,
  poster: `${ASSET_ORIGIN}/videos/otherworld-promo-poster.webp`,
  title: '境界彼方 · 动态有声短片',
  subtitle: 'THE OTHER WORLD — OFFICIAL SHORT FILM',
  /** 时长（秒），用于页面标注 */
  durationSeconds: 559,
  /** 文件字节数 */
  sizeBytes: 124116150,
};
