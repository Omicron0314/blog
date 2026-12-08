# 白令白 · Omicron0314 个人博客

基于 **Astro 7 + Tailwind CSS v4** 构建的极简静态博客，部署于 **Cloudflare Workers Static Assets**。

## 设计语言

- **秩序骨架**：单栏归档索引 + 阅读页左侧 Sticky 刻度标尺与目录。
- **M3 表面层级**：采用语义化 Surface / Container 色阶区分画布与卡片。
- **丝路矿物色与几何**：默认 Stitch 原稿青金石 × 藏朱砂 × 羊皮纸色板，内置波斯八角星分隔符与多文字数字编号（波斯 `۰۱` / 阿拉伯 `01` / 藏文 `༠༡`）。
- **80s 打字机与机械键帽**：等宽元数据标签、机械键帽筛选器，支持 `/lab/` 设计语言实验室实时调参。

## 常用命令

```bash
npm run dev             # 启动本地 Astro 开发服务器 (http://localhost:4321)
npm run check           # 运行 Astro 与 TypeScript 严格检查
npm run build           # 构建静态产物到 dist/
npm run preview:worker  # 使用 Wrangler 在本地模拟 Cloudflare Workers 运行环境
npm run deploy          # 构建并部署到 Cloudflare Workers
```
