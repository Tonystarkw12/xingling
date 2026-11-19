import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    /**
     * 资源输出目录使用带版本号的命名空间（assets-v2）。
     *
     * Cloudflare Pages 的 SPA fallback 会让「边缘尚未同步的资源」返回 index.html，
     * 且该响应会继承 /assets/* 的长期缓存头被浏览器钉死（最长一年），
     * 导致样式表被当成 HTML 拒绝、页面无样式。
     * 一旦发生，单纯修好服务端也无法自愈 —— 唯一出路是换一个全新的 URL 空间。
     * 因此这里固定使用带版本号的目录，必要时递增版本号即可整体脱离污染缓存。
     */
    assetsDir: 'assets-v2',
  },
  server: {
    port: 5178,
    host: '0.0.0.0',
    allowedHosts: ['xingling.201014.xyz'],
    watch: {
      ignored: [
        '**/node_modules/**',
        '**/.git/**',
        '**/dist/**',
        '**/*.tsbuildinfo',
        '**/__pycache__/**',
        '**/.cache/**',
        '**/.vscode/**',
        '**/.cursor/**',
        '**/.claude/**',
        '**/.codex/**',
        '**/.codegraph/**',
        '**/.repowise/**',
        '**/.serena/**',
        '**/.zread/**',
      ],
    },
  },
})
