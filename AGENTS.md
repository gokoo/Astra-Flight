# Astra-Flight — 内容更新、SEO 与 GEO 自动化规范

本项目部署在 Cloudflare Pages（`https://yifei.degotchi.com/`）。**任何 AI 或开发者在新增、修改文章或项目时，必须同步遵守本规范**，确保搜索引擎（Google / Bing / 百度）与生成式 AI 引擎（ChatGPT Search / Perplexity / Claude / 元宝 / 豆包 / Kimi / DeepSeek）自动获得最新、可引用的结构化内容。

## 1. 新增或修改文章的标准检查清单

当新增一篇 `<slug>` 文章或大幅修改现有文章时，需同步维护以下 4 处：

1. **双语正文（块结构 100% 对齐）**：
   - `src/reading/texts/<slug>.zh.md` 与 `src/reading/texts/<slug>.en.md`
   - 按空行（`\n{2,}`）拆块后，中英文块数、顺序、类型（`## ` / `>` / `::xxx` / 正文）必须严格一致，且每篇 ≥16 块、≥3 个 `## ` 标题。
   - **GEO 写作原则**：
     - 每个 `## ` 小节标题尽量用**真实搜索问题或明确观点句**，段首第一句先给可独立引用的清晰结论，再展开细节；
     - 优先使用**一手实测数字、边界反例、明确统计口径与系统代码证据**，避免空泛科普；
     - 正文中自然嵌入 2–3 条指向站内相关项目/文章的语义连接。
2. **文章目录登记**（`src/content/issue.ts`）：
   - 登记 `id`、`path`（`{ work: slug }` 或 `{ note: slug }`）、`section`、`name`、`title`、`field`、`intro`、`role`、`key`、`next`（保持 `next` 链表完整无死循环）。
3. **文章摘要与技术栈**（`src/content/practice.ts`）：
   - 在 `overviews[slug]` 补全 `summary`、`stack`、`deliverable`、`related` 字段，用于文章首屏 15 秒简历档案卡。
4. **SEO 与 GEO 元数据**（`src/content/seo.ts` —— **必改！**）：
   - 在 `articleSeo[slug]` 中填写中英双语：
     - `seoTitle`：保留辨识度同时包含真实搜索长尾词（如技术栈 + 业务场景 + 解决的问题，中文建议 24–38 字，英文 50–68 字符）；
     - `description`：带核心结论与具体数字的摘要（中文 80–145 字，英文 120–160 字符）；
     - `keywords`：6–8 个高意图精准词组；
     - `tldr`：2–3 句可被 AI 搜索引擎直接原样摘录的原子事实结论；
     - `faq`：1–3 组目标读者会直接向 ChatGPT / Perplexity / 百度提问的问答（会自动渲染在文章底部「延伸问答」并同步写入 `FAQPage` JSON-LD）；
     - `datePublished` 与 **`dateModified`**（每次实质修改务必更新 `dateModified` 为当天 `YYYY-MM-DD`，自动同步进 `sitemap.xml` 与 `rss.xml`）；
     - `ogImage`：默认自动取 `products[slug].shots[0].preview`，若无图则显式指定 `public/` 内的清晰图片路径。

## 2. 自动构建与验收（一行命令闭环）

每次改完文章或元数据后运行：

```bash
npm run build && npm run qa -- seo editorial
```

`npm run build` 会自动执行 `node ops/seo.mjs`，零人工维护产出以下全部线上静态文件到 `dist/`：
- 全部中英文独立 URL 静态预渲染 HTML（`/`、`/en/`、`/work/<id>/`、`/note/<id>/`、`/en/work/<id>/` 等），内含完整 `<main>` 静态语义正文、`canonical`、`hreflang`、独立 OG 图与 `JSON-LD`；
- 每篇文章对应的纯文本 Markdown 镜像（`/work/<id>/index.md` 等）；
- `robots.txt`、`sitemap.xml`、`rss.xml`、`rss-en.xml`、`llms.txt`、`llms-full.txt`；
- Cloudflare Pages 原生配置 `public/_headers` 与 `public/_redirects`。

## 3. 发布到 Cloudflare Pages 后的曝光动作

1. **Cloudflare 构建配置**：Build command 填 `npm run build`，Build output directory 填 `dist`（自动托管所有静态预渲染目录、`_headers` 与 `_redirects`）。
2. **秒级推送索引（IndexNow）**：首次在 `public/<你的32位Key>.txt` 放一份只含该 Key 的文件随站部署；以后每次上线跑一次：
   ```bash
   INDEXNOW_KEY=<你的Key> npm run ping:indexnow
   ```
   即可直接通知 Bing（含 ChatGPT Search 索引）与 Yandex 抓取最新文章。
3. **实体外链同步**：新文章上线后，中文同步分发至公众号 / 知乎 / 掘金（文末署名「张翼飞 · 完整交互版见 yifei.degotchi.com」），英文分发至 Dev.to / Medium（设置 `canonical_url` 指向 `https://yifei.degotchi.com/en/...`）。
