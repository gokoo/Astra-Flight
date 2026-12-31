import {
  useState,
  useRef,
  useMemo,
  useEffect,
  useLayoutEffect,
  type ReactNode,
  type MouseEvent,
  type RefObject,
} from 'react';
import { Link, useSite, asset, href } from '../core/nav';
import { track } from '../core/pulse';
import { Icon } from '../core/icon';
import { Mark } from '../core/Shell';
import { Experience } from '../core/Experience';
import { LingshuMedia } from './LingshuMedia';
import { ScreenSeries, ReportLinks } from '../core/Screens';
import { Copy } from './Copy';
import { content, duration, flat, issue, type Story } from '../content/issue';
import { overviews } from '../content/practice';
import { products } from '../content/screens';
import { articleSeo } from '../content/seo';
import { references } from './references';
import { Illustration, numbered } from './Figures';
import Keys from '../studies/Keys';
import '../style/reader.css';

const collection = ['ihr', 'priority', 'retrieval', 'workload'];
const RING_C = 2 * Math.PI * 7.5;
const landing = (story: Story) => (story.section === 'writing' ? 'read-' : 'case-') + story.id;

function Return({ story, compact = false }: { story: Story; compact?: boolean }) {
  const { t, lang, to } = useSite();
  const at = landing(story);
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (history.state?.origin === 'home' && history.state.originLang === lang) history.back();
    else to({ section: at }, true);
  };
  const label =
    story.section === 'writing'
      ? t('笔记', 'Notes')
      : story.section === 'studio'
        ? t('实验', 'Lab')
        : t('作品', 'Work');
  return (
    <a className="return-link" href={href({ lang, section: at })} onClick={go}>
      <Icon name="left" size={16} />
      <span>{compact ? label : `${t('返回', 'Back to')} ${label}`}</span>
    </a>
  );
}

function ProjectOverview({ story }: { story: Story }) {
  const { lang, t } = useSite();
  const { id } = story;
  const overview = overviews[id];
  const lead = overview?.summary ?? overview?.problem ?? story.intro;
  const related = overview?.related?.filter((key) => key !== id && issue[key]);
  return (
    <section
      className="project-overview"
      id="overview"
      aria-labelledby="overview-title"
      data-reading-anchor
    >
      <h2 id="overview-title" className="sr-only">
        {t('导读', 'Introduction')}
      </h2>
      <p className="reader-lead">{lead[lang]}</p>
      <div className="reader-actions" id={id === 'danlu' ? 'try' : undefined}>
        <Experience id={id}>
          {id === 'chiproom' && (
            <Link {...story.path} section="try">
              {t('试弹', 'Play the keys')} <Icon name="sound" size={15} />
            </Link>
          )}
          <Link {...story.path} section="text" className="reader-start">
            {story.section === 'works' ? t('读案例', 'Read the case study') : t('读正文', 'Read the article')}
            <Icon name="down" size={14} />
          </Link>
        </Experience>
        <ReportLinks id={id} />
      </div>
      {!!related?.length && (
        <nav className="reader-related" aria-label={t('相关笔记', 'Related notes')}>
          <span>{t('相关笔记', 'Related notes')}</span>
          {related.map((key) => (
            <Link key={key} {...issue[key].path}>
              {issue[key].field[lang]}
              <Icon name="upRight" size={13} />
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}

function EditionTop({ story }: { story: Story }) {
  const { lang, t } = useSite();
  const { id } = story;
  return (
    <header className={'lead-page for-' + story.id}>
      <div className="front-text">
        <div className="story-eyebrow mono">
          <span>{story.name[lang]}</span>
          <span>{story.field[lang]}</span>
          <span>{duration(story, lang)}</span>
        </div>
        <h1 tabIndex={-1}>{flat(story.title[lang])}</h1>
        <ProjectOverview story={story} />
      </div>
      {id === 'ihr' && <LingshuMedia />}
      {!!products[id]?.shots.length && (
        <div className="reader-screens" id="project-screens" data-reading-anchor>
          <ScreenSeries id={id} />
        </div>
      )}
      {id === 'chiproom' && (
        <section className="study" id="try" aria-label={t('芯音室乐器', 'Chiproom instrument')}>
          <Keys />
        </section>
      )}
    </header>
  );
}

type Block = {
  id: string;
  kind: 'text' | 'heading' | 'quote' | 'illustration';
  raw: string;
  index: number;
};

export function parse(copy: string) {
  let chapter = 0,
    fig = 0;
  return copy.split(/\n{2,}/).map((raw, i): Block => {
    const id = 'line-' + (i + 1);
    if (raw.startsWith('## '))
      return { id: 'part-' + ++chapter, index: chapter, kind: 'heading', raw: raw.slice(3) };
    if (raw.startsWith('::'))
      return {
        id: raw === '::sfx' ? 'sounds' : id,
        index: numbered(raw.slice(2)) ? ++fig : 0,
        kind: 'illustration',
        raw: raw.slice(2),
      };
    if (raw.startsWith('> ')) return { id, index: i, kind: 'quote', raw: raw.slice(2) };
    return { id, index: i, kind: 'text', raw };
  });
}

function inline(text: string): ReactNode {
  const bits = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return bits.map((s, i) =>
    s.startsWith('**') ? (
      <strong key={i}>{s.slice(2, -2)}</strong>
    ) : s.startsWith('`') ? (
      <code key={i}>{s.slice(1, -1)}</code>
    ) : (
      s
    )
  );
}

function Contents({
  story,
  sections,
  active,
  ringRef,
}: {
  story: Story;
  sections: Block[];
  active: string;
  ringRef: RefObject<SVGCircleElement | null>;
}) {
  const { t, lang, route } = useSite();
  const [unfold, show] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const currentHeading = sections.find((s) => s.id === active)?.raw;

  useEffect(() => {
    if (!unfold) return;
    const away = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) show(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        show(false);
        ref.current?.querySelector('button')?.focus();
      }
    };
    window.addEventListener('pointerdown', away);
    window.addEventListener('focusin', away);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('focusin', away);
      window.removeEventListener('keydown', key);
    };
  }, [unfold]);
  useEffect(() => show(false), [route]);

  return (
    <nav
      className={'contents ' + (unfold ? 'unfold' : '')}
      ref={ref}
      aria-label={t('本篇目录', 'Contents')}
    >
      <button
        className="toc-toggle"
        aria-expanded={unfold}
        aria-controls="reading-parts"
        onClick={() => show(!unfold)}
      >
        <svg className="progress-ring" viewBox="0 0 20 20" aria-hidden="true">
          <circle className="ring-track" cx="10" cy="10" r="7.5" />
          <circle
            ref={ringRef}
            className="ring-fill"
            cx="10"
            cy="10"
            r="7.5"
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C}
          />
        </svg>
        <span className="dock-label">{currentHeading ?? story.name[lang]}</span>
        <span className="toc-word">{t('目录', 'Contents')}</span>
        <Icon name={unfold ? 'close' : 'down'} size={14} />
      </button>
      <ol id="reading-parts">
        <li>
          <Link
            {...story.path}
            section="cover"
            aria-current={!active ? 'location' : undefined}
            onClick={() => show(false)}
          >
            <span>{t('开篇', 'Overview')}</span>
          </Link>
        </li>
        {sections.map((p) => (
          <li key={p.id}>
            <Link
              {...story.path}
              section={p.id}
              aria-current={active === p.id ? 'location' : undefined}
              onClick={() => show(false)}
            >
              <span>{p.raw}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Reader({ story }: { story: Story }) {
  const { lang, t, setLang, openMedia, tick } = useSite();
  const blocks = useMemo(() => parse(content(story.id, lang)), [lang, story]);
  const sections = useMemo(() => blocks.filter((b) => b.kind === 'heading'), [blocks]);
  const ref = references[story.id];
  const invitation = overviews[story.id]?.invitation;
  const nextStory = issue[story.next];
  const [active, setActive] = useState('');
  const body = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useLayoutEffect(() => {
    const box = body.current!,
      bar = progress.current!;
    const headings = sections.map((s) => document.getElementById(s.id)!);
    let handle = 0,
      last = '';
    function paint() {
      handle = 0;
      const screen = box.getBoundingClientRect();
      const y = Math.min(1, Math.max(0, -screen.top / Math.max(screen.height - innerHeight, 1)));
      bar.style.transform = 'scaleX(' + y + ')';
      if (ring.current) {
        ring.current.style.strokeDashoffset = String(RING_C * (1 - y));
      }
      const watched =
        y >= 0.999
          ? (headings.at(-1)?.id ?? '')
          : (headings
              .filter((h) => h?.getBoundingClientRect().top < Math.max(130, innerHeight * 0.26))
              .pop()?.id ?? '');
      if (last !== watched) {
        last = watched;
        setActive(watched);
      }
    }
    const scroll = () => {
      if (!handle) handle = requestAnimationFrame(paint);
    };
    paint();
    const resize = new ResizeObserver(scroll);
    resize.observe(box);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    return () => {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      resize.disconnect();
      cancelAnimationFrame(handle);
    };
  }, [sections]);

  return (
    <article className={'monograph read-' + story.id} id="cover" ref={body}>
      <div className="reading-bar reading-dock">
        <Link {...story.path} className="skip" section="text">
          {t('跳到正文', 'Skip to article')}
        </Link>
        <div className="reading-left">
          <Link className="reading-home" aria-label={t('Yifei Zhang 首页', 'Yifei Zhang, home')}>
            <Mark />
          </Link>
          <Return story={story} compact />
        </div>
        {!!sections.length && (
          <Contents story={story} sections={sections} active={active} ringRef={ring} />
        )}
        <div className="reading-tools">
          <button
            className="reading-find"
            aria-label={t('查找与问答 ⌘K', 'Search and questions ⌘K')}
            title={t('查找与问答 ⌘K', 'Search and questions ⌘K')}
            aria-keyshortcuts="Meta+K Control+K /"
            onClick={() => {
              tick('paper');
              openMedia({ query: '' });
            }}
          >
            <Icon name="search" size={15} weight={1.9} />
            <kbd className="finder-kbd" aria-hidden="true">
              ⌘K
            </kbd>
          </button>
          <button
            className="language"
            aria-label={t('EN · View in English', '中 · 切换到中文')}
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
          >
            {t('EN', '中')}
          </button>
          <Copy value={new URL(href({ ...story.path, lang }), location.origin).href} />
        </div>
        <div className="read-meter" ref={progress} aria-hidden="true" />
      </div>
      <EditionTop story={story} />
      <div className="reading-grid" id="text">
        <div className="longform">
          {blocks.map((b) => {
            const props = { id: b.id, 'data-reading-anchor': true };
            if (b.kind === 'heading')
              return (
                <h2 {...props} key={b.id}>
                  {b.raw}
                </h2>
              );
            if (b.kind === 'illustration')
              return (
                <div {...props} key={b.id} className={'illustration block-' + b.raw}>
                  <Illustration kind={b.raw} index={b.index} />
                </div>
              );
            if (b.kind === 'quote')
              return (
                <blockquote {...props} key={b.id}>
                  {inline(b.raw)}
                </blockquote>
              );
            return (
              <p {...props} key={b.id}>
                {inline(b.raw)}
              </p>
            );
          })}
        </div>
        {story.id === 'chiproom' && (
          <Link {...story.path} section="try" className="play-entry back-to-keys">
            {t('回到琴键', 'Back to the keys')}
            <Icon name="send" size={16} />
          </Link>
        )}
        <div className="reader-closing">
          <aside className="postscript">
            <details>
              <summary>
                {t('资料与说明', 'Sources and notes')}
                <Icon name="down" size={16} />
              </summary>
              <div className="reference-info">
                <p>{ref.remark[lang]}</p>
                <ul>
                  {ref.sources.map((id) => (
                    <li key={id}>{id}</li>
                  ))}
                </ul>
                <p>
                  {lang === 'zh' ? (
                    <>我负责{story.role.zh}。</>
                  ) : (
                    <>Role: {story.role.en}.</>
                  )}{' '}
                  {story.id === 'ihr' &&
                    t('项目开发中使用了 AI 编程工具。', 'I used AI coding tools during development.')}
                </p>
              </div>
            </details>
            {articleSeo[story.id]?.faq?.length ? (
              <details
                className="postscript-faq"
                onToggle={(e) => {
                  if (e.currentTarget.open)
                    track('article_read', story.id, '展开延伸问答 · ' + story.name.zh);
                }}
              >
                <summary>
                  {t('延伸问答', 'Questions & answers')}
                  <Icon name="down" size={16} />
                </summary>
                <dl className="faq-list">
                  {(articleSeo[story.id]?.faq ?? []).map((item) => (
                    <div className="faq-item" key={item.q[lang]}>
                      <dt>{item.q[lang]}</dt>
                      <dd>{item.a[lang]}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ) : null}
            {collection.includes(story.id) && (
              <div className="reader-extras">
                <a
                  className="dossier-download"
                  download
                  href={asset('reading/Zhiqing-' + lang.toUpperCase() + '.pdf')}
                  onClick={() => track('resume_download', 'zhiqing_pdf', '下载灵枢 iHR 四篇合订本 PDF')}
                >
                  <Icon name="download" size={15} />
                  {t('灵枢 iHR 四篇合订本', 'Four Lingshu iHR articles')} <small>PDF</small>
                </a>
                {story.id === 'ihr' && (
                  <button className="product-film" onClick={() => openMedia({ film: 'ihr' })}>
                    <Icon name="play" size={14} />
                    {t('产品实录', 'Walkthrough')} <small>02:26</small>
                  </button>
                )}
              </div>
            )}
          </aside>
          {invitation && (
            <Link
              section="contact"
              className="reader-contact"
              id="discuss"
              data-reading-anchor
              onClick={() => track('contact_intent', story.id, '从文章底部点击「和我聊聊」 · ' + story.name.zh)}
            >
              <span>{invitation[lang]}</span>
              <span>
                {t('和我聊聊', 'Get in touch')}
                <Icon name="upRight" size={15} />
              </span>
            </Link>
          )}
        </div>
        {nextStory && nextStory.id !== story.id && (
          <nav className="reader-next" aria-label={t('继续阅读', 'Continue reading')}>
            <Link {...nextStory.path} className="next-card">
              <span className="next-meta">
                <small>{t('下一篇', 'Next')}</small>
                <span className="next-field">
                  {nextStory.name[lang]} · {nextStory.field[lang]}
                </span>
              </span>
              <span className="next-headline">
                <strong>{flat(nextStory.title[lang])}</strong>
                <Icon name="right" size={18} />
              </span>
            </Link>
          </nav>
        )}
        <footer className="reader-end">
          <Return story={story} />
          <Link className="back-up" {...story.path} section="cover">
            {t('回到篇首', 'Back to top')}
            <Icon name="send" size={14} />
          </Link>
        </footer>
      </div>
    </article>
  );
}
