import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSite, asset, Link } from '../../core/nav';
import { Mark } from '../../core/Shell';
import { Icon } from '../../core/icon';
import { products, pad } from '../../content/screens';
import { type Pick, type View, people, labels, num, pct, colors, matches, median, describe } from './data';
import { Flow } from './Flow';
import { Scatter } from './Scatter';
import { Skills } from './Skills';
import { Groups } from './Groups';
import './talent.css';

const views: View[] = ['flow', 'scatter', 'skills'];
const report = products['talent-report'];
const panels = { flow: Flow, scatter: Scatter, skills: Skills };
const initialView = (): View =>
  location.hash === '#scatter' ? 'scatter' : location.hash === '#skills' ? 'skills' : 'flow';
const same = (a: Pick, b: Pick) => JSON.stringify(a) === JSON.stringify(b);
export default function Explorer() {
  const { lang, setLang, t, tick, openMedia } = useSite();
  const [view, switchTo] = useState<View>(initialView);
  const [picks, apply] = useState<Pick[]>([]);
  const canvas = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(0);
  useLayoutEffect(() => {
    const container = canvas.current!;
    const update = () => resize(Math.floor(container.getBoundingClientRect().width));
    update();
    const watcher = new ResizeObserver(update);
    watcher.observe(container);
    return () => watcher.disconnect();
  }, []);
  const names = t('人员流向,投入与评审,技能矩阵', 'People flows,Days & scores,Skills matrix').split(',');
  const { axes } = labels(lang);
  const active = picks.find((p) => p.kind === view);
  const base = useMemo(() => people.filter((p) => picks.every((f) => f.kind === view || matches(p, f))), [picks, view]);
  const rows = useMemo(() => active ? base.filter((p) => matches(p, active)) : base, [active, base]);
  const teamCount = new Set(rows.map((p) => p.team)).size;
  const effort = rows.reduce((n, p) => n + p.days, 0);
  const score = median(rows.map((p) => p.rating));
  const signals = [16, 39].map((n) => {
    const source = people.filter((p) => p.observed === n && picks.every((f) => f.kind === 'coverage' || matches(p, f)));
    return { n, total: source.length, alerts: source.filter((p) => p.flagged).length };
  });
  function choose(pick: Pick) {
    tick('choose');
    apply((old) => {
      const cleaned = old.filter((p) => p.kind !== pick.kind);
      return old.some((p) => same(p, pick)) ? cleaned : [...cleaned, pick];
    });
  }
  function change(key: View) {
    switchTo(key);
    tick('lift');
    const url = new URL(location.href);
    url.hash = key === 'flow' ? '' : key;
    history.replaceState(history.state, '', url);
  }
  const Current = panels[view];
  const showReport = () => openMedia({ product: 'talent-report', index: 0 });
  const totalFlags = rows.filter((p) => p.flagged).length;
  return <article className="ta">
    <div className="ta-dark">
      <div className="ta-frame">
        <header className="ta-bar">
          <Link className="ta-back" section="case-ihr"><Mark /><Icon name="left" size={15} />{t('返回作品', 'Work')}</Link>
          <div className="ta-trail"><span />{t('灵枢 iHR', 'Lingshu iHR')} <span>/</span> {t('交互分析', 'Interactive study')}</div>
          <div className="ta-downloads">
            <button type="button" onClick={showReport}><Icon name="list" size={16} />{t('系统原报告', 'Source report')}</button>
            <a href={asset(report.workbook!)} download="iHR-2026.xlsx"><Icon name="download" size={15} />{t('工作簿', 'Workbook')} <span>XLSX</span></a>
            <button type="button" className="ta-lang" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>{t('EN', '中文')}</button>
          </div>
        </header>
        <div className="ta-lede">
          <div>
            <p className="ta-edition"><i />{t('灵枢 iHR', 'LINGSHU iHR')} <span> / </span> 2026 <span> / </span> {t('演示数据', 'DEMO COHORT')}</p>
            <h1>{t('跨组调配与负荷复核', 'Staffing across teams')}</h1>
          </div>
          <dl className="ta-stats">
            <div><dt>{t('入选人数', 'Selected')}</dt><dd>{num(rows.length)}</dd></div>
            <div><dt>{t('小组', 'Teams')}</dt><dd>{teamCount}</dd></div>
            <div><dt>{t('全年项目人天', 'Person-days')}</dt><dd>{num(effort)}</dd></div>
            <div><dt>{t('得分率中位数', 'Median score')}</dt><dd>{num(score)}<span>%</span></dd></div>
          </dl>
        </div>
        <div className="ta-control">
          <div className="ta-views" role="group" aria-label={t('选择图表', 'Choose chart')}>
            {views.map((key, i) => (
              <button type="button" key={key} data-view={key} aria-pressed={view === key} onClick={() => change(key)}>
                <span>{pad(i + 1)}</span>{names[i]}
              </button>
            ))}
          </div>
          <div className="ta-chapter"><span>{view === 'flow' ? t('4 层 · 3 段关联', '4 levels · 3 transitions') :
            view === 'scatter' ? t('按人绘制 · 全员中位线', 'Individual points · Overall medians') : t('11 个部门 · 22 项技能', '11 departments · 22 skills')}</span></div>
        </div>
        <div className="ta-filters" aria-live="polite">
          {picks.length ? <>
            <span>{num(rows.length)} / {num(people.length)}</span>
            {picks.map((p) => <button type="button" key={p.kind}
              aria-label={t('取消筛选 ', 'Remove filter ') + describe(p, lang)}
              onClick={() => choose(p)}>{describe(p, lang)}<Icon name="close" size={13} /></button>)}
            <button type="button" className="ta-clear" onClick={() => apply([])}><Icon name="replay" size={14} />{t('重置', 'Reset')}</button>
          </> : <>
            {view === 'skills' ? t('哪些技能只能从一个部门找到？', 'Which skills are concentrated in one department?') :
              view === 'scatter' ? t('投入相近的人，评审表现有多大差异？', 'How far apart are scores at similar levels of project effort?') :
              t('跨组借人，先找谁具备需要的技能，再核实近期负荷。', 'Start with the skill you need. Check recent workload before borrowing from a team.')}
            <span className="ta-total">{num(people.length)} / {num(people.length)}</span>
          </>}
        </div>
        <div className="ta-canvas" ref={canvas}>
          {!!width && <Current key={view} base={base} rows={rows} picks={picks} choose={choose} width={width} />}
        </div>
        <div className="ta-legend" role="group" aria-label={t('按主技能群筛选', 'Filter by primary skill family')}>
          {view === 'skills' ? axes[2].map((name, i) => (
            <span key={name}><i style={{ background: colors[i] }} />{name}</span>
          )) : axes[2].map((name, i) => {
            const pick: Pick = { kind: 'flow', axis: 2, id: i };
            const allowed = people.filter((r) => r.axes[2] === i && picks.every((p) => p.kind === 'flow' || matches(r, p))).length;
            const count = rows.filter((r) => r.axes[2] === i).length;
            return <button type="button" key={name} aria-pressed={picks.some((p) => same(pick, p))}
              disabled={!allowed} onClick={() => choose(pick)}>
              <i style={{ background: colors[i] }} />{name}<b>{count}</b>
            </button>;
          })}
        </div>
      </div>
    </div>
    <div className="ta-frame">
      <section className="ta-check">
        <div>
          <span className="ta-kicker">{t('复核  /  近三个月考勤', 'CHECK  /  THREE MONTHS OF ATTENDANCE')}</span>
          <h2>{t('有 ' + num(totalFlags) + ' 条预警，先看分母。', num(totalFlags) + (totalFlags === 1 ? ' alert. ' : ' alerts. ') + 'Check the denominator.')}</h2>
          <p>{t('同样是三个月，两批记录分别只覆盖 16 天和 39 天。记录天数会影响日均工时，排期前要先核对缺失日期。', 'Both samples span three months, but only 16 or 39 days were recorded. Check for missing dates before using daily hours to schedule work.')}</p>
        </div>
        <div className="ta-coverage">
          <div><span>{t('有记录的天数', 'Recorded days')}</span><span>{t('预警人数 / 人数', 'Flagged / people')}</span><span>{t('预警占比', 'Share')}</span></div>
          {signals.map(({ n, total, alerts }) => <button key={n} type="button" disabled={!total}
            aria-pressed={picks.some((p) => p.kind === 'coverage' && p.days === n)} onClick={() => choose({ kind: 'coverage', days: n })}>
            <strong>{n} {t('天', 'days')}</strong>
            <span className="ta-proportion"><i style={{ width: total ? pct(alerts, total) : '0' }} /></span>
            <span>{alerts} / {total}</span><b>{pct(alerts, total)}</b>
          </button>)}
        </div>
      </section>
      <Groups rows={rows} picks={picks} choose={choose} />
      <footer className="ta-end">
        <p>{t('灵枢 iHR · 智能分析', 'Lingshu iHR · Analysis')}</p>
        <button type="button" onClick={showReport}>{t('阅读六章报告', 'Read all six sections')} <Icon name="upRight" size={15} /></button>
        <a href={asset(report.pdf!)} download="iHR-2026.pdf">{t('下载报告', 'Report')} PDF <Icon name="download" size={14} /></a>
        <a href={asset(report.workbook!)} download="iHR-2026.xlsx">{t('下载七张工作表', 'Seven worksheets')} <Icon name="download" size={14} /></a>
        <Link work="ihr">{t('阅读项目案例', 'Read case study')} <Icon name="right" size={15} /></Link>
      </footer>
    </div>
  </article>;
}
