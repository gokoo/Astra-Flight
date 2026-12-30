import { useMemo, useState } from 'react';
import { useSite } from '../../core/nav';
import { type ChartProps, labels, colors, num, pct, skills, skillGroups } from './data';

// Per-cell contrast depends on both the skill family hue and the observed count.
function tint(hex: string, weight: number) {
  const amount = .24 + .76 * weight;
  const channels = [26, 38, 46].map((base, i) =>
    Math.round(base + (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) - base) * amount));
  const light = channels.reduce((sum, channel, i) => {
    const v = channel / 255;
    return sum + [.2126, .7152, .0722][i] * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  }, 0);
  return { backgroundColor: 'rgb(' + channels.join(',') + ')', color: light > .179 ? '#000' : '#fff' };
}

export function Skills({ base, picks, choose }: ChartProps) {
  const { lang, t } = useSite();
  const { axes, skills: names } = labels(lang);
  const [order, sort] = useState<'group' | 'density'>('group');
  const [focus, highlight] = useState<[number, number] | null>(null);
  const current = picks.find((p) => p.kind === 'skills');
  const matrix = useMemo(() => {
    const stats = skills.map((_, id) => ({ id, values: axes[0].map(() => 0) }));
    base.forEach((p) => p.skills.forEach((id) => stats[id].values[p.axes[0]]++));
    const items = stats.map(({ id, values }) => ({
      id, values, total: values.reduce((sum, n) => sum + n, 0),
      sources: values.filter(Boolean).length, peak: Math.max(...values),
    }));
    if (order === 'density') items.sort((a, b) => (a.sources || Infinity) - (b.sources || Infinity) || b.total - a.total);
    return items;
  }, [base, axes, order]);
  const max = Math.max(1, ...matrix.map((s) => s.peak));
  const total = matrix.reduce((sum, s) => sum + s.total, 0);
  const unique = matrix.filter((s) => s.sources === 1).length;
  return <>
    <div className="ta-matrix-tools">
      <p>{t('熟练及以上', 'Proficient or higher')} <b>{num(total)}</b> {t('人次', 'records')} · {t('单一来源', 'Single source')} <b>{unique}</b> {t('项', 'skills')}</p>
      <button type="button" onClick={() => sort(order === 'group' ? 'density' : 'group')}>
        {order === 'group' ? t('按来源数排序 ↓', 'Sort by source count ↓') : t('按技能群排列 ↺', 'Group by skill family ↺')}
      </button>
    </div>
    <div className="ta-matrix-scroll" tabIndex={0} role="region" aria-label={t('技能覆盖矩阵，可横向滚动', 'Skill coverage, scroll horizontally')}>
      <table className="ta-matrix" onPointerLeave={() => highlight(null)}>
        <thead><tr>
          <th scope="col">{t('技能 / 所在部门','Skill / Department')}</th>
          {axes[0].map((name, i) => <th scope="col" key={i} className={focus?.[1] === i ? 'hot' : ''}>{name}</th>)}
          <th scope="col">{t('人数', 'Total')}</th>
          <th scope="col">{t('来源数', 'Sources')}</th>
          <th scope="col">{t('最大来源占比', 'Largest source')}</th>
        </tr></thead>
        <tbody>{matrix.map(({ id, values, total, sources, peak }) => {
          const color = colors[skillGroups[id]];
          const active = !current || current.skill === id;
          return <tr key={id} className={!active ? 'ta-dim' : ''}>
            <th scope="row"><button type="button" disabled={!total} title={axes[2][skillGroups[id]]}
              aria-pressed={current?.skill === id && current.dept == null}
              onClick={() => choose({ kind: 'skills', skill: id })}>
              <span style={{ background: color }} />{names[id]}
            </button></th>
            {values.map((n, i) => {
              const name = names[id] + ' · ' + axes[0][i] + ' · ' + n + t(' 人', ' people');
              const strength = Math.sqrt(n / max);
              return <td key={i} onPointerEnter={() => highlight([id, i])} className={focus?.[1] === i ? 'hot' : ''}>
                {n > 0 ? <button type="button" title={name} aria-label={name}
                  style={tint(color, active ? strength : strength * .25)}
                  aria-pressed={current?.skill === id && current.dept === i} onClick={() => choose({ kind: 'skills', skill: id, dept: i })}>
                  {n}
                </button> : <span aria-label="0">·</span>}
              </td>;
            })}
            <td>{num(total)}</td><td className={sources === 1 ? 'ta-only' : ''}>{sources || '—'}</td>
            <td><span className="ta-weight"><i style={{ width: pct(peak, total), background: color }} /></span>{pct(peak, total)}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <div className="ta-readout"><p>{t('点技能名合并所有部门，点有数字的格子只看该部门。同一人有多项技能时分行计数。', 'Select a skill across all departments, or a cell for one department. A person may have multiple skills.')}</p></div>
  </>;
}
