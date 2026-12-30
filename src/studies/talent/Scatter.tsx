import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { useSite } from '../../core/nav';
import { type Person, type ChartProps, type Box, colors, num, quadrant, sectorNames, labels, midX, midY } from './data';

type XY = [number, number];
const dx = (x: number) => (x - 60) / 130;
const dy = (y: number) => (100 - y) / 60;
const bound = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
// Marginal bars are counts grouped by primary skill, independent of the contour estimate.
function histogram(list: Person[], axis: 'days' | 'rating', bins: number) {
  const groups = Array.from({ length: bins }, () => colors.map(() => 0));
  for (const p of list) {
    const f = axis === 'days' ? dx(p.days) : dy(p.rating);
    groups[bound(Math.floor(f * bins), 0, bins - 1)][p.axes[2]]++;
  }
  const max = Math.max(1, ...groups.map((g) => g.reduce((a, b) => a + b, 0)));
  return groups.map((g) => {
    let from = 0;
    return g.map((count, i) => {
      const start = from;
      from += count / max;
      return { start, span: from - start, color: colors[i] };
    }).filter((piece) => piece.span);
  });
}
// Gaussian estimate on a fixed data-space grid. Contours never displace coincident observations.
function density(series: Person[]) {
  if (series.length < 24) return [];
  const nx = 104, ny = 64;
  const grid = Array.from({ length: ny + 1 }, () => new Float64Array(nx + 1));
  let peak = 0;
  for (const p of series) {
    const cx = dx(p.days) * nx, cy = dy(p.rating) * ny;
    for (let j = Math.max(0, Math.floor(cy) - 9); j <= Math.min(ny, Math.ceil(cy) + 9); j++) {
      for (let i = Math.max(0, Math.floor(cx) - 10); i <= Math.min(nx, Math.ceil(cx) + 10); i++) {
        const d2 = ((i - cx) / 3.2) ** 2 + ((j - cy) / 2.65) ** 2;
        peak = Math.max(peak, grid[j][i] += Math.exp(-d2 / 2));
      }
    }
  }
  return [.05, .12, .23, .4, .63, .85].map((level) => {
    const k = peak * level;
    let line = '';
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const a = grid[y][x], b = grid[y][x + 1], c = grid[y + 1][x + 1], d = grid[y + 1][x];
      const hits: XY[] = [];
      if ((a < k) !== (b < k)) hits.push([x + (k - a) / (b - a), y]);
      if ((b < k) !== (c < k)) hits.push([x + 1, y + (k - b) / (c - b)]);
      if ((d < k) !== (c < k)) hits.push([x + (k - d) / (c - d), y + 1]);
      if ((a < k) !== (d < k)) hits.push([x, y + (k - a) / (d - a)]);
      if (hits.length === 4 && ((a + b + c + d) / 4 < k) === (a < k)) hits.unshift(hits.pop()!);
      hits.forEach(([i, j], n) => {
        line += (n % 2 ? 'L' : 'M') + (i / nx).toFixed(4) + ' ' + (j / ny).toFixed(4);
      });
    }
    return line;
  });
}

export function Scatter({ width: w, base, rows, picks, choose }: ChartProps) {
  const { t, lang } = useSite();
  const [hover, show] = useState<Person | null>(null);
  const [frame, setFrame] = useState<Box | null>(null);
  const [dry, noHits] = useState(false);
  const drag = useRef<XY | null>(null);
  const brush = picks.find((p) => p.kind === 'scatter');
  const small = w < 650;
  const h = small ? 376 : Math.round(bound(w * .355, 411, 507));
  const left = small ? 38 : 57, right = w - (small ? 27 : 79);
  const top = small ? 62 : 79, bottom = h - 53, width = right - left, height = bottom - top;
  const x = (n: number) => left + dx(n) * width;
  const y = (n: number) => top + dy(n) * height;
  const curves = useMemo(() => density(base), [base]);
  const topBars = useMemo(() => histogram(base, 'days', small ? 26 : 65), [base, small]);
  const sideBars = useMemo(() => histogram(base, 'rating', small ? 24 : 40), [base, small]);
  const highlighted = useMemo(() => new Set(rows), [rows]);
  const counts = useMemo(() => [0, 1, 2, 3].map((i) => base.filter((p) => quadrant(p) === i).length), [base]);
  function coords(e: PointerEvent<SVGRectElement>): XY {
    const box = e.currentTarget.getBoundingClientRect();
    return [bound((e.clientX - box.left) / box.width, 0, 1), bound((e.clientY - box.top) / box.height, 0, 1)];
  }
  function domain(a: XY, b: XY): Box {
    return [Math.ceil(60 + Math.min(a[0], b[0]) * 130), Math.floor(60 + Math.max(a[0], b[0]) * 130),
      Math.ceil(1000 - Math.max(a[1], b[1]) * 600) / 10, Math.floor(1000 - Math.min(a[1], b[1]) * 600) / 10];
  }
  function closest(pos: XY) {
    let dist = small ? 17 ** 2 : 15 ** 2, nearest: Person | null = null;
    for (const p of base) {
      const d = ((dx(p.days) - pos[0]) * width) ** 2 + ((dy(p.rating) - pos[1]) * height) ** 2;
      if (d < dist) { dist = d; nearest = p; }
    }
    return nearest;
  }
  function move(e: PointerEvent<SVGRectElement>) {
    const p = coords(e);
    if (drag.current) setFrame(domain(drag.current, p));
    else show(closest(p));
  }
  function release(e: PointerEvent<SVGRectElement>) {
    if (!drag.current) return;
    const a = drag.current, b = coords(e);
    drag.current = null;
    setFrame(null);
    if (Math.abs(a[0] - b[0]) * width < 6 || Math.abs(a[1] - b[1]) * height < 6) {
      show(closest(b));
      return;
    }
    const area = domain(a, b);
    if (inside(area)) choose({ kind: 'scatter', area });
    else noHits(true);
  }
  function inside([x0, x1, y0, y1]: Box) {
    return base.filter((p) => p.days >= x0 && p.days <= x1 && p.rating >= y0 && p.rating <= y1).length;
  }
  const box: Box | undefined = frame || (brush && ('area' in brush ? brush.area : [
    brush.region % 2 ? midX : 60, brush.region % 2 ? 190 : midX,
    brush.region >= 2 ? 40 : midY, brush.region >= 2 ? midY : 100,
  ]));
  const hoverCount = hover ? base.filter((p) => p.rating === hover.rating && p.days === hover.days).length : 0;
  const isSelected = (i: number) => brush && 'region' in brush && brush.region === i;
  return <>
    <svg width="100%" className="ta-scatter" viewBox={`0 0 ${w} ${h}`} role="img"
      aria-label={t('全年项目人天与竞聘评委得分率，点的颜色区分主技能群', 'Project days against panel score, colored by primary skill family')}>
      <text x="0" y="15" className="ta-axis">{t('评委得分率 ↑', 'Panel score ↑')}</text>
      <text x={w - 1} y="15" textAnchor="end" className="ta-index">{t('等密度线  /  边际分布', 'DENSITY  /  MARGINALS')}</text>
      {topBars.map((group, i) => group.map((slice) =>
        <rect key={i + slice.color} x={left + width * i / topBars.length} y={top - 5 - (slice.start + slice.span) * (top - 32)}
          width={width / topBars.length - 1.35} height={slice.span * (top - 32)} fill={slice.color} opacity=".76" />))}
      {sideBars.map((group, i) => group.map((slice) =>
        <rect key={i + slice.color} y={top + height * i / sideBars.length} x={right + 5 + slice.start * (w - right - 8)}
          height={height / sideBars.length - 1.35} width={slice.span * (w - right - 8)} fill={slice.color} opacity=".76" />))}
      {[40, 50, 60, 70, 80, 90, 100].map((n) => (
        <g key={n}>
          <line x1={left} x2={right} y1={y(n)} y2={y(n)} stroke="#2b3740" />
          <text x={left - 6} y={y(n) + 3} textAnchor="end" className="ta-index">{n}%</text>
        </g>
      ))}
      {(small ? [60, 90, 120, 160, 190] : [60, 70, 80, 90, 100, 110, 120, 130, 150, 160, 170, 180, 190]).map((n) => (
        <g key={n}>
          <line x1={x(n)} x2={x(n)} y1={top} y2={bottom} stroke="#2b3740" />
          <text y={bottom + 18} x={x(n)} textAnchor="middle" className="ta-index">{n}</text>
        </g>
      ))}
      <text y={h - 6} x={right + 4} textAnchor="end" className="ta-axis">{t('全年项目人天 →', 'Project days →')}</text>
      <g transform={`translate(${left} ${top}) scale(${width} ${height})`}>
        {curves.map((d, n) => <path key={n} d={d} vectorEffect="non-scaling-stroke" fill="none"
          stroke="#9fd2df" strokeWidth="1" strokeOpacity={.26 + n * .063} />)}
      </g>
      <path d={`M${left} ${y(midY)}H${right}M${x(midX)} ${top}V${bottom}`} stroke="#e1e5e1" opacity=".9" strokeDasharray="4 5" />
      {base.map((p, i) => <circle key={i} cx={x(p.days)} cy={y(p.rating)}
        r={small ? 1.91 : base.length > 640 ? 3.16 : 3.95} fill={colors[p.axes[2]]}
        opacity={highlighted.has(p) ? .87 : .125} stroke="#0b101c" strokeWidth=".6" />)}
      {box && <rect x={x(box[0])} y={y(box[3])} width={Math.max(0, x(box[1]) - x(box[0]))} height={Math.max(0, y(box[2]) - y(box[3]))}
        stroke="#b9f7d8" fill="#6bf1bd" fillOpacity=".10" strokeDasharray={frame ? '3 2' : undefined} />}
      <text x={left + 5} y={y(midY) - 6} className="ta-mid">{midY}%</text>
      <text x={x(midX)} y={bottom + 18} textAnchor="middle" className="ta-mid">{midX}</text>
      {hover && <g>
        <path d={`M${left} ${y(hover.rating)}H${x(hover.days)}V${bottom}`} fill="none" stroke="white" strokeOpacity=".78" />
        <circle cx={x(hover.days)} cy={y(hover.rating)} r={small ? 6 : 8} stroke="white" fill="none" />
        <g transform={`translate(${bound(x(hover.days) - 75, 0, w - 150)} ${y(hover.rating) < top + 86 ? y(hover.rating) + 13 : y(hover.rating) - 82})`}>
          <rect width="150" height="70" rx="3" fill="#f0f4ef" />
          <text x="11" y="19" fill="#18242b" fontSize="12">{labels(lang).axes[0][hover.axes[0]]}{' · '}{t('组 ', 'T') + String(hover.team).padStart(2, '0')}</text>
          <text x="11" y="41" fill="#18242b" fontSize="14" fontWeight="600">{hover.days}{t(' 人天', ' days')}{'   /   '}{hover.rating}%</text>
          <text x="11" y="59" fontSize="11" fill="#465455">{hoverCount > 1 ? hoverCount + t(' 人同坐标', ' observations here') : labels(lang).axes[2][hover.axes[2]]}</text>
        </g>
      </g>}
      <rect x={left} y={top} width={width} height={height} fill="transparent" style={{ cursor: 'crosshair', touchAction: 'none' }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag.current = coords(e); show(null); noHits(false); e.currentTarget.setPointerCapture(e.pointerId);
        }} onPointerMove={move} onPointerUp={release} onPointerCancel={() => { drag.current = null; setFrame(null); }}
        onPointerLeave={(e) => { if (e.pointerType !== 'touch') show(null); }} />
    </svg>
    <div className="ta-quads">
      {counts.map((count, i) => <button type="button" disabled={!count} key={i} aria-pressed={!!isSelected(i)}
        onClick={() => { show(null); noHits(false); choose({ kind: 'scatter', region: i }); }}>
        <span aria-hidden="true" className={'ta-region cell-' + i} />
        {sectorNames[lang][i]} <b>{num(count)}</b>
      </button>)}
    </div>
    <div className="ta-readout">
      <p>{frame ? <><b>{inside(frame)}{t(' 人',' people')}</b>{frame[0]}–{frame[1]}{t(' 人天',' days')}  /  {frame[2]}–{frame[3]}%</> :
        dry ? t('框内没有样本，扩大范围再试。','No observations in that range. Try a larger area.') :
        t('拖动框选，或点击象限。两条虚线为全员中位数，等于中位数的点归在较高一侧。', 'Drag to brush, or select a quadrant. Dashed lines mark overall medians. Ties go to the upper or right side.')}</p>
    </div>
  </>;
}
