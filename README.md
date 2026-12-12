# ZlogPro

[朱培懿的个人主页](https://whateverzpy.github.io/)包含中英文博客和技术文档。Astro 在构建时生成静态页面，Pagefind 按语言建立搜索索引。

## 本地开发

使用 [`.node-version`](.node-version) 指定的 Node.js 和 [`package.json`](package.json) 中的 pnpm 版本。

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

## 发布内容

- 在 [profile.ts](src/data/profile.ts) 维护教育经历、论文、项目和个人链接。空栏目会自动隐藏。
- 在 [blog](src/content/blog) 或 [docs](src/content/docs) 中添加 Markdown 或 MDX 文件。字段定义见 [content.config.ts](src/content.config.ts)。
- 中文条目默认使用 `zh-CN`，英文条目设置 `language: en`。同一篇文章的两种语言共用一个 `translationKey`。
- 在 [theme.css](src/styles/theme.css) 调整配色和字体。[WebFonts.astro](src/components/WebFonts.astro) 负责在缺少本地字体时按需加载中文字体分片。

## 构建与验证

```sh
pnpm run build
pnpm run test:content
pnpm run test:mdx
pnpm run preview
```

内容测试覆盖 CommonMark、GFM、双语链接和两种内容格式。MDX 测试需要联网获取与编译器版本匹配的上游测试套件。

推送到 `main` 后，[部署工作流](.github/workflows/deploy.yml) 会构建站点、运行测试，并将 `dist/` 发布到 GitHub Pages。
