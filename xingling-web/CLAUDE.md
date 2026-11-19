# xingling-web — 小说阅读站

React SPA，展示《星灵》小说正文、官方外传《境界彼方》、角色、世界观、时间线。

## 命令

```bash
bun run dev               # 开发服务器
bun run build             # tsc -b && vite build
bun run lint              # eslint
bun run parse             # 全量解析生成正传与外传数据 (src/data/novel.ts & otherworld.ts)
bun run parse:main        # 重新生成正传 src/data/novel.ts
bun run parse:otherworld  # 重新生成外传 src/data/otherworld.ts
bun run preview           # 预览
```

依赖用 **bun**（bun.lock 为准）。

## 数据流（核心约束）

```
正传：仓库根/novels/星灵.md → scripts/parse-novel.ts → src/data/novel.ts（Auto-generated）
外传：仓库根/theotherworld/境界彼方.md → scripts/parse-otherworld.ts → src/data/otherworld.ts（Auto-generated）
```

- 改 `novels/星灵.md` 或 `theotherworld/境界彼方.md` 后运行 `bun run parse`，否则站点内容过期
- `src/data/characters.ts`、`world.ts` 手写，直接编辑
- `src/store/index.ts` — Zustand 全局状态（支持正传与外传阅读进度与已读章节持久化）

## 路由（src/App.tsx）

| 路径 | 页面 | 说明 |
|---|---|---|
| `/` | Home | 主站首页，含正传与外传双入口与精选推荐 |
| `/volumes` | VolumeSelector | 正传卷级选择器（16卷） |
| `/read/:volumeIndex/:chapterIndex` | ChapterReader | 正传章节阅读器 |
| `/characters` | CharacterBook | 角色图鉴（支持正传/外传分类筛选） |
| `/world` | WorldView | 世界观百科（含拉尼亚星云、阿波罗号等外传设定） |
| `/timeline` | Timeline | 编年史时间线（含星灵纪元1857-2308外传先驱大事件） |
| `/otherworld` | OtherworldOverview | 官方外传《境界彼方》全景概览与选章页（含动态有声短片播放器） |
| `/otherworld/read/:chapterIndex` | OtherworldReader | 官方外传《境界彼方》沉浸式阅读器 |
| `/downloads` | Downloads | 客户端下载页（macOS/Windows/Linux/Android 四端安装包） |

组件结构：`src/components/pages/`（页面）、`effects/StarField.tsx`（星空背景）、`ui/`（通用组件）。

## 大体积资源（Cloudflare R2）

Cloudflare Pages 单个静态资源上限 **25 MiB**，而安装包（100–180 MB）与《境界彼方》短片（118 MB）
都远超上限，因此**不能**放进 `public/` 或 `dist/`。

- 桶：`xingling-assets`（APAC），自定义域名 **`dl.xingling.201014.xyz`**
- 目录：`clients/`（安装包）、`videos/`（宣传片与封面）
- 清单与链接统一维护在 `src/data/downloads.ts`（`ASSET_ORIGIN` + `clientPackages` + `otherworldPromo`）
- 上传示例（需 `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_ENDPOINT`）：

```bash
s5cmd --endpoint-url "$R2_ENDPOINT" cp \
  --content-type "application/x-apple-diskimage" \
  --content-disposition 'attachment; filename="xingling-0.1.2-macos-arm64.dmg"' \
  clients/_0.1.2_aarch64.dmg \
  s3://xingling-assets/clients/xingling-0.1.2-macos-arm64.dmg
```

安装包原始文件（`clients/`、`境界彼方_动态有声短片.mp4`）已在 `.gitignore` 中排除，仓库不保留副本。

## Cloudflare Pages 路由与缓存（重要）

`_redirects` / `_headers` 决定线上行为，改动前先读本节。

**1. SPA 路由必须逐条声明，不能用通配兜底**

```
/volumes            /            200
/read/*             /            200
...
```

- 目标必须写 `/`，**不能写 `/index.html`**：Pages 会把显式 `/index.html` 规范化成 `/` 并发 308，破坏客户端路由。
- 部署根目录的 `404.html`：未匹配路径返回真正的 404。
- **新增前端路由时必须同步补一条 `_redirects` 规则**，否则该路由 404。

**2. 为什么不能用 `/* /index.html 200` 通配兜底**

Pages 对未匹配路径默认回退到 index.html（200）。若某个 `/assets-v2/` 资源在边缘节点尚未同步，
发版传播窗口内它会返回 index.html；浏览器因 MIME 不符拒绝这份「HTML 冒充 CSS/JS」的响应，页面变成
无样式空白页。更糟的是该响应会继承 `/assets-v2/*` 的缓存头被浏览器**钉死最长一年**，之后即使修好
也无法自愈 —— 唯一出路是换一个全新的 URL 空间。

**3. 资源命名空间带版本号**

`vite.config.ts` 的 `build.assetsDir = 'assets-v2'`。若某个资源 URL 已被污染且无法清除
（例如边缘缓存了 SPA fallback），**递增版本号**（`assets-v3`）整体脱离污染缓存，不要试图改缓存规则。

**4. 资源缓存策略**

`/assets-v2/*` 用 `Cache-Control: public, no-cache`：仍会存本地，但每次使用前必须回源校验，
确保浏览器与边缘都无法长期钉死坏条目。内容哈希保证回源只得到 304，几乎不消耗带宽。

## 部署

- **线上**：Cloudflare Pages 项目 `xingling`（`xingling-73k.pages.dev` + `xingling.201014.xyz`）

```bash
bun run build
wrangler pages deploy dist --project-name xingling --branch master
```

- systemd 单元 `xingling.service`：`vite preview --host 0.0.0.0 --port 5178`（本地预览用）
- 手动等价：`./start-preview.sh`（端口 5178）
- 部署前需 `bun run build` 产出 `dist/`

## 规则

- 构建 = `tsc -b && vite build`，类型错误即构建失败 — 提交前跑 build
- `src/scripts/` 为空目录（残留），解析脚本在仓库级 `scripts/parse-novel.ts` 和 `scripts/parse-otherworld.ts`
- Tailwind 类名必须是**静态完整字符串**，不能拼接（`from-${x}-500` 不会生成 CSS）
