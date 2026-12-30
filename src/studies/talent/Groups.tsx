import { useMemo, useState } from 'react';
import { useSite } from '../../core/nav';
import { Icon } from '../../core/icon';
import { pad } from '../../content/screens';
import { type ChartProps, type Person, groupBy, median, num, labels, pct, people, midX } from './data';
const roster = groupBy(people, (p) => p.team);

const summarize = (team: number, list: Person[]) => {
  const days = list.map((p) => p.days).sort((a, b) => a - b);
  const quantile = (q: number) => {
    const ix = q * (days.length - 1), lo = Math.floor(ix);
    return days[lo] + (days[Math.ceil(ix)] - days[lo]) * (ix - lo);
  };
  const flagged = list.filter((p) => p.flagged).length;
  return {
    team, dept: list[0].axes[0], count: list.length, size: roster.get(team)!.length,
    effort: days.reduce((sum, n) => sum + n, 0), median: quantile(.5),
    range: [days[0], quantile(.25), quantile(.75), days[days.length - 1]],
    score: median(list.map((p) => p.rating)),
    spread: list.filter((p) => p.projects > 1).length,
    skills: new Set(list.flatMap((p) => p.skills)).size,
    coverage: list.filter((p) => p.observed === 16).length,
    flagged, rate: flagged / list.length,
  };
};
type Result = ReturnType<typeof summarize>;
type Key = Exclude<keyof Result, 'range' | 'size' | 'flagged'>;
function BoxPlot({ record }: { record: Result }) {
  const x = (value: number) => (value - 60) / 130 * 126 + 2;
  const [a, b, c, d] = record.range.map(x);
  return <svg width="130" height="20" viewBox="0 0 130 20" role="img" aria-label={record.range.join(' / ')}>
    <path d={`M2 10H128M${x(midX)} 0V20`} stroke="#cacbc1" />
    <path d={`M${a} 10H${d}M${a} 6V14M${d} 6V14`} stroke="#677873" />
    <rect x={b} y="5" width={c - b} height="10" fill="#92caba" />
    <path d={`M${x(record.median)} 3V17`} stroke="#225246" strokeWidth="2.25" />
  </svg>;
}

export function Groups({ rows, picks, choose }: Pick<ChartProps, 'rows' | 'picks' | 'choose'>) {
  const { t, lang } = useSite();
  const names = labels(lang).axes[0];
  const [all, expand] = useState(false);
  const [key, sort] = useState<Key>('count');
  const [desc, reverse] = useState(true);
  const data = useMemo(() => Array.from(groupBy(rows, (p) => p.team), ([id, list]) => summarize(id, list))
    .sort((a, b) => (a[key] - b[key]) * (desc ? -1 : 1) || a.team - b.team), [rows, key, desc]);
  const titles: [Key, string][] = [
    ['team', t('小组', 'Team')], ['dept', t('部门', 'Department')], ['count', t('入选 / 在岗', 'Selected / total')],
    ['effort', t('总人天', 'Total days')], ['median', t('全年投入分布 / 中位数', 'Day distribution / median')],
    ['score', t('得分率中位数', 'Median score')], ['spread', t('多项目', '2+ projects')], ['skills', t('技能数', 'Skills')],
    ['coverage', t('记录 16 天', '16-day logs')], ['rate', t('负荷预警占比', 'Alert share')],
  ];
  function save() {
    const header = titles.map(([, name]) => name);
    header.splice(2, 1, t('入选','Selected'), t('在岗','Total'));
    header.splice(5, 1, ...t('最少人天,下四分位,中位人天,上四分位,最多人天', 'Minimum days,Q1,Median days,Q3,Maximum days').split(','));
    const lines = data.map((r) => [r.team, names[r.dept], r.count, r.size, r.effort, r.range[0], r.range[1], r.median,
      r.range[2], r.range[3], r.score.toFixed(2) + '%', r.spread, r.skills, r.coverage, pct(r.flagged, r.count)]);
    const file = new Blob(['\ufeff' + [header, ...lines].map((line) => line.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'iHR-' + data.length + '-teams-' + lang + '.csv';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  const selected = picks.find((p) => p.kind === 'team');
  return <section className="ta-groups">
    <div className="ta-section-head">
      <h2>{t('小组明细', 'Team breakdown')} <span>{data.length} / {roster.size}</span></h2>
      <button type="button" onClick={save}>{t('导出筛选结果', 'Export selection')} <span>CSV</span><Icon name="download" size={15} /></button>
    </div>
    <div className="ta-table-wrap" role="region" aria-label={t('小组明细，可横向滚动', 'Team data, scroll horizontally')} tabIndex={0}>
      <table className="ta-detail">
        <thead><tr>{titles.map(([k, label]) => <th key={k} scope="col" aria-sort={k !== key ? 'none' : desc ? 'descending' : 'ascending'}>
          <button type="button" onClick={() => { reverse(key === k ? !desc : !['team', 'dept'].includes(k)); sort(k); }}>
            {label} <span>{k === key ? desc ? '↓' : '↑' : '↕'}</span>
          </button>
        </th>)}</tr></thead>
        <tbody>{data.slice(0, all ? undefined : 8).map((r) => (
          <tr key={r.team}>
            <th scope="row"><button type="button" aria-pressed={selected?.team === r.team}
              onClick={() => choose({ kind: 'team', team: r.team })}>{t('组 ', 'T') + pad(r.team)} <span>{selected?.team === r.team ? '×' : '+'}</span></button></th>
            <td>{names[r.dept]}</td>
            <td>{r.count} <span>/ {r.size}</span></td>
            <td>{num(r.effort)}</td>
            <td><div className="ta-range"><BoxPlot record={r} />{num(r.median)}</div></td>
            <td>{num(r.score)}%</td>
            <td>{r.spread}</td>
            <td>{r.skills}</td>
            <td>{r.coverage}</td>
            <td><span className="ta-weight"><i style={{ width: pct(r.flagged, r.count) }} /></span>{pct(r.flagged, r.count)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
    <div className="ta-detail-note">
      <p>{t('点组号可联动上方图表。箱体表示中间 50% 的项目人天，细线延伸至最小和最大值。', 'Select a team to filter the charts. Boxes span the middle 50% of project days. Whiskers show the full range.')}</p>
      {data.length > 8 && <button type="button" aria-expanded={all} onClick={() => expand(!all)}>
        {all ? t('收起', 'Show fewer') : t('展开全部 ' + data.length + ' 组', 'Show all ' + data.length + ' teams')} <Icon name={all ? 'minus' : 'plus'} size={15} />
      </button>}
    </div>
  </section>;
}
