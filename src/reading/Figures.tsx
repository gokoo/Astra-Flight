import { useSite, words as w, type Words } from '../core/nav';
import { course } from '../content/experience';
import { Icon } from '../core/icon';
import { EvidenceDrawer, Film, plates, Related, Shot } from './figures/Elements';
import { Drill, drillListings } from './figures/Drill';
import { Zhiqing } from './figures/Zhiqing';
import { Press } from './figures/Press';
import { Studio } from './figures/Studio';
import { Evidence } from './figures/Evidence';
import { Runtime } from './figures/Runtime';
import { Practice } from './figures/Practice';
import { Audit } from './figures/Audit';
import { Architecture } from './figures/Architecture';
import '../style/figures.css';
import '../style/diagrams.css';
import '../style/studio.css';

export type FigureProps = { kind: string; index: number };

const drawerMeta: Record<string, { label: Words; meta: Words }> = {
  'drill-request': {
    label: w('工程证据 · 下钻请求体', 'Engineering evidence · Drill request'),
    meta: w('POST /api/tasks/86/chart-drill', 'POST /api/tasks/86/chart-drill'),
  },
  'drill-filter': {
    label: w('工程证据 · 系列过滤条件', 'Engineering evidence · Series filter'),
    meta: w('SQL · FILTER', 'SQL · FILTER'),
  },
  'drill-sql': {
    label: w('工程证据 · 下钻明细查询', 'Engineering evidence · Generated SQL'),
    meta: w('build_drill_query()', 'build_drill_query()'),
  },
  'drill-rollup': {
    label: w('工程证据 · 按人汇总改写', 'Engineering evidence · Rollup SQL'),
    meta: w('PostgreSQL · GROUP BY', 'PostgreSQL · GROUP BY'),
  },
  'drill-file': {
    label: w('复现脚本 · PostgreSQL 样例', 'Reproduction · PostgreSQL fixture'),
    meta: w('lingshu.sql', 'lingshu.sql'),
  },
  'team-code': {
    label: w('工程证据 · 顺序选人循环', 'Engineering evidence · Sequential loop'),
    meta: w('team.py · suggest_team', 'team.py · suggest_team'),
  },
  'match-files': {
    label: w('复现脚本 · 穷举与匹配原型', 'Reproduction · Enumeration & matching'),
    meta: w('assignment.py · matching.py', 'assignment.py · matching.py'),
  },
  'audit-code': {
    label: w('工程证据 · 严格通过判定', 'Engineering evidence · Strict acceptance'),
    meta: w('evaluation.py', 'evaluation.py'),
  },
  'audit-files': {
    label: w('复现脚本 · 30 题逐题核对', 'Reproduction · 30-item audit'),
    meta: w('audit.csv · check_audit.py', 'audit.csv · check_audit.py'),
  },
  'retrieval-code': {
    label: w('工程证据 · 远端命中校验', 'Engineering evidence · Passage check'),
    meta: w('knowledge.py · _infra_hits', 'knowledge.py · _infra_hits'),
  },
  'lease-code': {
    label: w('工程证据 · 租约身份核对', 'Engineering evidence · Lease check'),
    meta: w('durable_repository.py', 'durable_repository.py'),
  },
  'retry-code': {
    label: w('工程证据 · 自动重试守卫', 'Engineering evidence · Safe retry guard'),
    meta: w('durable_repository.py', 'durable_repository.py'),
  },
  'perf-code': {
    label: w('工程证据 · 加权计分逻辑', 'Engineering evidence · Weighted scoring'),
    meta: w('scoring_engine.py · _weighted', 'scoring_engine.py · _weighted'),
  },
  'score-code': {
    label: w('工程证据 · 十进制汇总舍入', 'Engineering evidence · Decimal rounding'),
    meta: w('scoring.service.ts', 'scoring.service.ts'),
  },
  'signal-code': {
    label: w('工程证据 · 状态判定分支', 'Engineering evidence · Status CASE'),
    meta: w('views.sql · v_workload_radar', 'views.sql · v_workload_radar'),
  },
  'ink-code': {
    label: w('工程证据 · 半调片元着色器', 'Engineering evidence · Halftone shader'),
    meta: w('halftone-fragment.js · GLSL', 'halftone-fragment.js · GLSL'),
  },
  adapter: {
    label: w('工程证据 · 双层状态封装', 'Engineering evidence · Two-level status'),
    meta: w('project_data.py + runner.py', 'project_data.py + runner.py'),
  },
  clock: {
    label: w('工程证据 · 音频时钟调度', 'Engineering evidence · Audio clock loop'),
    meta: w('audio.ts · tick', 'audio.ts · tick'),
  },
  'rls-sql': {
    label: w('工程证据 · PostgreSQL RLS 事务护栏', 'Engineering evidence · PostgreSQL RLS guardrail'),
    meta: w('RLS · security_invoker · SET LOCAL', 'RLS · security_invoker · SET LOCAL'),
  },
};

export const numbered = (kind: string) =>
  !(kind in drawerMeta) &&
  !drillListings.includes(kind) &&
  kind !== 'drill-file' &&
  !kind.startsWith('link-') &&
  !kind.startsWith('film-') &&
  !['course-link', 'audit-files', 'game-link', 'match-files'].includes(kind);

function FigureContent({ kind, index }: FigureProps) {
  const { t } = useSite();
  if (kind.startsWith('drill-')) return <Drill kind={kind} index={index} />;
  if (kind in plates) return <Shot kind={kind} index={index} />;
  switch (kind) {
    case 'clock':
    case 'loop':
    case 'melody':
    case 'sfx':
    case 'game-link':
    case 'film-seals':
    case 'film-power':
    case 'furnace':
      return <Studio kind={kind} index={index} />;
    case 'print-compare':
    case 'dot-area':
    case 'ink-code':
    case 'print-gallery':
    case 'link-flight':
      return <Press kind={kind} index={index} />;
    case 'read-counts':
    case 'caps':
    case 'adapter':
    case 'outcome':
    case 'decimal':
    case 'rounding':
    case 'score-code':
    case 'approval':
      return <Evidence kind={kind} index={index} />;
    case 'run-map':
    case 'lease':
    case 'lease-code':
    case 'retry-code':
      return <Runtime kind={kind} index={index} />;
    case 'lesson-plan':
    case 'lesson-trace':
    case 'formula-inputs':
    case 'weights':
    case 'orders':
    case 'perf-code':
      return <Practice kind={kind} index={index} />;
    case 'audit':
    case 'audit-code':
    case 'bigrams':
    case 'transitions':
    case 'audit-files':
      return <Audit kind={kind} index={index} />;
    case 'auth-matrix':
    case 'access-modes':
    case 'filter-order':
    case 'rls-options':
    case 'rls-boundary':
    case 'rls-sql':
    case 'reuse-ladder':
    case 'infra-boundary':
    case 'deploy-topology':
    case 'failure-matrix':
    case 'evolution-triggers':
      return <Architecture kind={kind} index={index} />;
    case 'link-ihr':
      return <Related id="ihr" />;
    case 'link-agent':
      return <Related id="agent" />;
    case 'link-priority':
      return <Related id="priority" />;
    case 'link-retrieval':
      return <Related id="retrieval" />;
    case 'film-ihr':
      return (
        <Film
          id="ihr"
          title={t('灵枢 iHR · 从盘点到组队', 'Lingshu iHR · From review to staffing')}
          time="02:26"
        />
      );
    case 'course-link':
      return (
        <a className="tip-note" href={course} target="_blank" rel="noreferrer">
          <div>
            <span>3.3 &nbsp; / &nbsp; {t('同行 · 小满', 'Tongxing · Xiaoman')}</span>
            <b>{t('去原课读这五个问题', 'Read the five questions in Chinese')}</b>
          </div>
          <Icon name="upRight" size={22} />
        </a>
      );
    default:
      return <Zhiqing kind={kind} index={index} />;
  }
}

export function Illustration({ kind, index }: FigureProps) {
  const { lang } = useSite();
  const drawer = drawerMeta[kind];
  if (drawer) {
    return (
      <EvidenceDrawer label={drawer.label[lang]} meta={drawer.meta[lang]}>
        <FigureContent kind={kind} index={0} />
      </EvidenceDrawer>
    );
  }
  return <FigureContent kind={kind} index={index} />;
}
