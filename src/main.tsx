import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useLayoutEffect } from 'react';
import './style/base.css';
import './style/hero.css';
import { SiteProvider, useSite } from './core/nav';
import { Header } from './core/Shell';
import { Media } from './core/Media';
import { Hero } from './home/Hero';
import { Capabilities } from './home/Capabilities';
import { Gallery, Writing, Archive } from './home/Projects';
import { About } from './home/About';
import { FlightLab } from './work/FlightLab';
import { findStory, flat } from './content/issue';
import { Reader } from './reading/Reader';
const Explorer = lazy(() => import('./studies/talent/Explorer'));
function Site() {
  const { route, lang, t } = useSite();
  const analysis = route.work === 'ihr-analysis';
  const lab = route.note === 'flight';
  const story = findStory(route);
  const title = analysis ? t('灵枢 · 交互分析', 'Lingshu · Interactive study') : lab ? t('机械飞鸟', 'In Flight') : story ? flat(story.title[lang]) : '';
  const desc =
    story?.intro[lang] ||
    t(
      '张翼飞的项目与文章。灵枢 iHR、衡绩、AgentPlatform、同行，以及声音、游戏与影像。',
      'Yifei Zhang’s portfolio of software, research, teaching, music, games and films.'
    );
  useLayoutEffect(() => {
    const name = lang === 'zh' ? '张翼飞' : 'Yifei Zhang';
    document.title = title
      ? title + ' · ' + name
      : t('张翼飞 · Yifei Zhang', 'Yifei Zhang · Work and writing');
    document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [title, desc, lang, t]);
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
            <Gallery />
            <Capabilities />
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
