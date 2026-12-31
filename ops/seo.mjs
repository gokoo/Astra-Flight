/**
 * Build-time SEO & GEO pipeline for Astra-Flight (Cloudflare Pages + local serve.mjs).
 * Runs automatically at the end of `npm run build` and generates:
 *  - Per-route pre-rendered static HTML (ZH + EN) with unique <title>, meta, canonical,
 *    hreflang, OG/Twitter cards, JSON-LD (@graph), and full semantic HTML inside #root
 *  - Per-article pure Markdown mirrors (/work/<id>/index.md, /en/work/<id>/index.md, ...)
 *  - robots.txt, sitemap.xml, llms.txt, llms-full.txt, rss.xml, rss-en.xml
 */
import { build as esbuild } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const origin = (process.env.VITE_PUBLIC_SITE?.trim() || 'https://yifei.degotchi.com').replace(
  /\/+$/,
  ''
);

// Load TypeScript content modules cleanly without React/DOM runtime side effects.
async function loadSiteData() {
  const entry = `
    export { AUTHOR, homeSeo, specialSeo, articleSeo, routePath } from './src/content/seo.ts';
    export { issue, stories, flat } from './src/content/issue.ts';
    export { proofStrip, profileSnapshot, engagements, overviews } from './src/content/practice.ts';
    export { catalogue } from './src/content/catalogue.ts';
    export { numbers } from './src/content/numbers.ts';
    export { experience } from './src/content/experience.ts';
    export { products } from './src/content/screens.ts';
    export { seen } from './src/content/films.ts';
    export { ihrGuide } from './src/content/ihrGuide.ts';
  `;
  const result = await esbuild({
    stdin: { contents: entry, resolveDir: root, loader: 'ts' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    banner: { js: 'const __emptyGlob = () => ({});' },
    define: {
      'import.meta.glob': '__emptyGlob',
      'import.meta.env': JSON.stringify({
        BASE_URL: '/',
        VITE_PUBLIC_SITE: origin,
        VITE_PUBLIC_EMAIL: process.env.VITE_PUBLIC_EMAIL || '',
      }),
    },
    plugins: [
      {
        name: 'stub-nav',
        setup(b) {
          b.onResolve({ filter: /\/core\/nav(\.tsx)?$/ }, () => ({
            path: 'nav-stub',
            namespace: 'stub',
          }));
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
            contents: `
              export const words = (zh, en) => ({ zh, en });
              export const asset = (p) => '/' + String(p || '').replace(/^\\//, '');
            `,
            loader: 'js',
          }));
        },
      },
    ],
  });
  const code = result.outputFiles[0].text;
  const modUrl = 'data:text/javascript;base64,' + Buffer.from(code, 'utf8').toString('base64');
  return import(modUrl);
}

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const escXml = (s = '') => esc(s).replace(/'/g, '&apos;');

function cleanMarkdown(md) {
  return md
    .trim()
    .split(/\n{2,}/)
    .filter((block) => !block.startsWith('::'))
    .join('\n\n');
}

function mdToHtml(md) {
  const inline = (text) =>
    esc(text)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  return md
    .trim()
    .split(/\n{2,}/)
    .filter((block) => !block.startsWith('::'))
    .map((block) => {
      if (block.startsWith('## ')) return `<h2>${inline(block.slice(3))}</h2>`;
      if (block.startsWith('> ')) return `<blockquote><p>${inline(block.slice(2))}</p></blockquote>`;
      return `<p>${inline(block)}</p>`;
    })
    .join('\n');
}

function toRfc2822(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

async function writeText(relPath, content) {
  const full = join(dist, relPath);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content, 'utf8');
}

function renderTemplate(template, opts) {
  const {
    lang,
    title,
    description,
    keywords,
    canonical,
    zhUrl,
    enUrl,
    ogType,
    ogImage,
    published,
    modified,
    mdUrl,
    jsonLd,
    bodyHtml,
  } = opts;
  const htmlLang = lang === 'en' ? 'en' : 'zh-CN';
  const ogLocale = lang === 'en' ? 'en_US' : 'zh_CN';
  const ogLocaleAlt = lang === 'en' ? 'zh_CN' : 'en_US';
  const articleMeta =
    ogType === 'article'
      ? `\n    <meta property="article:published_time" content="${esc(published)}" />\n    <meta property="article:modified_time" content="${esc(modified)}" />\n    <meta property="article:author" content="张翼飞 (Yifei Zhang)" />`
      : '';
  const mdLink = mdUrl
    ? `\n    <link rel="alternate" type="text/markdown" href="${esc(mdUrl)}" />`
    : '';
  const headExtra = `${articleMeta}${mdLink}\n    <script id="structured-data" type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`;

  let html = template;
  // Keep the script-free edition in the same language as its rendered navigation.
  const code = lang.toUpperCase();
  const cvLink = bodyHtml.includes('/Yifei-Zhang-') ? ''
    : `<a href="/Yifei-Zhang-${code}.pdf" hreflang="${htmlLang}" download>${lang === 'en' ? 'Download CV' : '下载简历'}</a> · `;
  html = html.replace(/<noscript\s*>[\s\S]*?<\/noscript\s*>/,
    `<noscript><p>${cvLink}<a href="${esc(lang === 'en' ? zhUrl : enUrl)}">${lang === 'en' ? '中文' : 'English'}</a> · ` +
    `<a href="/llms.txt">llms.txt</a> · <a href="/rss${lang === 'en' ? '-en' : ''}.xml">RSS</a> · ` +
    `<a href="/reading/Zhiqing-${code}.pdf">${lang === 'en' ? 'Lingshu iHR notes' : '灵枢 iHR 手记'}</a></p></noscript>`
  );
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${htmlLang}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
    `<meta name="keywords" content="${esc(keywords.join(', '))}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );
  html = html.replace(
    /<link rel="alternate" hreflang="zh-CN" href="[^"]*"\s*\/>/,
    `<link rel="alternate" hreflang="zh-CN" href="${esc(zhUrl)}" />`
  );
  html = html.replace(
    /<link rel="alternate" hreflang="en" href="[^"]*"\s*\/>/,
    `<link rel="alternate" hreflang="en" href="${esc(enUrl)}" />`
  );
  html = html.replace(
    /<link rel="alternate" hreflang="x-default" href="[^"]*"\s*\/>/,
    `<link rel="alternate" hreflang="x-default" href="${esc(zhUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${esc(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${esc(ogImage)}" />`
  );
  html = html.replace(
    /<meta property="og:locale" content="[^"]*"\s*\/>/,
    `<meta property="og:locale" content="${ogLocale}" />`
  );
  html = html.replace(
    /<meta property="og:locale:alternate" content="[^"]*"\s*\/>/,
    `<meta property="og:locale:alternate" content="${ogLocaleAlt}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${esc(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${esc(description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${esc(ogImage)}" />`
  );
  html = html.replace(
    /href="https:\/\/yifei\.degotchi\.com\/(rss(?:-en)?\.xml|llms\.txt)"/g,
    (_, file) => `href="${esc(`${origin}/${file}`)}"`
  );
  html = html.replace('</head>', `${headExtra}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

const data = await loadSiteData();
const {
  AUTHOR,
  homeSeo,
  specialSeo,
  articleSeo,
  routePath,
  stories,
  flat,
  profileSnapshot,
  engagements,
  overviews,
  catalogue,
  numbers,
  products,
  seen,
  ihrGuide,
} = data;

const template = await readFile(join(dist, 'index.html'), 'utf8');

// Load all 13 bilingual markdown texts directly from disk.
const texts = {};
for (const story of stories) {
  texts[story.id] = {
    zh: await readFile(join(root, 'src/reading/texts', `${story.id}.zh.md`), 'utf8'),
    en: await readFile(join(root, 'src/reading/texts', `${story.id}.en.md`), 'utf8'),
  };
}

const personNode = (lang) => ({
  '@type': 'Person',
  '@id': `${origin}/#person`,
  name: lang === 'en' ? AUTHOR.nameEn : AUTHOR.nameZh,
  alternateName: lang === 'en' ? AUTHOR.nameZh : AUTHOR.nameEn,
  url: `${origin}/`,
  email: `mailto:${AUTHOR.email}`,
  jobTitle: lang === 'en' ? AUTHOR.jobTitleEn : AUTHOR.jobTitleZh,
  knowsAbout: profileSnapshot.stack,
  sameAs: AUTHOR.sameAs,
});

const websiteNode = {
  '@type': 'WebSite',
  '@id': `${origin}/#website`,
  url: `${origin}/`,
  name: `${AUTHOR.nameZh} · ${AUTHOR.nameEn}`,
  inLanguage: ['zh-CN', 'en'],
  publisher: { '@id': `${origin}/#person` },
};

const sitemapEntries = [];
const allUrls = [];

// 1. Pre-render ZH and EN Homepages
for (const lang of ['zh', 'en']) {
  const path = routePath({}, lang);
  const canonical = origin + path;
  const zhUrl = origin + routePath({}, 'zh');
  const enUrl = origin + routePath({}, 'en');
  const ogImage = `${origin}/${(homeSeo.ogImage || 'media/ihr-film.webp').replace(/^\//, '')}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      personNode(lang),
      websiteNode,
      {
        '@type': 'ProfilePage',
        '@id': `${canonical}#profile`,
        url: canonical,
        name: homeSeo.seoTitle[lang],
        description: homeSeo.description[lang],
        inLanguage: lang === 'en' ? 'en' : 'zh-CN',
        dateModified: homeSeo.dateModified,
        mainEntity: { '@id': `${origin}/#person` },
      },
      {
        '@type': 'ItemList',
        name: lang === 'en' ? 'Selected Software & Case Studies' : '代表软件作品与工程复盘',
        itemListElement: stories.map((story, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${story.name[lang]} — ${flat(story.title[lang])}`,
          url: origin + routePath(story.path, lang),
        })),
      },
    ],
  };

  const navHtml = `
    <header>
      <nav aria-label="${lang === 'en' ? 'Main' : '主导航'}">
        <a href="${path}">Yifei Zhang</a>
        <a href="${path}#capabilities">${lang === 'en' ? 'How I help' : '能力与合作'}</a>
        <a href="${path}#works">${lang === 'en' ? 'Work' : '作品'}</a>
        <a href="${path}#writing">${lang === 'en' ? 'Notes & Lab' : '笔记与实验'}</a>
        <a href="${path}#contact">${lang === 'en' ? 'Contact' : '联系'}</a>
        <a href="/Yifei-Zhang-${lang.toUpperCase()}.pdf" hreflang="${lang === 'en' ? 'en' : 'zh-CN'}" download>${lang === 'en' ? 'CV (PDF)' : '下载简历'}</a>
      </nav>
    </header>`;

  const worksHtml = stories
    .map((s) => {
      const p = routePath(s.path, lang);
      const seo = articleSeo[s.id];
      return `<li><a href="${p}"><strong>${esc(s.name[lang])}</strong>: ${esc(flat(s.title[lang]))}</a> — ${esc(seo?.description[lang] || s.intro[lang])}</li>`;
    })
    .join('\n');

  const engageHtml = engagements
    .map(
      (e) =>
        `<li><h3>${esc(e.title[lang])} (${esc(e.cadence[lang])})</h3><p>${esc(e.fit[lang])} ${esc(e.deliverable[lang])}</p></li>`
    )
    .join('\n');

  const catalogHtml = catalogue
    .map((c) => `<li><strong>${esc(c.name[lang])}</strong> (${esc(c.kind[lang])}): ${esc(c.brief[lang])}</li>`)
    .join('\n');

  const bodyHtml = `${navHtml}
    <main id="main">
      <section id="intro">
        <h1>${lang === 'en' ? 'Yifei Zhang' : '张翼飞'}</h1>
        <p>${esc(homeSeo.description[lang])}</p>
        <p>${
          lang === 'en'
            ? `${numbers.reviews} panel reviews · ${numbers.dossiers}+ review dossiers · ${numbers.trainees.toLocaleString('en-US')} AI trainees · ${numbers.projects} projects (${numbers.systems} systems, ${numbers.tools} tools, ${numbers.games} games, ${numbers.apps} iOS app)`
            : `${numbers.reviews} 场评聘 · ${numbers.dossiers}+ 份评审材料 · ${numbers.trainees.toLocaleString('en-US')} 人次 AI 培训 · ${numbers.projects} 个项目（${numbers.systems} 套大型系统、${numbers.tools} 款工具、${numbers.games} 款游戏、${numbers.apps} 款 App）`
        }</p>
      </section>
      <section id="capabilities">
        <h2>${lang === 'en' ? 'Capabilities & how we can work together' : '能力、技术栈与合作方式'}</h2>
        <p>${esc(profileSnapshot.bio[lang])}</p>
        <p>${esc(profileSnapshot.stack.join(' · '))}</p>
        <ul>${engageHtml}</ul>
      </section>
      <section id="works">
        <h2>${lang === 'en' ? 'Selected work & engineering notes' : '代表作品与工程笔记'}</h2>
        <ul>${worksHtml}</ul>
      </section>
      <section id="studio">
        <h2>${lang === 'en' ? 'More software & tools' : '更多业务系统与独立产品'}</h2>
        <ul>${catalogHtml}</ul>
      </section>
      <section id="contact">
        <h2>${lang === 'en' ? 'Contact' : '联系'}</h2>
        <p><a href="mailto:${AUTHOR.email}">${AUTHOR.email}</a> · <a href="/llms.txt">llms.txt</a> · <a href="${lang === 'en' ? '/rss-en.xml' : '/rss.xml'}">RSS</a></p>
      </section>
    </main>`;

  const html = renderTemplate(template, {
    lang,
    title: homeSeo.seoTitle[lang],
    description: homeSeo.description[lang],
    keywords: homeSeo.keywords[lang],
    canonical,
    zhUrl,
    enUrl,
    ogType: 'website',
    ogImage,
    published: homeSeo.datePublished,
    modified: homeSeo.dateModified,
    jsonLd,
    bodyHtml,
  });

  const outRel = lang === 'en' ? 'en/index.html' : 'index.html';
  await writeText(outRel, html);
  allUrls.push(canonical);
}
sitemapEntries.push({
  zh: origin + routePath({}, 'zh'),
  en: origin + routePath({}, 'en'),
  lastmod: homeSeo.dateModified,
  priority: '1.0',
  changefreq: 'weekly',
});

// 2. Pre-render all 13 Bilingual Articles + Pure Markdown GEO Mirrors
for (const story of stories) {
  const seo = articleSeo[story.id];
  if (!seo) throw new Error(`Missing SEO metadata in src/content/seo.ts for story "${story.id}"`);
  const overview = overviews[story.id];
  const shot = products[story.id]?.shots[0]?.preview;
  const ogRel = (seo.ogImage || shot || 'media/ihr-film.webp').replace(/^\//, '');
  const ogImage = `${origin}/${ogRel}`;
  const zhPath = routePath(story.path, 'zh');
  const enPath = routePath(story.path, 'en');
  const zhUrl = origin + zhPath;
  const enUrl = origin + enPath;

  for (const lang of ['zh', 'en']) {
    const path = lang === 'en' ? enPath : zhPath;
    const canonical = origin + path;
    const mdUrl = `${canonical}index.md`;
    const rawMd = texts[story.id][lang];
    const cleanMd = cleanMarkdown(rawMd);
    const wordCount = lang === 'en' ? cleanMd.split(/\s+/).filter(Boolean).length : cleanMd.replace(/\s+/g, '').length;

    const graph = [
      personNode(lang),
      {
        '@type': 'TechArticle',
        '@id': `${canonical}#article`,
        headline: flat(story.title[lang]),
        alternativeHeadline: seo.seoTitle[lang],
        description: seo.description[lang],
        inLanguage: lang === 'en' ? 'en' : 'zh-CN',
        datePublished: seo.datePublished,
        dateModified: seo.dateModified,
        keywords: seo.keywords[lang].join(', '),
        wordCount,
        image: ogImage,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        author: { '@id': `${origin}/#person` },
        publisher: { '@id': `${origin}/#person` },
        about: overview?.stack || [story.field[lang]],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: lang === 'en' ? 'Home' : '首页',
            item: lang === 'en' ? `${origin}/en/` : `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name:
              story.section === 'works'
                ? lang === 'en'
                  ? 'Work'
                  : '作品'
                : lang === 'en'
                  ? 'Notes'
                  : '工程笔记',
            item: `${lang === 'en' ? `${origin}/en/` : `${origin}/`}#${story.section === 'works' ? 'works' : 'writing'}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: flat(story.title[lang]),
            item: canonical,
          },
        ],
      },
    ];

    const media = story.id === 'ihr' ? [
      [seen.title[lang] + ' · 01:00', origin + '/media/' + seen.file + '.mp4'],
      [ihrGuide.name[lang] + ' · PDF', origin + '/' + ihrGuide.pdf],
    ] : [];
    if (story.id === 'ihr') {
      graph.push({
        '@type': 'VideoObject',
        '@id': canonical + '#seen',
        name: seen.title[lang],
        description: seen.teaser[lang],
        contentUrl: media[0][1],
        thumbnailUrl: origin + '/media/' + seen.file + '-film.webp',
        inLanguage: 'zh-CN',
        duration: 'PT1M',
        uploadDate: '2026-12-30',
        isPartOf: { '@id': canonical + '#article' },
      });
    }
    if (seo.software) {
      graph.push({
        '@type': 'SoftwareApplication',
        name: seo.software.name[lang],
        applicationCategory: seo.software.category,
        operatingSystem: seo.software.os || 'Web',
        url: seo.software.url || canonical,
        author: { '@id': `${origin}/#person` },
      });
    }

    if (seo.faq?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: seo.faq.map((item) => ({
          '@type': 'Question',
          name: item.q[lang],
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a[lang],
          },
        })),
      });
    }

    const faqHtml = seo.faq?.length
      ? `<section aria-label="${lang === 'en' ? 'FAQ' : '延伸问答'}"><h2>${lang === 'en' ? 'FAQ' : '延伸问答'}</h2><dl>${seo.faq
          .map((item) => `<dt>${esc(item.q[lang])}</dt><dd>${esc(item.a[lang])}</dd>`)
          .join('')}</dl></section>`
      : '';

    const relatedLinks = (overview?.related || [])
      .map((relId) => {
        const rel = stories.find((s) => s.id === relId);
        return rel ? `<a href="${routePath(rel.path, lang)}">${esc(rel.name[lang])} · ${esc(flat(rel.title[lang]))}</a>` : '';
      })
      .filter(Boolean)
      .join(' · ');

    const bodyHtml = `
      <main id="main">
        <article>
          <header>
            <p>${esc(story.name[lang])} · ${esc(story.field[lang])} · ${esc(seo.dateModified)}</p>
            <h1>${esc(flat(story.title[lang]))}</h1>
            <p>${esc(seo.tldr?.[lang] || seo.description[lang])}</p>
            ${overview?.stack ? `<p>${esc(overview.stack.join(' · '))}</p>` : ''}
          </header>
          ${media.length ? `<p id="ihr-media">${media.map(([title, url]) => `<a href="${esc(url)}">${esc(title)}</a>`).join(' · ')}</p>` : ''}
          ${mdToHtml(rawMd)}
          ${faqHtml}
          <footer>
            <p>${relatedLinks}</p>
            <p><a href="${lang === 'en' ? '/en/' : '/'}">${lang === 'en' ? 'Back to Yifei Zhang' : '返回张翼飞首页'}</a> · <a href="${path}index.md">Markdown</a></p>
          </footer>
        </article>
      </main>`;

    const html = renderTemplate(template, {
      lang,
      title: seo.seoTitle[lang],
      description: seo.description[lang],
      keywords: seo.keywords[lang],
      canonical,
      zhUrl,
      enUrl,
      ogType: 'article',
      ogImage,
      published: seo.datePublished,
      modified: seo.dateModified,
      mdUrl,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
      bodyHtml,
    });

    const dirRel = path.replace(/^\/|\/$/g, '');
    await writeText(`${dirRel}/index.html`, html);

    // Pure Markdown GEO mirror for LLMs / agents / CLI readers
    const mdDoc = [
      '---',
      `title: "${flat(story.title[lang]).replace(/"/g, '\\"')}"`,
      `seo_title: "${seo.seoTitle[lang].replace(/"/g, '\\"')}"`,
      `project: "${story.name[lang].replace(/"/g, '\\"')}"`,
      `url: "${canonical}"`,
      `lang: "${lang === 'en' ? 'en' : 'zh-CN'}"`,
      `author: "${lang === 'en' ? AUTHOR.nameEn : `${AUTHOR.nameZh} (${AUTHOR.nameEn})`}"`,
      `published: "${seo.datePublished}"`,
      `updated: "${seo.dateModified}"`,
      `keywords: [${seo.keywords[lang].map((k) => `"${k.replace(/"/g, '\\"')}"`).join(', ')}]`,
      ...(overview?.stack ? [`stack: [${overview.stack.map((k) => `"${k}"`).join(', ')}]`] : []),
      '---',
      '',
      `# ${flat(story.title[lang])}`,
      '',
      `> **${lang === 'en' ? 'TL;DR' : '核心结论'}**：${seo.tldr?.[lang] || seo.description[lang]}`,
      '',
      ...media.map(([title, url]) => `[${title}](${url})`),
      ...(media.length ? [''] : []),
      cleanMd,
      ...(seo.faq?.length
        ? [
            '',
            `## ${lang === 'en' ? 'Frequently Asked Questions' : '延伸问答'}`,
            '',
            ...seo.faq.flatMap((item) => [`### ${item.q[lang]}`, '', item.a[lang], '']),
          ]
        : []),
      '---',
      `${lang === 'en' ? 'Canonical URL' : '原文链接'}: ${canonical}`,
      `${lang === 'en' ? 'Author' : '作者'}: ${AUTHOR.nameZh} (${AUTHOR.nameEn}) · ${origin}/ · ${AUTHOR.email}`,
      '',
    ].join('\n');
    await writeText(`${dirRel}/index.md`, mdDoc);
    allUrls.push(canonical);
  }

  sitemapEntries.push({
    zh: zhUrl,
    en: enUrl,
    lastmod: seo.dateModified,
    priority: story.section === 'works' ? '0.9' : '0.8',
    changefreq: 'monthly',
  });
}

// 3. Pre-render Special Interactive Pages (/note/flight/ and /work/ihr-analysis/)
for (const [id, place] of [
  ['flight', { note: 'flight' }],
  ['ihr-analysis', { work: 'ihr-analysis' }],
]) {
  const seo = specialSeo[id];
  const zhUrl = origin + routePath(place, 'zh');
  const enUrl = origin + routePath(place, 'en');
  const ogImage = `${origin}/${(seo.ogImage || 'media/ihr-film.webp').replace(/^\//, '')}`;
  for (const lang of ['zh', 'en']) {
    const path = routePath(place, lang);
    const canonical = origin + path;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        personNode(lang),
        {
          '@type': 'WebApplication',
          name: seo.seoTitle[lang],
          description: seo.description[lang],
          url: canonical,
          applicationCategory: id === 'flight' ? 'DesignApplication' : 'BusinessApplication',
          operatingSystem: 'Web',
          inLanguage: lang === 'en' ? 'en' : 'zh-CN',
          author: { '@id': `${origin}/#person` },
        },
      ],
    };
    const bodyHtml = `
      <main id="main">
        <article>
          <h1>${esc(seo.seoTitle[lang])}</h1>
          <p>${esc(seo.tldr?.[lang] || seo.description[lang])}</p>
          <p><a href="${lang === 'en' ? '/en/' : '/'}">${lang === 'en' ? 'Back to Yifei Zhang' : '返回张翼飞首页'}</a></p>
        </article>
      </main>`;
    const html = renderTemplate(template, {
      lang,
      title: seo.seoTitle[lang],
      description: seo.description[lang],
      keywords: seo.keywords[lang],
      canonical,
      zhUrl,
      enUrl,
      ogType: 'website',
      ogImage,
      published: seo.datePublished,
      modified: seo.dateModified,
      jsonLd,
      bodyHtml,
    });
    const dirRel = path.replace(/^\/|\/$/g, '');
    await writeText(`${dirRel}/index.html`, html);
    allUrls.push(canonical);
  }
  sitemapEntries.push({
    zh: zhUrl,
    en: enUrl,
    lastmod: seo.dateModified,
    priority: '0.7',
    changefreq: 'monthly',
  });
}

// 4. robots.txt (explicitly allow major search & AI search crawlers)
const robotsTxt = `# Astra-Flight (${origin}) — Search & Generative Engine Crawling Policy
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Baiduspider
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Applebot
Allow: /

User-agent: Bytespider
Allow: /

User-agent: *
Allow: /
Disallow: /console
Disallow: /api/pulse

Sitemap: ${origin}/sitemap.xml
`;
await writeText('robots.txt', robotsTxt);

// 5. sitemap.xml (bilingual xhtml:link hreflang alternates)
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries
  .flatMap((entry) => [
    `  <url>
    <loc>${escXml(entry.zh)}</loc>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escXml(entry.zh)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escXml(entry.en)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escXml(entry.zh)}" />
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    `  <url>
    <loc>${escXml(entry.en)}</loc>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escXml(entry.zh)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escXml(entry.en)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escXml(entry.zh)}" />
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  ])
  .join('\n')}
</urlset>
`;
await writeText('sitemap.xml', sitemapXml);

// 6. RSS 2.0 feeds (ZH + EN)
for (const lang of ['zh', 'en']) {
  const selfUrl = `${origin}/${lang === 'en' ? 'rss-en.xml' : 'rss.xml'}`;
  const siteUrl = lang === 'en' ? `${origin}/en/` : `${origin}/`;
  const feedItems = [...stories]
    .sort((a, b) => (articleSeo[b.id].dateModified > articleSeo[a.id].dateModified ? 1 : -1))
    .map((story) => {
      const seo = articleSeo[story.id];
      const url = origin + routePath(story.path, lang);
      return `    <item>
      <title>${escXml(`${story.name[lang]} · ${flat(story.title[lang])}`)}</title>
      <link>${escXml(url)}</link>
      <guid isPermaLink="true">${escXml(url)}</guid>
      <pubDate>${toRfc2822(seo.dateModified)}</pubDate>
      <category>${escXml(story.field[lang])}</category>
      <description>${escXml(seo.tldr?.[lang] || seo.description[lang])}</description>
    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(lang === 'en' ? 'Yifei Zhang · Work & Engineering Notes' : '张翼飞 · 代表作品与工程笔记')}</title>
    <link>${escXml(siteUrl)}</link>
    <atom:link href="${escXml(selfUrl)}" rel="self" type="application/rss+xml" />
    <description>${escXml(homeSeo.description[lang])}</description>
    <language>${lang === 'en' ? 'en' : 'zh-cn'}</language>
    <lastBuildDate>${toRfc2822(homeSeo.dateModified)}</lastBuildDate>
${feedItems}
  </channel>
</rss>
`;
  await writeText(lang === 'en' ? 'rss-en.xml' : 'rss.xml', rssXml);
}

// 7. llms.txt & llms-full.txt (GEO / AI Retrieval Corpus)
const llmsTxt = `# ${AUTHOR.nameZh} (${AUTHOR.nameEn}) — ${AUTHOR.jobTitleZh}

> ${homeSeo.description.zh}
>
> ${homeSeo.description.en}

- Canonical Website: ${origin}/ (Chinese) · ${origin}/en/ (English)
- Contact: ${AUTHOR.email}
- Full Corpus (Markdown): ${origin}/llms-full.txt
- Project CV (PDF): ${origin}/Yifei-Zhang-ZH.pdf (ZH) · ${origin}/Yifei-Zhang-EN.pdf (EN)
- Verified Production Scale: ${numbers.reviews} panel reviews (${numbers.reviews} 场评聘), ${numbers.dossiers}+ review dossiers (${numbers.dossiers}+ 份评审材料), ${numbers.trainees.toLocaleString('en-US')} AI trainees (${numbers.trainees.toLocaleString('en-US')} 人次 AI 培训), ${numbers.projects} independent software projects (${numbers.systems} enterprise systems, ${numbers.tools} tools, ${numbers.games} games, ${numbers.apps} App Store iOS app).
- Core Stack: ${profileSnapshot.stack.join(', ')}

## Ways to Work Together / 合作方式

${engagements.map((e) => `- **${e.title.zh} (${e.title.en})** [${e.cadence.zh}]: ${e.fit.zh} Deliverable: ${e.deliverable.zh}`).join('\n')}

## Public Shipped Products / 可直接访问的独立产品

- [晴窗 Solpane (App Store iOS)](https://apps.apple.com/us/app/id6848992464): Scan window obstructions on iPhone to preview direct sunlight across the year. Support site: https://solpane.degotchi.com/
- [同行 · 小满 (Enterprise AI Interactive Course)](https://xiaoman.degotchi.com/): 6-chapter, 31-lesson open course teaching non-coders how to brief AI and build workflows.
- [开物 Kaiwu Estimator](https://gokoo.degotchi.com/tools/estimator): Interactive software scoping and effort estimator.
- [AI Radar Briefing](https://radar.degotchi.com/brief): Multi-source launch briefing and archive.
- [灵枢 iHR Interactive Workforce Study](${origin}/work/ihr-analysis/): Live 1,119-person Sankey, scatter and 11×22 skill matrix study.

## Case Studies & Engineering Notes (Chinese & English)

${stories
  .map((s) => {
    const seo = articleSeo[s.id];
    const zh = origin + routePath(s.path, 'zh');
    const en = origin + routePath(s.path, 'en');
    return `- [${s.name.zh} · ${flat(s.title.zh)}](${zh}) ([Markdown](${zh}index.md) | [EN](${en}) | [EN Markdown](${en}index.md)): ${seo.tldr?.zh || seo.description.zh}`;
  })
  .join('\n')}

## Additional Software & Tools Portfolio (${catalogue.length} entries)

${catalogue.map((c) => `- **${c.name.zh} (${c.name.en})** [${c.kind.zh}]: ${c.brief.zh}`).join('\n')}
`;
await writeText('llms.txt', llmsTxt);

const llmsFullTxt = [
  llmsTxt,
  '\n================================================================================\n',
  '# Full Case Studies & Engineering Essays (Chinese)\n',
  ...stories.map((s) => {
    const seo = articleSeo[s.id];
    const url = origin + routePath(s.path, 'zh');
    return [
      `## ${s.name.zh} · ${flat(s.title.zh)}`,
      `URL: ${url}`,
      `Keywords: ${seo.keywords.zh.join(', ')}`,
      `TL;DR: ${seo.tldr?.zh || seo.description.zh}`,
      '',
      cleanMarkdown(texts[s.id].zh),
      ...(seo.faq?.length
        ? ['', '### FAQ', ...seo.faq.map((f) => `- **Q: ${f.q.zh}**\n  A: ${f.a.zh}`)]
        : []),
      '\n---\n',
    ].join('\n');
  }),
  '\n================================================================================\n',
  '# Full Case Studies & Engineering Essays (English)\n',
  ...stories.map((s) => {
    const seo = articleSeo[s.id];
    const url = origin + routePath(s.path, 'en');
    return [
      `## ${s.name.en} · ${flat(s.title.en)}`,
      `URL: ${url}`,
      `Keywords: ${seo.keywords.en.join(', ')}`,
      `TL;DR: ${seo.tldr?.en || seo.description.en}`,
      '',
      cleanMarkdown(texts[s.id].en),
      ...(seo.faq?.length
        ? ['', '### FAQ', ...seo.faq.map((f) => `- **Q: ${f.q.en}**\n  A: ${f.a.en}`)]
        : []),
      '\n---\n',
    ].join('\n');
  }),
].join('\n');
await writeText('llms-full.txt', llmsFullTxt);

console.log(
  `SEO/GEO built: ${allUrls.length} pre-rendered HTML pages, ${stories.length * 2} Markdown mirrors, sitemap.xml, robots.txt, rss.xml, rss-en.xml, llms.txt, llms-full.txt`
);
