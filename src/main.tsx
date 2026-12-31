import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import './style/base.css';
import './style/hero.css';
import { SiteProvider, useSite } from './core/nav';
import { observeHomeSections, trackPage } from './core/pulse';
import { Header } from './core/Shell';
import { Media } from './core/Media';
import { Hero } from './home/Hero';
import { Capabilities } from './home/Capabilities';
import { Gallery, Writing, Archive } from './home/Projects';
import { About } from './home/About';
import { FlightLab } from './work/FlightLab';
import { findStory, flat } from './content/issue';
import { articleSeo, canonicalUrl, homeSeo, routePath, SITE_ORIGIN, specialSeo } from './content/seo';
import { products } from './content/screens';
import { Reader } from './reading/Reader';
const Explorer = lazy(() => import('./studies/talent/Explorer'));
function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  document.querySelector(selector)?.setAttribute(attr, value);
}
function Site() {
  const { route, lang, t } = useSite();
  const analysis = route.work === 'ihr-analysis';
  const lab = route.note === 'flight';
  const story = findStory(route);
  const seo = analysis
    ? specialSeo['ihr-analysis']
    : lab
      ? specialSeo.flight
      : story
        ? articleSeo[story.id]
        : homeSeo;
  const pageTitle = seo.seoTitle[lang] || (story ? flat(story.title[lang]) : t('张翼飞 · Yifei Zhang', 'Yifei Zhang · Work and writing'));
  const desc = seo.description[lang] || story?.intro[lang] || homeSeo.description[lang];
  const place = analysis ? { work: 'ihr-analysis' } : lab ? { note: 'flight' } : story ? story.path : {};
  const url = canonicalUrl(place, lang);
  const shot = story ? products[story.id]?.shots[0]?.preview : undefined;
  const ogImg = SITE_ORIGIN + '/' + (seo.ogImage || shot || 'media/ihr-film.webp').replace(/^\//, '');
  useLayoutEffect(() => {
    document.title = pageTitle;
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[name="keywords"]', 'content', seo.keywords[lang].join(', '));
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('link[rel="alternate"][hreflang="zh-CN"]', 'href', canonicalUrl(place, 'zh'));
    setMeta('link[rel="alternate"][hreflang="en"]', 'href', canonicalUrl(place, 'en'));
    setMeta('link[rel="alternate"][hreflang="x-default"]', 'href', canonicalUrl(place, 'zh'));
    setMeta('meta[property="og:type"]', 'content', story ? 'article' : 'website');
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:image"]', 'content', ogImg);
    setMeta('meta[property="og:locale"]', 'content', lang === 'zh' ? 'zh_CN' : 'en_US');
    setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    setMeta('meta[name="twitter:description"]', 'content', desc);
    setMeta('meta[name="twitter:image"]', 'content', ogImg);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [pageTitle, desc, lang, url, ogImg, story, seo]);
  useEffect(() => {
    const path = routePath(place, lang);
    const target = analysis ? 'ihr-analysis' : lab ? 'flight' : story ? story.id : 'home';
    const label = analysis
      ? '进入灵枢交互数据大屏 Demo'
      : lab
        ? '进入机械飞鸟 3D 拆解室'
        : story
          ? `${story.section === 'writing' ? '阅读笔记' : '查看项目'} · ${story.name.zh}（${flat(story.title.zh)}）`
          : '进入个人主页';
    trackPage(path, target, label, lang);
    if (!story && !analysis && !lab) return observeHomeSections();
  }, [analysis, lab, story, lang]);
  return (
    <>
      {!story && !analysis && <Header />}
      <main id="main" tabIndex={-1}>
        {analysis ? (
          <Suspense fallback={<div role="status" className="study-loading">{t('正在打开灵枢分析…', 'Opening study…')}</div>}>
            <Explorer />
          </Suspense>
        ) : lab ? (
          <FlightLab />
        ) : story ? (
          <Reader key={story.id} story={story} />
        ) : (
          <>
            <Hero />
            <Capabilities />
            <Gallery />
            <Writing />
            <Archive />
            <About />
          </>
        )}
      </main>
      <Media />
    </>
  );
}
const view = import.meta.hot?.data.flightView ?? createRoot(document.getElementById('root')!);
if (import.meta.hot) import.meta.hot.data.flightView = view;
view.render(
  <SiteProvider>
    <Site />
  </SiteProvider>
);
