import { useState } from 'react';
import { useSite } from '../../core/nav';
import { track } from '../../core/pulse';
import { Icon } from '../../core/icon';
import { Figure, Grid, Listing } from './Elements';
import '../../style/architecture.css';

function ScopeMergeDemo() {
  const { t } = useSite();
  const [mode, setMode] = useState<'naive' | 'tuple'>('naive');
  const leak = mode === 'naive';

  return (
    <div className="arch-interactive" data-mode={mode}>
      <div className="arch-head">
        <div className="arch-grants">
          <span>
            <b>{t('授权 A', 'Grant A')}</b>
            {t('甲组织 → 基本信息 + 成本', 'Org A → Basic + Cost')}
          </span>
          <span>
            <b>{t('授权 B', 'Grant B')}</b>
            {t('乙组织 → 仅基本信息', 'Org B → Basic only')}
          </span>
        </div>
        <div className="arch-switch" role="group" aria-label={t('合并策略切换', 'Merge strategy')}>
          <button
            type="button"
            aria-pressed={mode === 'naive'}
            onClick={() => {
              setMode('naive');
              track('demo_action', 'architecture', '互动推演 · 多角色权限分别合并');
            }}
          >
            {t('分别求并集（隐患）', 'Separate unions (bug)')}
          </button>
          <button
            type="button"
            aria-pressed={mode === 'tuple'}
            onClick={() => {
              setMode('tuple');
              track('demo_action', 'architecture', '互动推演 · 多角色元组边界合并');
            }}
          >
            {t('按元组求并集（安全）', 'Tuple union (safe)')}
          </button>
        </div>
      </div>

      <div className="arch-formula mono">
        {leak
          ? t(
              'orgs = {甲, 乙}  ×  domains = {基本, 成本}  →  静默构造出 (乙, 成本)',
              'orgs = {A, B}  ×  domains = {Basic, Cost}  →  fabricates (Org B, Cost)'
            )
          : t(
              'grants = {(甲, 基本), (甲, 成本)} ∪ {(乙, 基本)}  →  边界封闭',
              'grants = {(A, Basic), (A, Cost)} ∪ {(B, Basic)}  →  strictly bounded'
            )}
      </div>

      <div className="scope-grid" role="region" aria-live="polite" aria-label={t('有效权限矩阵', 'Effective permission matrix')}>
        <div className="scope-row scope-header">
          <span>{t('组织范围', 'Org scope')}</span>
          <span>{t('基本信息', 'Basic profile')}</span>
          <span>{t('成本数据', 'Cost data')}</span>
        </div>
        <div className="scope-row">
          <span className="scope-org">{t('甲组织', 'Org A')}</span>
          <span className="scope-cell is-ok">{t('允许', 'Allowed')}</span>
          <span className="scope-cell is-ok">{t('允许', 'Allowed')}</span>
        </div>
        <div className="scope-row">
          <span className="scope-org">{t('乙组织', 'Org B')}</span>
          <span className="scope-cell is-ok">{t('允许', 'Allowed')}</span>
          <span className={'scope-cell ' + (leak ? 'is-leak' : 'is-block')}>
            {leak ? t('越权放行', 'Silent leak') : t('已阻断', 'Blocked')}
          </span>
        </div>
      </div>
    </div>
  );
}

function FilterOrderDemo() {
  const { t } = useSite();
  const [order, setOrder] = useState<'post' | 'pre'>('post');
  const records = [
    { id: 'A', score: 95, allowed: true },
    { id: 'B', score: 90, allowed: false },
    { id: 'C', score: 85, allowed: true },
    { id: 'D', score: 80, allowed: false },
    { id: 'E', score: 75, allowed: true },
  ];

  const isPost = order === 'post';
  const keptIds = isPost ? new Set(['A', 'C']) : new Set(['A', 'C', 'E']);

  return (
    <div className="arch-interactive filter-sim" data-order={order}>
      <div className="arch-head">
        <div className="arch-title-note">
          <b>{t('查询目标：可见范围内的 Top-3 与均值', 'Query: Top-3 and mean inside viewer scope')}</b>
          <span>{t('授权可见：A、C、E（无权查看 B、D）', 'Authorised: A, C, E (B and D restricted)')}</span>
        </div>
        <div className="arch-switch" role="group" aria-label={t('过滤时机切换', 'Filter timing')}>
          <button
            type="button"
            aria-pressed={isPost}
            onClick={() => {
              setOrder('post');
              track('demo_action', 'architecture', '互动推演 · 应用层后置过滤失真');
            }}
          >
            {t('先取 Top-3 再后滤', 'Top-3 then filter')}
          </button>
          <button
            type="button"
            aria-pressed={!isPost}
            onClick={() => {
              setOrder('pre');
              track('demo_action', 'architecture', '互动推演 · PostgreSQL RLS 前置过滤');
            }}
          >
            {t('先 RLS 过滤再取 Top-3', 'RLS then Top-3')}
          </button>
        </div>
      </div>

      <ol className="rank-bars" aria-label={t('五条记录排序与筛选状态', 'Five ranked records')}>
        {records.map((r, idx) => {
          const kept = keptIds.has(r.id);
          const droppedEarly = isPost && r.id === 'E';
          const status = !r.allowed
            ? t('无权 · 剔除', 'Restricted')
            : droppedEarly
              ? t('第一步被误丢', 'Dropped early')
              : t('进入结果', 'Returned');
          return (
            <li
              key={r.id}
              className={
                'rank-item ' +
                (kept ? 'is-kept' : droppedEarly ? 'is-missed' : 'is-denied')
              }
            >
              <span className="rank-id mono">
                #{idx + 1} · {r.id}
              </span>
              <span className="rank-track" aria-hidden="true">
                <i style={{ width: `${r.score}%` }} />
              </span>
              <span className="rank-score mono">{r.score}</span>
              <span className="rank-tag">{status}</span>
            </li>
          );
        })}
      </ol>

      <div className="filter-verdict" aria-live="polite">
        {isPost ? (
          <>
            <strong className="is-warn">{t('结果失真：仅返回 A、C（2 人），均值 90.0', 'Corrupted: returns A, C only (mean 90.0)')}</strong>
            <p>
              {t(
                '全量先截断前 3 名（A、B、C）时，全量排第 5、却本该是可见第 3 名的 E 已被丢弃，后置过滤无法补回。',
                'Taking global Top-3 (A, B, C) discards E before authorisation runs; stripping B afterwards cannot recover the true third rank.'
              )}
            </p>
          </>
        ) : (
          <>
            <strong className="is-good">{t('口径正确：返回 A、C、E（3 人），均值 85.0', 'Accurate: returns A, C, E (mean 85.0)')}</strong>
            <p>
              {t(
                'PostgreSQL RLS 先把可见集收束为 {A, C, E}，排序、LIMIT 3 与聚合都在授权集合内完成。',
                'PostgreSQL RLS narrows the visible set to {A, C, E} before sorting, LIMIT 3 and aggregation run.'
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function RlsBoundaryDiagram() {
  const { t } = useSite();
  return (
    <div className="arch-plate rls-flow">
      <div className="flow-tier flow-single">
        <span className="tier-no mono">01</span>
        <div>
          <b>{t('后端计算有效授权', 'Backend resolves effective scope')}</b>
          <p>{t('用户身份 + RBAC 权限组 + (组织, 数据域) 授权元组', 'User identity + RBAC groups + (org, domain) tuples')}</p>
        </div>
      </div>

      <div className="flow-connector" aria-hidden="true">
        <i />
      </div>

      <div className="flow-split">
        <div className="flow-tier">
          <span className="tier-no mono">02A</span>
          <div>
            <b>{t('固定业务接口', 'Business APIs')}</b>
            <p>{t('校验功能动作、参数与资源归属', 'Validate action, schema and resource ownership')}</p>
          </div>
        </div>
        <div className="flow-tier">
          <span className="tier-no mono">02B</span>
          <div>
            <b>{t('Agent SQL 工具', 'Agent SQL tool')}</b>
            <p>{t('pglast 解析 AST · 白名单视图 · 禁危险函数', 'pglast AST check · allowlisted views · safe functions')}</p>
          </div>
        </div>
      </div>

      <div className="flow-connector" aria-hidden="true">
        <i />
      </div>

      <div className="flow-tier flow-single flow-accent">
        <span className="tier-no mono">03</span>
        <div>
          <b>{t('事务级身份绑定（连接池安全）', 'Transaction-scoped identity binding')}</b>
          <p className="mono">
            BEGIN READ ONLY · SET LOCAL ROLE app_readonly · SET LOCAL app.allowed_orgs
          </p>
        </div>
      </div>

      <div className="flow-connector" aria-hidden="true">
        <i />
      </div>

      <div className="flow-split">
        <div className="flow-tier flow-db">
          <span className="tier-no mono">04</span>
          <div>
            <b>PostgreSQL RLS</b>
            <p>{t('在排序、聚合与下钻前强制过滤不可见行', 'Filter invisible rows before sort, aggregate or drill-down')}</p>
          </div>
        </div>
        <div className="flow-tier flow-db">
          <span className="tier-no mono">05</span>
          <div>
            <b>{t('security_invoker 视图', 'security_invoker views')}</b>
            <p>{t('按调用者角色查基表，收敛可读列与派生指标', 'Evaluate base RLS as caller, expose curated columns only')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DelegatedAuthDiagram() {
  const { t } = useSite();
  const steps = [
    [0, 1, t('提问或上传材料', 'Query or upload file'), false],
    [1, 1, t('按实时规则算授权空间', 'Resolve live allowed scopes'), false],
    [1, 2, t('传应用凭据 + actor + 空间清单', 'App token + actor + scopes[]'), false],
    [2, 2, t('逐项校验空间与归属（越界即拒）', 'Fail-closed scope & owner check'), true],
    [2, 1, t('返回客观结果 / partial 缺页', 'Return facts / partial warnings'), false],
    [1, 0, t('按业务规则渲染或拦截补传', 'Render or halt per app policy'), false],
  ] as const;

  return (
    <div className="run-sheet infra-seq">
      <div className="lane-key">
        {[
          ['01', t('调用入口', 'Caller UI / Agent')],
          ['02', t('业务后端', 'Business Backend')],
          ['03', 'Agent Infra'],
        ].map(([n, name]) => (
          <div key={n}>
            <span>{n}</span>
            {name}
          </div>
        ))}
      </div>
      <div className="threads">
        {steps.map(([from, to, caption, highlight], i) => {
          const cls =
            from === to
              ? from === 1
                ? 'dispatch mid-local'
                : 'dispatch local-action'
              : from === 0 || to === 0
                ? 'dispatch client-action'
                : 'dispatch agent-action';
          return (
            <div
              key={i}
              className={cls + (highlight ? ' commit' : '')}
            >
              <span>{caption}</span>
              {from !== to ? (
                <div className={'arrow-trace ' + (to < from ? 'reverse' : '')} aria-hidden="true">
                  <i />
                  <Icon name="right" size={16} />
                </div>
              ) : (
                <i className="cycle-mark" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>
      <div className="lane-end" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

function DeployTopologyDiagram() {
  const { t } = useSite();
  const modules = [
    { key: 'doc', name: t('文档解析', 'Document'), detail: t('正文 · 页段 · partial', 'Text · pages · partial') },
    { key: 'kb', name: t('知识检索', 'Knowledge'), detail: t('空间 · 索引 · 证据', 'Scopes · index · evidence') },
    { key: 'art', name: t('文件生成', 'Artifacts'), detail: t('模板 · 产物 · 预览', 'Templates · files · preview') },
    { key: 'acq', name: t('信源采集', 'Acquisition'), detail: t('来源 · 原件 · 快照', 'Sources · raw · snapshots') },
  ];

  return (
    <div className="arch-plate topo-plate">
      <div className="topo-band">
        <div className="topo-band-head">
          <span className="mono">HUB</span>
          <b>{t('统一入口 · 模块化单体（契约与集成测试原子演进）', 'Unified Hub · Modular monolith (atomic contracts & tests)')}</b>
        </div>
        <div className="topo-modules">
          {modules.map((m) => (
            <div className="topo-mod" key={m.key}>
              <span className="mono">{m.key}</span>
              <strong>{m.name}</strong>
              <small>{m.detail}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="topo-workers">
        <div className="topo-worker">
          <span className="mono">WORKER · DOC</span>
          <b>{t('文档解析进程', 'Document Worker')}</b>
          <p>{t('隔离重 OCR 算力与积压队列，不阻塞在线检索', 'Isolates heavy OCR bursts from online search')}</p>
        </div>
        <div className="topo-worker">
          <span className="mono">WORKER · ACQ</span>
          <b>{t('信源采集进程', 'Acquisition Worker')}</b>
          <p>{t('独立控制外部站点并发、超时与退避重试', 'Isolates flaky external crawl concurrency & retries')}</p>
        </div>
      </div>

      <div className="topo-db">
        <div className="topo-band-head">
          <span className="mono">POSTGRESQL</span>
          <b>{t('单库四 Schema 逻辑隔离', 'One PostgreSQL instance · four isolated schemas')}</b>
        </div>
        <div className="topo-schemas">
          {['doc', 'kb', 'art', 'acq'].map((s) => (
            <span className="schema-pill mono" key={s}>
              schema.{s}
            </span>
          ))}
        </div>
        <p className="topo-rule">
          {t(
            '硬性工程约束：禁止跨 schema 联表查询，禁止建跨 schema 外键——保留未来单模块无痛拆库退路。',
            'Hard contract: zero cross-schema JOINs and zero cross-schema foreign keys—preserving a clean split path.'
          )}
        </p>
      </div>
    </div>
  );
}

export function Architecture({ kind, index }: { kind: string; index: number }) {
  const { t } = useSite();

  switch (kind) {
    case 'auth-matrix':
      return (
        <Figure
          index={index}
          caption={t(
            '切换合并策略，观察右下角「乙组织 × 成本数据」：把组织集合与数据域集合分别求并集，会静默构造出从未授予的权限。',
            'Switch merge strategies to inspect “Org B × Cost”: unioning organisations and data classes separately fabricates an ungranted permission.'
          )}
        >
          <ScopeMergeDemo />
        </Figure>
      );

    case 'access-modes':
      return (
        <Figure
          index={index}
          style="arch-matrix"
          caption={t(
            '开放自由度越高，模型决策面越大，单靠工具名称表达权限的能力越弱，研发维护的重心也从接口转向数据边界。',
            'Higher query freedom shifts maintenance from hand-written endpoints to view contracts, SQL validation and data-layer guardrails.'
          )}
        >
          <Grid
            name={t('AI 数据访问开放模式对比', 'AI data access mode tradeoffs')}
            columns={[
              t('开放方式', 'Access mode'),
              t('模型可决定', 'Model decides'),
              t('研发长期维护', 'Team maintains'),
            ]}
            rows={[
              [
                t('固定业务 API', 'Fixed APIs'),
                t('选接口、填参数', 'Endpoint & parameters'),
                t('每项操作的权限、口径与出参', 'Auth, metrics & fields per endpoint'),
              ],
              [
                t('预定义指标查询', 'Semantic metrics'),
                t('允许维度内组合指标', 'Allowed metric/dimension mixes'),
                t('指标定义、维度与表关联关系', 'Metric specs, dimensions & joins'),
              ],
              [
                t('受控视图 SQL', 'Controlled SQL'),
                t('自行选表、筛选与聚合', 'Joins, filters & aggregations'),
                t('视图、RLS 范围、函数与预算', 'Views, RLS scope, functions & caps'),
              ],
            ]}
          />
        </Figure>
      );

    case 'filter-order':
      return (
        <Figure
          index={index}
          caption={t(
            '切换两种过滤时机：当排序、LIMIT 或聚合发生在授权过滤之前，可见范围内的排名与平均值都会失真。',
            'Toggle filter ordering: whenever sorting, LIMIT or aggregation runs before authorisation, rankings and averages inside scope corrupt.'
          )}
        >
          <FilterOrderDemo />
        </Figure>
      );

    case 'rls-options':
      return (
        <Figure
          index={index}
          style="arch-matrix"
          caption={t(
            '四种方案并非谁更先进，而是把工程成本挪到不同位置。当前阶段选 RBAC + PostgreSQL RLS，是用数据库绑定换探索分析自由度。',
            'All four options work; each places recurring cost in a different layer. RBAC + PostgreSQL RLS trades database portability for exploratory freedom.'
          )}
        >
          <Grid
            name={t('权限落地方案四向对比', 'Four authorisation architecture options')}
            columns={[
              t('方案', 'Option'),
              t('核心收益', 'Strength'),
              t('必须承担的代价', 'Ongoing cost'),
            ]}
            rows={[
              [
                t('固定业务 API', 'Fixed APIs'),
                t('边界明确、易测易审计', 'Explicit, easy to test & audit'),
                t('每增一种问法就得补写接口', 'New questions stall on API backlog'),
              ],
              [
                t('应用层改写 SQL', 'App SQL rewrite'),
                t('数据库依赖轻、灵活可控', 'Lower DB lock-in, flexible'),
                t('长期维护复杂子查询与窗口改写', 'Fragile AST rewrites across dialects'),
              ],
              [
                t('独立策略引擎', 'Policy engine'),
                t('跨系统集中发布与审计', 'Cross-system rules & central audit'),
                t('仍要下推数据过滤 + 运维同步成本', 'Still needs DB pushdown + sync ops'),
              ],
              [
                <b>RBAC + PG RLS</b>,
                t('双入口共享不可绕过底线', 'Shared floor for API & Agent SQL'),
                t('强绑 PG · 计划排障与产物快照校验', 'PG lock-in · plan triage & artifact checks'),
              ],
            ]}
          />
        </Figure>
      );

    case 'rls-boundary':
      return (
        <Figure
          index={index}
          caption={t(
            '双入口同源收敛：业务接口与 Agent SQL 工具在上层各校各的，但在事务内统一走受限角色、SET LOCAL 范围与 PostgreSQL RLS。',
            'Dual-entry convergence: business APIs and Agent SQL tools run distinct upper checks, then share one transaction-scoped PostgreSQL RLS floor.'
          )}
        >
          <RlsBoundaryDiagram />
        </Figure>
      );

    case 'rls-sql':
      return (
        <Listing
          name="postgres_rls_pattern.sql"
          index={index}
          scrollable
          caption={t(
            'PostgreSQL 16 行级安全核心护栏：非表所有者受限角色 + security_invoker 视图 + 事务级 SET LOCAL（防连接池串权）。',
            'PostgreSQL 16 RLS guardrails: non-owner role + security_invoker views + transaction-local SET LOCAL for pool safety.'
          )}
          source={
            "-- 1. Enable RLS on base table (restricted role cannot bypass)\nALTER TABLE hr_staff ENABLE ROW LEVEL SECURITY;\nCREATE POLICY staff_org_scope ON hr_staff\n  USING (org_id = ANY (string_to_array(\n    current_setting('app.allowed_orgs', true), ','\n  )));\n\n-- 2. Evaluate views with caller privileges instead of view owner\nALTER VIEW v_staff_analytics SET (security_invoker = true);\n\n-- 3. Bind scope per transaction only (never session SET on pooled conns)\nBEGIN READ ONLY;\nSET LOCAL ROLE app_readonly;\nSET LOCAL app.allowed_orgs = 'org_a,org_c';\nSELECT emp_id, score FROM v_staff_analytics ORDER BY score DESC LIMIT 3;\nCOMMIT;"
          }
        />
      );

    case 'reuse-ladder':
      return (
        <Figure
          index={index}
          style="arch-matrix"
          caption={t(
            '抽成服务的判据不是「代码重复了三次」，而是抽成 SDK 之后，各接入方是否仍要重复背负重型运行时与运维成本。',
            'Service extraction is justified not by three similar snippets, but by heavy runtime operations that an SDK leaves duplicated.'
          )}
        >
          <Grid
            name={t('复用层级与代价对照', 'Reuse boundary tradeoffs')}
            columns={[
              t('复用形态', 'Form'),
              t('何时最经济', 'When it pays off'),
              t('需要承担的代价', 'Cost accepted'),
            ]}
            rows={[
              [
                t('各自保留代码', 'Keep separate'),
                t('需求仍在演变、语义随时分叉', 'Semantics still diverging fast'),
                t('同类缺陷可能要多处修复', 'Same bug may need fixing twice'),
              ],
              [
                t('共享库 / SDK', 'Shared SDK'),
                t('语义稳定、纯计算、无重状态', 'Stable semantics, light runtime'),
                t('各接入方独立升级与管依赖', 'Callers upgrade deps separately'),
              ],
              [
                <b>{t('独立服务', 'Shared service')}</b>,
                t('含 OCR 引擎、队列与原件存储', 'Shared queues, engines & storage'),
                t('网络故障面、版本兼容与共损半径', 'Network hops, versioning & blast radius'),
              ],
            ]}
          />
        </Figure>
      );

    case 'infra-boundary':
      return (
        <Figure
          index={index}
          caption={t(
            '跨系统委托授权链路：业务后端按实时状态算出允许空间，Agent Infra 负责凭据鉴权、封闭校验空间清单，并只返回客观结果。',
            'Delegated authorisation across systems: business backends compute live allowed scopes; Agent Infra enforces fail-closed checks and returns factual outcomes.'
          )}
        >
          <DelegatedAuthDiagram />
        </Figure>
      );

    case 'deploy-topology':
      return (
        <Figure
          index={index}
          caption={t(
            '同一仓库下的部署分层：先拆重负载后台 Worker，API 保留在统一 Hub，PostgreSQL 内用四套隔离 schema 守住未来拆分退路。',
            'Deployment layering inside one repo: isolate heavy background workers first, keep HTTP contracts in one Hub, and isolate four PostgreSQL schemas.'
          )}
        >
          <DeployTopologyDiagram />
        </Figure>
      );

    case 'failure-matrix':
      return (
        <Figure
          index={index}
          style="arch-matrix"
          caption={t(
            '集中化之后最容易踩的坑是把「服务不可用」和「明确拒绝」揉成同一种异常，导致好心的降级兜底悄悄绕过权限检查。',
            'Collapsing unavailability and explicit denial into one error lets well-meaning fallback code accidentally fail open.'
          )}
        >
          <Grid
            name={t('公共服务失败语义与安全处置', 'Shared service failure semantics')}
            columns={[
              t('失败类型', 'Outcome'),
              t('正确处理动作', 'Safe caller action'),
              t('危险误区', 'Dangerous pitfall'),
            ]}
            rows={[
              [
                t('暂不可用 503', 'Unavailable 503'),
                t('纯文本可降级，复杂文件提示重试', 'Fallback for plain text; retry heavy files'),
                t('无限同步重试拖垮业务线程', 'Blocking retry storms'),
              ],
              [
                <b>{t('明确拒绝 403', 'Forbidden 403')}</b>,
                t('原样拒绝并记录审计，不换路径', 'Propagate denial, never bypass'),
                t('走通用 catch 降级本地读取（越权）', 'Catch-all local fallback (fail open)'),
              ],
              [
                t('部分成功 partial', 'Partial parse'),
                t('预览展示已读页；审核流程拦截补传', 'Preview ok; strict review halts'),
                t('静默拼成正文掩盖缺失页段', 'Concatenate text & hide missing pages'),
              ],
              [
                t('长调用依据漂移', 'Stale snapshot'),
                t('写回事务复核快照，变化则弃算重跑', 'Recheck snapshot on write; recompute'),
                t('整个模型耗时期间锁死数据库行', 'Holding DB row locks across LLM calls'),
              ],
            ]}
          />
        </Figure>
      );

    case 'evolution-triggers':
      return (
        <Figure
          index={index}
          style="arch-matrix"
          caption={t(
            '架构取舍的有效期由客观触发条件界定。四条红线里任意一条真实触线，今天被否决的重方案就值得重新评估。',
            'Every architectural choice has an expiry trigger. Once any observable condition below fires in production, revisit the heavier option.'
          )}
        >
          <Grid
            name={t('架构重估与演进触发条件', 'Architecture re-evaluation triggers')}
            columns={[
              t('当前选择', 'Current choice'),
              t('何时必须重估（客观信号）', 'Observable flip trigger'),
              t('下一步演进', 'Next step'),
            ]}
            rows={[
              [
                t('应用自算委托权限', 'App-delegated scopes'),
                t('≥3 系统共享同一跨应用规则且要求全公司秒级统一撤销', '3+ backends share rules needing unified instant revocation'),
                t('引入独立策略与撤销服务', 'Central policy & revocation service'),
              ],
              [
                t('Hub 单体 + 拆 Worker', 'Modular Hub + Workers'),
                t('单模块发版故障反复迫使无关模块陪跑回滚（非算力问题）', 'One module’s bad release repeatedly rolls back unrelated modules'),
                t('按发布边界拆出独立服务', 'Split along release-blast boundary'),
              ],
              [
                t('PG RLS 兜底行安全', 'PostgreSQL RLS'),
                t('分析体量迁出 PG 进入多引擎 OLAP，行策略语义不再统一', 'Analytics outgrows PG into multi-engine OLAP'),
                t('查询编译层统一语义与策略下推', 'Query-compiler semantic pushdown'),
              ],
              [
                t('权限快照粗粒度复核', 'Scope-snapshot check'),
                t('缩权引发的报告重算延迟与 Token 账单显著高于血缘维护成本', 'Recompute latency & tokens exceed lineage maintenance cost'),
                t('引入字段/记录级数据血缘', 'Row/column provenance tracking'),
              ],
            ]}
          />
        </Figure>
      );

    default:
      return null;
  }
}
