import { useLayoutEffect, useState } from 'react';
import { Link, useSite, asset } from '../core/nav';
import { Icon } from '../core/icon';
import { issue, flat, duration } from '../content/issue';
import { catalogue, featuredGames, shiba } from '../content/catalogue';
import { GamePair } from './GamePair';
import { Experience } from '../core/Experience';
import { experience, playUrl } from '../content/experience';
import { assessmentDocs, pad, products } from '../content/screens';
import { ScreenSeries, ReportLinks } from '../core/Screens';
import '../style/works.css';
import '../style/exhibition.css';

const coreWorks = [issue.ihr, issue['interview-agent'], issue.score, issue.perf, issue.agent, issue.tongxing];
const primaryNotes = [
  issue.audit,
  issue['interview-agent'],
  issue.priority,
  issue.retrieval,
  issue.score,
];
const extraNotes = [issue.workload, issue.paper, issue.chiproom, issue.danlu];
const allNotes = [...primaryNotes, ...extraNotes];

const systemIds = ['daily', 'monthly', 'decision', 'people', 'excel', 'headcount', 'salary', 'severance', 'payslip', 'infra', 'insight', 'kaiwu', 'sift', 'solpane', 'radar', 'vote', 'meal', 'ledger'].filter((id) => products[id]);
const creativeExtraIds = ['gummy', 'last-course', 'ink-riot', 'shiba'];

function RunningHead({
  id,
  title,
  label,
  serial,
  arrival = false,
}: {
  id?: string;
  title: string;
  label: string;
  serial: string;
  arrival?: boolean;
}) {
  return (
    <div className="running-head">
      <h2 className="section-title" id={id}>
        {title}
        {arrival && <span className="arrival" aria-hidden="true" />}
      </h2>
      <span className="running-en mono" aria-hidden="true">
        {label}
      </span>
      <span className="hair-rule" aria-hidden="true" />
      <span className="chapter-count mono" aria-hidden="true">
        {serial}
      </span>
    </div>
  );
}

function Feature({ story, index }: { story: (typeof coreWorks)[number]; index: number }) {
  const { t, lang, tick } = useSite();
  const item = products[story.id];
  return (
    <article id={'case-' + story.id} onPointerEnter={() => tick('touch')}
      className={'case-entry' + (index === 0 || index === coreWorks.length - 1 ? ' case-spread' : '')}>
      <div className="case-description">
        <div className="case-byline">
          <span className="mono">{pad(index + 1)}</span>
          <h3>{item.name[lang]}</h3>
        </div>
        <Link {...story.path} className="work-title-link">
          {item.heading?.[lang]} <Icon name="upRight" size={18} />
        </Link>
        <p className="case-rationale">{item.lead?.[lang]}</p>
        <div className="work-actions">
          <Experience id={story.id} />
          <ReportLinks id={story.id} />
          <Link {...story.path} section="text" className="case-more">
            {t('读项目复盘', 'Read case study')} <Icon name="right" size={15} />
          </Link>
        </div>
      </div>
      <ScreenSeries id={story.id} />
    </article>
  );
}

function ReportShelf() {
  const { t, lang, openMedia } = useSite();
  return (
    <section className="report-shelf" aria-labelledby="reports-title" id="reports">
      <div className="report-heading">
        <h3 id="reports-title">{t('评聘报告', 'Interview reports')}</h3>
        <p>{t('对照同一份材料，查看评委的追问和候选人面试前后的反馈。','See how the panel’s questions relate to the feedback before and after the interview.')}</p>
      </div>
      <div className="report-collection">
        {assessmentDocs.map((doc) => (
          <button key={doc.id} type="button" id={'record-' + doc.id} className="report-link"
            onClick={() => openMedia({ product: doc.id, index: 0 })}>
            <span className="report-cover">
              <img alt="" src={asset(products['interview-agent'].shots.find((shot) => shot.report === doc.id)?.thumb ?? doc.shots[0].thumb)} loading="lazy" />
            </span>
            <span className="report-title">{doc.name[lang]} <Icon name="expand" size={14} /></span>
            <span className="report-length mono">
              {doc.shots.length > 1
                ? t('全 ' + doc.shots.length + ' 页', doc.shots.length + ' pages')
                : t('读完整长页', 'Read full page')}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Gallery() {
  const { t } = useSite();
  return (
    <section id="works" className="exhibition frame" aria-labelledby="works-title">
      <RunningHead id="works-title" title={t('代表作品', 'Selected work')}
        label={t('SELECTED WORK', 'FIELDWORK')} serial={'01 — ' + pad(coreWorks.length)} arrival />
      <div className="casebook">
        {coreWorks.slice(0,3).map((story, index) => (
          <Feature key={story.id} story={story} index={index} />
        ))}
        <ReportShelf />
        {coreWorks.slice(3).map((story, index) => (
          <Feature key={story.id} story={story} index={index + 3} />
        ))}
      </div>
      <Link section="index" className="case-archive-link">
        {t('再看 ' + systemIds.length + ' 套系统和工具', 'Explore ' + systemIds.length + ' more products')}
        <Icon name="down" size={17} />
      </Link>
    </section>
  );
}

export function Writing() {
  const { lang, t, tick, route } = useSite();
  const [expanded, setExpanded] = useState(false);

  useLayoutEffect(() => {
    if (
      route.section &&
      extraNotes.some((s) => route.section === 'read-' + s.id)
    ) {
      setExpanded(true);
    }
  }, [route.section]);

  const visible = expanded ? allNotes : primaryNotes;

  return (
    <section id="writing" className="journal frame" aria-labelledby="writing-title">
      <div className="running-head">
        <h2 className="section-title" id="writing-title">
          {t('工程笔记', 'Engineering notes')}
        </h2>
        <span className="running-en mono" aria-hidden="true">
          {t('ENGINEERING NOTES', 'FIELD NOTES')}
        </span>
        <span className="hair-rule" aria-hidden="true" />
        <span className="chapter-count mono" aria-hidden="true">
          01 — 0{allNotes.length}
        </span>
      </div>
      <div className="notes-list">
        {visible.map((s, i) => (
          <Link
            key={s.id}
            {...s.path}
            className="essay-row"
            id={'read-' + s.id}
            onPointerEnter={() => tick('paper')}
          >
            <span className="row-no mono">0{i + 1}</span>
            <span className="note-title">{flat(s.title[lang])}</span>
            <span className="note-meta">
              {s.name[lang]}
              <span className="middot">·</span>
              {s.field[lang]}
            </span>
            <time className="mono">{duration(s, lang)}</time>
            <Icon name="upRight" size={18} />
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="notes-more"
        aria-expanded={expanded}
        onClick={() => {
          tick('paper');
          setExpanded((v) => !v);
        }}
      >
        {expanded
          ? t('收起更多笔记', 'Show fewer notes')
          : t(`展开全部 ${allNotes.length} 篇笔记`, `Show all ${allNotes.length} notes`)}
        <Icon name={expanded ? 'send' : 'down'} size={15} />
      </button>
    </section>
  );
}

export function Archive() {
  const { lang, t, tick, openMedia, route } = useSite();
  const [tab, setTab] = useState<'creative' | 'systems'>('creative');
  const [extrasOpen, setExtrasOpen] = useState(false);

  const systemItems = systemIds
    .map((id) => catalogue.find((e) => e.id === id)!)
    .filter(Boolean);
  const creativeExtras = creativeExtraIds
    .map((id) => catalogue.find((e) => e.id === id)!)
    .filter(Boolean);

  useLayoutEffect(() => {
    const slug = route.work || (route.section?.startsWith('record-') ? route.section.slice(7) : '');
    if (route.section === 'index' || (slug && systemIds.includes(slug))) {
      setTab('systems');
      if (slug) {
        requestAnimationFrame(() =>
          document.getElementById('record-' + slug)?.scrollIntoView({ block: 'center' })
        );
      }
      return;
    }
    const featured = featuredGames.some((game) => game.id === slug);
    if (route.section === 'games' || route.section === 'studio' || featured) {
      setTab('creative');
      return;
    }
    if (slug && creativeExtraIds.includes(slug)) {
      setTab('creative');
      setExtrasOpen(true);
      requestAnimationFrame(() =>
        document.getElementById('record-' + slug)?.scrollIntoView({ block: 'center' })
      );
    }
  }, [route.work, route.section]);

  function renderRecord(item: (typeof catalogue)[number], idx: number) {
    const { release } = experience(item.id);
    const album = products[item.id];
    if (album) {
      return (
        <div key={item.id} className="record album-record" id={'record-' + item.id} tabIndex={-1}>
          <span className="row-no mono">{pad(idx + 1)}</span>
          <button type="button" className="album-name" onClick={() => openMedia({ product: item.id, index: 0 })}>
            <img src={asset(album.shots[0].thumb)} alt="" loading="lazy" />
            <span>{album.name[lang]}</span>
          </button>
          <p>{item.brief[lang]}</p>
          <div className="album-actions">
            {release && (
              <a
                href={release.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={album.name[lang] + ' · ' + release.label[lang]}
                onClick={() => tick('paper')}
              >
                {release.label[lang]} <Icon name="upRight" size={14} />
              </a>
            )}
            <button type="button" onClick={() => openMedia({ product: item.id, index: 0 })}>
              {t('看 ' + album.shots.length + ' 张', album.shots.length + ' views')}
              <Icon name="expand" size={14} />
            </button>
          </div>
        </div>
      );
    }
    const view = (
      <>
        <span className="row-no mono">{String(idx + 1).padStart(2, '0')}</span>
        <h3>{item.name[lang]}</h3>
        <p>{item.brief[lang]}</p>
        <span className="record-kind">{item.kind[lang]}</span>
        {item.gallery ? (
          <span className="record-action">
            {t('看印样', 'View print')} <Icon name="expand" size={15} />
          </span>
        ) : release ? (
          <span className="record-action">
            {release.label[lang]}
            <Icon name="upRight" size={15} />
          </span>
        ) : (
          <span className="record-end" aria-hidden="true" />
        )}
      </>
    );
    const opts = { className: 'record', id: 'record-' + item.id };
    return release ? (
      <a {...opts} key={item.id} href={release.url} target="_blank" rel="noopener noreferrer">
        {view}
      </a>
    ) : item.gallery ? (
      <button {...opts} key={item.id} onClick={() => openMedia({ gallery: shiba, index: 0 })}>
        {view}
      </button>
    ) : (
      <div {...opts} key={item.id} tabIndex={-1}>
        {view}
      </div>
    );
  }

  return (
    <section id="studio" className="archive-section frame" aria-labelledby="archive-title">
      <RunningHead
        id="archive-title"
        title={t('更多交付与创意实验', 'More work & studio lab')}
        label={t('STUDIO & ARCHIVE', 'ARCHIVE')}
        serial="02"
      />
      <div
        className="archive-tabs"
        role="tablist"
        aria-label={t('更多交付与创意实验分类', 'Archive categories')}
      >
        <button
          id="tab-creative"
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'creative'}
          aria-controls="panel-creative"
          onClick={() => {
            tick('touch');
            setTab('creative');
          }}
        >
          {t('声音、游戏与 3D 实验', 'Sound, games & 3D lab')}
        </button>
        <button
          id="tab-systems"
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'systems'}
          aria-controls="panel-systems"
          onClick={() => {
            tick('touch');
            setTab('systems');
          }}
        >
          {t('更多业务与工具系统', 'More business & tool products')}
        </button>
      </div>

      {tab === 'creative' ? (
        <div
          id="panel-creative"
          role="tabpanel"
          aria-labelledby="tab-creative"
          className="archive-panel"
        >
          <GamePair />
          <div className="work-grid archive-cards">
            {[issue.chiproom, issue.danlu].map((s, i) => (
              <article
                key={s.id}
                id={'case-' + s.id}
                className="work-card"
                onPointerEnter={() => tick('touch')}
              >
                <button className="work-thumb studio-photo" onClick={() => openMedia({ product: s.id, index: 0 })}>
                  <img src={asset(products[s.id].shots[0].preview)} alt={s.name[lang] + t('实拍', ' screenshots')} loading="lazy" />
                  <Icon name="expand" size={17} />
                </button>
                <div className="work-meta">
                  <b>{s.name[lang]}</b>
                  <span>{s.field[lang]}</span>
                  <small className="mono">{pad(featuredGames.length + i + 1)}</small>
                </div>
                <Link {...s.path} className="work-title-link">
                  <h3 className="work-title">
                    {flat(s.title[lang])}
                    <Icon name="upRight" size={18} />
                  </h3>
                </Link>
                <p className="work-summary">{s.intro[lang]}</p>
                <div className="work-actions">
                  {i === 0 ? (
                    <Link {...s.path} section="try" className="play-entry">
                      <Icon name="sound" size={16} />
                      {t('直接弹一段', 'Play the keys')}
                    </Link>
                  ) : (
                    <a
                      className="play-entry"
                      href={playUrl(s.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon name="play" size={16} />
                      {t('打开游戏', 'Play in Chinese')}
                    </a>
                  )}
                  <Link {...s.path} section={i ? 'sounds' : 'text'} className="work-read">
                    {i ? t('听声音设计', 'Hear sounds') : t('读手记', 'Read story')}
                    <Icon name="upRight" size={15} />
                  </Link>
                </div>
              </article>
            ))}

            <article className="work-card" id="case-flight" onPointerEnter={() => tick('touch')}>
              <Link note="flight" className="work-thumb" tabIndex={-1} aria-hidden="true">
                <div className="edition-plate">
                  <div className="print">
                    <img
                      src={asset('flight/study.webp')}
                      width={900}
                      height={720}
                      loading="lazy"
                      alt=""
                    />
                  </div>
                </div>
              </Link>
              <div className="work-meta">
                <b>{t('机械飞鸟 3D', 'In Flight 3D')}</b>
                <span>Blender · Three.js · GLSL</span>
                <small className="mono">{pad(featuredGames.length + 3)}</small>
              </div>
              <Link note="flight" className="work-title-link">
                <h3 className="work-title">
                  {t('拆解 822 个零件与 58 组转轴', 'Exploding 822 parts and 58 pivots')}
                  <Icon name="upRight" size={18} />
                </h3>
              </Link>
              <p className="work-summary">
                {t(
                  '首页机械飞鸟的交互实验室：支持透视、线框、按关节拆解并导出定制海报。',
                  'Interactive 3D lab for the cover bird: X-ray, mesh views, joint explosion and poster export.'
                )}
              </p>
              <div className="work-actions">
                <Link note="flight" className="work-read">
                  {t('进入 3D 拆解室', 'Open 3D lab')}
                  <Icon name="upRight" size={15} />
                </Link>
              </div>
            </article>
          </div>

          <details
            className="archive-extras"
            open={extrasOpen}
            onToggle={(e) => setExtrasOpen(e.currentTarget.open)}
          >
            <summary onClick={() => tick('paper')}>
              <span>
                {t(
                  '更多视觉实验、小游戏与印刷品（5 项）',
                  'More visual studies, mini-games & print (5)'
                )}
              </span>
              <Icon name="down" size={16} />
            </summary>
            <div className="bound-list">
              <Link work="paper" className="record" id="record-paper">
                <span className="row-no mono">01</span>
                <h3>paperprint-fx</h3>
                <p>{issue.paper.intro[lang]}</p>
                <span className="record-kind">{issue.paper.field[lang]}</span>
                <span className="record-action">
                  {t('看实验', 'View study')} <Icon name="upRight" size={15} />
                </span>
              </Link>
              {creativeExtras.map((item, idx) => renderRecord(item, idx + 1))}
            </div>
          </details>
        </div>
      ) : (
        <div
          id="panel-systems"
          role="tabpanel"
          aria-labelledby="tab-systems"
          className="archive-panel"
        >
          <div className="bound-list" id="index">
            {systemItems.map((item, idx) => renderRecord(item, idx))}
          </div>
        </div>
      )}
    </section>
  );
}
