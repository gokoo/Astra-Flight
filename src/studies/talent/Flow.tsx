import { useMemo, useState, type KeyboardEvent } from 'react';
import { useSite } from '../../core/nav';
import { pad } from '../../content/screens';
import { Icon } from '../../core/icon';
import {
  type Person, type ChartProps, type Pick, labels, num, pct, groupBy, colors, matches, describe,
} from './data';

type Ribbon = { path: number[]; size: number; center: number[]; weight: number };
type Stop = { axis: number; id: number; y: number; height: number; size: number };
// One ribbon per observed four-way combination. A pairwise join would invent paths.
function layout(data: Person[], h: number, visible: number[]) {
  const lanes = [...groupBy(data, (p) => p.axes.join('-')).values()];
  const tracks: Ribbon[] = lanes.map((lane) => ({ path: lane[0].axes, size: lane.length, center: [], weight: 0 }));
  const nodes: Stop[] = [];
  const segments = visible.map((a) =>
    [...groupBy(tracks, (r) => r.path[a])].sort(([a], [b]) => a - b)
      .map(([id, list]) => ({ id, list, count: list.reduce((n, item) => n + item.size, 0) })));
  const available = h - 65;
  // Every column has the same person-to-pixel scale. Reserve enough label space for tiny branches.
  let unit = available / data.length;
  for (const entries of segments) {
    let lo = 0, hi = unit;
    for (let i = 0; i < 16; i++) {
      const step = (lo + hi) / 2;
      const extent = entries.reduce((n, row) => n + Math.max(25, row.count * step + 11), 0);
      if (extent > available) hi = step;
      else lo = step;
    }
    unit = lo;
  }
  segments.forEach((entries, j) => {
    const a = visible[j];
    const rest = available - entries.reduce((n, row) => n + Math.max(25, row.count * unit + 11), 0);
    const gap = entries.length > 1 ? rest / (entries.length - 1) : 0;
    let y = 45 + (entries.length === 1 ? rest / 2 : 0);
    for (const { id, list, count } of entries) {
      const height = count * unit;
      const space = Math.max(25, height + 11);
      let cursor = y + (space - height) / 2;
      nodes.push({ axis: a, id, y: cursor + height / 2, height, size: count });
      list.sort((r, s) => {
        const order = [[1, 2, 3], [0, 2, 3], [1, 0, 3], [2, 1, 0]][a];
        for (const k of order) if (r.path[k] !== s.path[k]) return r.path[k] - s.path[k];
        return 0;
      });
      for (const r of list) {
        r.weight = unit * r.size;
        r.center[j] = cursor + r.weight / 2;
        cursor += r.weight;
      }
      y += space + gap;
    }
  });
  return { nodes, tracks: tracks.sort((a, b) => b.weight - a.weight) };
}

function stroke(xs: number[], ys: number[], offset: number) {
  let d = 'M' + xs[0] + ' ' + (ys[0] + offset);
  for (let j = 1; j < xs.length; j++) {
    const dx = (xs[j] - xs[j - 1]) * .48;
    d += 'C' + (xs[j - 1] + dx) + ' ' + (ys[j - 1] + offset) + ' ' + (xs[j] - dx) + ' ' + (ys[j] + offset) + ' ' + xs[j] + ' ' + (ys[j] + offset);
  }
  return d;
}
// A true band is bounded by two offset splines, so even steep spans keep the same vertical mass.
function drawBand(xs: number[], r: Ribbon) {
  const d = stroke(xs, r.center, -r.weight / 2);
  return d + 'L' + stroke(xs.slice().reverse(), r.center.slice().reverse(), r.weight / 2).slice(1) + 'Z';
}
function activate(e: KeyboardEvent<SVGGElement>, run: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    run();
  }
}
const all = [0, 1, 2, 3];
export function Flow({ base, picks, choose, width }: ChartProps) {
  const { lang, t, motion } = useSite();
  const { axes } = labels(lang);
  const [page, turn] = useState(0);
  const [preview, over] = useState<Pick | null>(null);
  const small = width < (lang === 'zh' ? 805 : 960);
  const visible = useMemo(() => small ? [page, page + 1] : all, [small, page]);
  const h = small ? 406 : Math.floor(Math.min(520, Math.max(428, width * .354)));
  const padL = small ? Math.min(width * .326, lang === 'zh' ? 119 : 129) : lang === 'zh' ? 122 : 146;
  const padR = small ? padL : lang === 'zh' ? 126 : 145;
  const x = visible.map((_, j) => Math.round(padL + (width - padL - padR) * j / (visible.length - 1)));
  const { nodes, tracks } = useMemo(() => layout(base, h, visible), [base, h, visible]);
  const titles = t('职能来源,岗位,主技能群,全年项目投入', 'Department,Role,Primary skill,Project days').split(',');
  const focus = preview || picks.find((p) => p.kind === 'flow');
  const highlighted = (r: Ribbon) => !focus || focus.kind !== 'flow' || ('path' in focus ?
    focus.path.every((id, a) => r.path[a] === id) : focus.id === r.path[focus.axis]);
  const active = tracks.filter(highlighted);
  const size = focus ? base.filter((p) => matches(p, focus)).length : base.length;
  const short = t('部门,岗位,技能群,投入', 'Dept,Role,Skill,Days').split(',');

  return <>
    {small && <div className="ta-pager">
      {all.slice(0, 3).map((n) => (
        <button type="button" key={n} aria-pressed={n === page} onClick={() => { turn(n); over(null); }}>
          {short[n]} <Icon name="right" size={12} /> {short[n + 1]}
        </button>
      ))}
    </div>}
    <svg className="ta-flow" width="100%" viewBox={`0 0 ${width} ${h}`} role="group"
      aria-label={t('人员流向，按部门、岗位、主技能群与年度投入筛选', 'Filter people by department, role, primary skill and project days')}
      onPointerLeave={() => over(null)}>
      <defs>
        {colors.map((color, n) => (
          <linearGradient key={n} id={'ta-stream-' + n} gradientUnits="userSpaceOnUse" x1={x[0]} x2={x[x.length - 1]}>
            {[.85, .45, .76, .5, .92, .64, .83].map((alpha, i) => (
              <stop key={i} offset={i / 6} stopColor={color} stopOpacity={alpha} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {visible.map((a, j) => (
        <g key={a}>
          <line x1={x[j]} x2={x[j]} y1={36} y2={h - 7} stroke="#424954" strokeDasharray="1 5" />
          <text x={x[j]} y={23} textAnchor={small ? j ? 'end' : 'start' : 'middle'}
            dx={small ? (j ? padR - 1 : -padL + 1) : 0} className="ta-axis">
            <tspan className="ta-index">{pad(a + 1) + '  /  '}</tspan>{titles[a]}
          </text>
        </g>
      ))}
      {tracks.map((r) => {
        const color = r.path[2];
        const lit = highlighted(r);
        const strands = Math.min(34, Math.floor(r.weight / 2.35));
        const pick: Pick = { kind: 'flow', path: r.path };
        return <g className="ta-band" data-route={r.path.join('-')} key={r.path.join('-')}
          onPointerEnter={(e) => { if (e.pointerType !== 'touch') over(pick); }}
          onPointerLeave={() => over(null)} onClick={() => { over(null); choose(pick); }}
          style={{ opacity: !lit ? .09 : focus ? 1 : .86 }}>
          <path d={drawBand(x, r)} fill={'url(#ta-stream-' + color + ')'} stroke={colors[color]} strokeWidth={.45} strokeOpacity=".82" />
          {strands > 0 && <path d={Array.from({ length: strands }, (_, i) => stroke(x, r.center, ((i + 1) / (strands + 1) - .5) * r.weight)).join('')}
            fill="none" stroke="#0e1921" strokeOpacity=".48" strokeWidth=".79" pointerEvents="none" />}
          {r.weight < 3 && <path d={stroke(x, r.center, 0)} fill="none" stroke="transparent" strokeWidth={3} />}
        </g>;
      })}
      {focus && active.map((r) => (
        <path key={r.path.join('-')} d={stroke(x, r.center, 0)} className={motion ? 'ta-signal' : ''}
          pointerEvents="none" fill="none" stroke="white" strokeOpacity={.9} strokeWidth={1.35} strokeDasharray="5 17" />
      ))}
      {nodes.map((node) => {
        const { axis, id, size, y, height } = node;
        const px = x[visible.indexOf(axis)], right = axis !== visible[0];
        const pick: Pick = { kind: 'flow', axis, id };
        const displayed = focus ? active.reduce((n, r) => n + (r.path[axis] === id ? r.size : 0), 0) : size;
        const on = displayed > 0;
        const label = axes[axis][id];
        const selected = picks.some((p) => p.kind === 'flow' && 'axis' in p && axis === p.axis && id === p.id);
        const run = () => { over(null); choose(pick); };
        // Edge labels sit outside the ribbons. Middle stops carry an opaque text halo.
        const allowance = small ? padL - 12 : 152;
        const expected = lang === 'zh' ? (label.replace(/[A-Za-z0-9>≤– ]{2}/g, '0').length * 13 + 31) : (label.length * 7 + 31);
        return <g key={axis + '-' + id} className="ta-stop" role="button" aria-pressed={selected}
          aria-label={label + ' ' + num(displayed)} tabIndex={0} transform={`translate(${px},${y})`}
          style={{ opacity: on ? 1 : .42 }} onClick={run} onKeyDown={(e) => activate(e, run)}
          onPointerEnter={(e) => { if (e.pointerType !== 'touch') over(pick); }} onPointerLeave={() => over(null)}
          onFocus={() => over(pick)} onBlur={() => over(null)}>
          <rect x={right ? -5 : -allowance - 10} width={allowance + 15} y={-12} height="24" fill="transparent" />
          <rect x={-3} y={-Math.max(height, 3) / 2} width="6" height={Math.max(height, 3)} rx="1" fill={axis === 2 ? colors[id] : '#f6f6ec'} />
          <text x={right ? 10 : -10} y=".34em" textAnchor={right ? 'start' : 'end'}
            textLength={expected > allowance ? allowance : undefined} lengthAdjust="spacingAndGlyphs" className="ta-nodelabel">
            {label}{' '}<tspan className="ta-quantity" dx="3">{num(displayed)}</tspan>
          </text>
        </g>;
      })}
    </svg>
    <div className="ta-readout">
      <p><b>{num(size)}{t(' 人', ' people')}</b>{focus ? describe(focus, lang) + '  ·  ' + pct(size, base.length) :
        t('沿同一条线追踪四层归属。点节点看整组，点流带看完整路径。', 'Select a stop for a group, or a ribbon for the entire path.')}</p>
      <label className="ta-select">
        <span>{tracks.length + t(' 条路径', ' paths')}</span><Icon name="down" size={13} />
        <select aria-label={t('按完整路径筛选', 'Filter by a full path')} value={-1} onChange={(e) => {
          const n = Number(e.target.value);
          if (n >= 0) choose({ kind: 'flow', path: tracks[n].path });
        }}>
          <option value={-1} disabled>{t('选择一条路径', 'Choose a path')}</option>
          {tracks.map((r, j) => <option key={j} value={j}>{r.size + '  ·  ' + describe({kind:'flow', path: r.path}, lang)}</option>)}
        </select>
      </label>
    </div>
  </>;
}
