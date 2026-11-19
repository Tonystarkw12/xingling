/**
 * 通用格式化工具。
 */

/**
 * 将字节数格式化为人类可读的体积。
 *
 * 采用 1024 进制（与主流下载器、系统属性面板一致），
 * 例如 105610920 → "100.7 MiB"。
 */
export function formatBytes(bytes: number, fractionDigits = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';

  const units = ['B', 'KiB', 'MiB', 'GiB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;

  return `${value.toFixed(exponent === 0 ? 0 : fractionDigits)} ${units[exponent]}`;
}
