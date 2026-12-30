import type { Language } from '../../core/nav';
import cohort from './cohort.generated.json';

export type Person = {
  // First four indices follow the same axes as the six-section iHR report.
  axes: number[];
  days: number;
  rating: number;
  observed: number;
  flagged: boolean;
  team: number;
  projects: number;
  skills: number[];
};
export const people: Person[] = cohort.rows.map((r) => ({
  axes: r.slice(0, 4), days: r[4], rating: r[5] / 10, observed: r[6],
  flagged: !!r[7], team: r[8], projects: r[9], skills: r.slice(10),
}));
const english = {
  axes: [
    ['Data & AI', 'Platform R&D', 'Innovation', 'Product', 'Operations', 'People', 'Process', 'Smart factory', 'Field service', 'Delivery', 'Accounts'],
    ['Data engineer', 'Software eng.', 'Platform eng.', 'Product lead', 'Ops specialist', 'Process eng.', 'Industrial eng.', 'Consultant', 'Delivery eng.', 'Account lead'],
    ['Data & AI', 'Software', 'Infrastructure', 'Product', 'Management', 'Industry', 'Delivery'],
    ['≤127 days', '128–138 days', '139–149 days', '>149 days'],
  ],
  skills: [
    'Data operations', 'LLM applications', 'Machine learning', 'UI & mobile', 'Backend', 'Data centers', 'IT operations',
    'Requirements', 'Architecture', 'Product design', 'UX & visual', 'Planning', 'Product ops', 'Quality control', 'Human resources',
    'Operations', 'Smart factory & MES', 'Hardware', 'Implementation', 'Project management', 'Solutions', 'Sales support',
  ],
};
export const labels = (lang: Language) => lang === 'zh' ? cohort : english;
export const skills = cohort.skills;
export const skillGroups = cohort.groups;
export const colors = ['#61daef', '#aea1ff', '#6a9bfd', '#55daba', '#efc370', '#eb91bc', '#ff8059'];
export const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
export const pct = (n: number, d: number) => d ? (n * 100 / d).toFixed(1) + '%' : '—';
export const median = (list: number[]) => {
  if (!list.length) return 0;
  const sorted = list.slice().sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return (sorted[half] + sorted[sorted.length - 1 - half]) / 2;
};
export const groupBy = <T, K>(items: T[], key: (r: T) => K) => {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return map;
};
export const midX = median(people.map((p) => p.days));
export const midY = median(people.map((p) => p.rating));
export const quadrant = (p: Person) => (p.days >= midX ? 1 : 0) + (p.rating >= midY ? 0 : 2);
export type Box = [number, number, number, number];
export type View = 'flow' | 'scatter' | 'skills';
export type Pick =
  | { kind: 'flow'; axis: number; id: number }
  | { kind: 'flow'; path: number[] }
  | { kind: 'scatter'; area: Box }
  | { kind: 'scatter'; region: number }
  | { kind: 'skills'; skill: number; dept?: number }
  | { kind: 'team'; team: number }
  | { kind: 'coverage'; days: number };
export const matches = (p: Person, pick: Pick) => {
  switch (pick.kind) {
    case 'flow': return 'path' in pick ? pick.path.every((id, a) => p.axes[a] === id) : p.axes[pick.axis] === pick.id;
    case 'scatter':
      if ('region' in pick) return quadrant(p) === pick.region;
      return p.days >= pick.area[0] && p.days <= pick.area[1] &&
        p.rating >= pick.area[2] && p.rating <= pick.area[3];
    case 'skills': return p.skills.includes(pick.skill) && (pick.dept == null || p.axes[0] === pick.dept);
    case 'team': return p.team === pick.team;
    case 'coverage': return p.observed === pick.days;
  }
};
export const sectorNames = {
  zh: ['低投入 · 高得分', '高投入 · 高得分', '低投入 · 低得分', '高投入 · 低得分'],
  en: ['Fewer days · Higher score', 'More days · Higher score', 'Fewer days · Lower score', 'More days · Lower score'],
};
export function describe(pick: Pick, lang: Language) {
  const { axes, skills } = labels(lang);
  switch (pick.kind) {
    case 'flow': return 'path' in pick ? pick.path.map((id, a) => axes[a][id]).join(' → ') : axes[pick.axis][pick.id];
    case 'scatter': return 'region' in pick ? sectorNames[lang][pick.region] :
      pick.area.slice(0, 2).join('–') + (lang === 'zh' ? ' 人天 · ' : ' days · ') + pick.area.slice(2).join('–') + '%';
    case 'skills': return (pick.dept == null ? '' : axes[0][pick.dept] + ' · ') + skills[pick.skill];
    case 'team': return (lang === 'zh' ? '小组 ' : 'Team ') + String(pick.team).padStart(2, '0');
    case 'coverage': return pick.days + (lang === 'zh' ? ' 天考勤' : ' attendance days');
  }
}
export type ChartProps = {
  base: Person[];
  rows: Person[];
  picks: Pick[];
  choose: (pick: Pick) => void;
  width: number;
};
