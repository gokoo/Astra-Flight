import { words as w, type Words, type Place, type Language } from '../core/nav';
import type { Subject } from './issue';
import { numbers } from './numbers';

export const SITE_ORIGIN = (
  import.meta.env?.VITE_PUBLIC_SITE?.trim() || 'https://yifei.degotchi.com'
).replace(/\/+$/, '');

export const AUTHOR = {
  nameZh: '张翼飞',
  nameEn: 'Yifei Zhang',
  email: 'yifei906@gmail.com',
  jobTitleZh: '独立产品工程构建者 · 复杂业务系统与可控 AI 落地',
  jobTitleEn: 'Independent Product Engineer & Applied AI Systems Builder',
  sameAs: [
    'https://apps.apple.com/us/app/id6848992464',
    'https://solpane.degotchi.com/',
    'https://xiaoman.degotchi.com/',
    'https://radar.degotchi.com/',
    'https://gokoo.degotchi.com/',
  ],
};

export type FaqItem = { q: Words; a: Words };

export type PageSeo = {
  seoTitle: Words;
  description: Words;
  keywords: { zh: string[]; en: string[] };
  tldr?: Words;
  faq?: FaqItem[];
  datePublished: string;
  dateModified: string;
  ogImage?: string;
  software?: {
    name: Words;
    category: string;
    os?: string;
    url?: string;
  };
};

export const homeSeo: PageSeo = {
  seoTitle: w(
    '张翼飞（Yifei Zhang）— 独立产品工程构建者 · 企业软件与可控 AI 落地',
    'Yifei Zhang — Independent Product Engineer · Enterprise Software & Applied AI'
  ),
  description: w(
    `张翼飞个人网站与项目简历：独立交付 ${numbers.projects} 个软件项目，服务 ${numbers.reviews} 场评聘、${numbers.dossiers}+ 份评审材料与 ${numbers.trainees.toLocaleString('en-US')} 人次 AI 培训。涵盖灵枢 iHR、AgentPlatform、衡绩 PerfGrid、线上评分、同行·小满与 App Store 应用晴窗 Solpane。`,
    `Portfolio and project CV of Yifei Zhang: ${numbers.projects} shipped software projects supporting ${numbers.reviews} panel reviews, ${numbers.dossiers}+ dossiers and ${numbers.trainees.toLocaleString('en-US')} AI trainees — Lingshu iHR, AgentPlatform, PerfGrid, Interview Scoring, Tongxing and Solpane on the App Store.`
  ),
  keywords: {
    zh: [
      '张翼飞',
      '独立开发者',
      '企业 AI 落地',
      'AI Agent 架构',
      '灵枢 iHR',
      '人力资源数据分析',
      'PostgreSQL 租约幂等',
      '企业绩效计分引擎',
      '非技术团队 AI 培训',
      '晴窗 Solpane',
    ],
    en: [
      'Yifei Zhang',
      'independent product engineer',
      'enterprise AI builder',
      'AI agent runtime PostgreSQL',
      'HR workforce analytics',
      'SQL AST drill-down',
      'LLM evaluation audit',
      'Solpane iOS',
    ],
  },
  datePublished: '2026-12-14',
  dateModified: '2026-12-30',
  ogImage: 'media/ihr-film.webp',
};

export const specialSeo: Record<'flight' | 'ihr-analysis', PageSeo> = {
  flight: {
    seoTitle: w(
      '机械飞鸟 3D 交互拆解（822 个零件 · Three.js / GLSL）— 张翼飞',
      'In Flight: Interactive 3D Mechanical Bird (822 Parts · Three.js / GLSL) — Yifei Zhang'
    ),
    description: w(
      '首页机械飞鸟的交互式 3D 拆解实验室：基于 Blender、Three.js 与 GLSL，支持金属/透视/线框模式、按 58 组转轴分层拆解 822 个零件并导出定制海报。',
      'Interactive 3D breakdown of the mechanical bird built with Blender, Three.js and GLSL: X-ray and wireframe modes, 58 articulated pivots across 822 parts, and poster export.'
    ),
    keywords: {
      zh: ['Three.js 3D 拆解', 'Blender 机械建模', 'WebGL GLSL 着色器', '交互式 3D 网页', '张翼飞'],
      en: ['Three.js 3D exploded view', 'Blender mechanical rig', 'WebGL GLSL shader', 'interactive 3D web'],
    },
    tldr: w(
      '用 Blender 建模 822 个独立机械零件与 58 组转轴，在浏览器中通过 Three.js + GLSL 实现实时分层拆解、透视/线框切换与高分辨率海报导出。',
      'Modelled 822 mechanical parts across 58 pivots in Blender and built a real-time Three.js/GLSL browser lab with joint explosion, X-ray views and poster export.'
    ),
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    ogImage: 'flight/study.webp',
  },
  'ihr-analysis': {
    seoTitle: w(
      '灵枢 iHR 交互分析样本（1,119 人流向、技能矩阵与负荷预警复核）— 张翼飞',
      'Lingshu iHR Interactive Workforce Study (1,119 Staff, Skill Matrix & Alerts) — Yifei Zhang'
    ),
    description: w(
      '直接在线操作灵枢 iHR 脱敏人才盘点数据集：1,119 人四层桑基流向、138 人天散点中位线、11 部门×22 技能热力矩阵，复核 963 条负荷预警的分母口径差异。',
      'Interactive workforce analytics sample from Lingshu iHR: 1,119-person Sankey flow, allocation scatter plot, 11×22 skill matrix and denominator audit for 963 workload alerts.'
    ),
    keywords: {
      zh: ['人才盘点可视化', '桑基图交互分析', '技能矩阵热力图', 'HR 数据分析', '灵枢 iHR'],
      en: ['workforce analytics dashboard', 'Sankey skill flow', 'skill matrix heatmap', 'HR data governance'],
    },
    tldr: w(
      '在一份 1,119 人脱敏样本里，963 条负荷预警中有 959 条来自仅记录 16 天出勤的组别；通过联动桑基图、散点框选与技能矩阵，先验分母再定跨组调人方案。',
      'Across a sanitised 1,119-person cohort, 959 of 963 workload alerts stemmed from a 16-day attendance denominator; linked Sankey, scatter and skill matrix views verify the denominator before staffing transfers.'
    ),
    datePublished: '2026-12-29',
    dateModified: '2026-12-30',
    ogImage: 'media/ihr-film.webp',
  },
};

export const articleSeo: Record<Subject, PageSeo> = {
  ihr: {
    seoTitle: w(
      'Text-to-SQL 图表下钻怎么做口径一致？用 pglast 复用原 SQL（灵枢 iHR 复盘）— 张翼飞',
      'Verifiable Text-to-SQL Chart Drill-Down with pglast & PostgreSQL RLS (Lingshu iHR) — Yifei Zhang'
    ),
    description: w(
      '企业 HR 智能分析系统灵枢 iHR 工程复盘：为什么图表下钻不能靠二次追问 AI，如何用 PostgreSQL pglast 解析 SQL AST 复用原查询，并划清人数一致、集合一致与快照一致三层边界。',
      'Engineering case study from Lingshu iHR: replacing second-turn AI drill-down prompts with pglast SQL AST reuse under PostgreSQL RLS, and separating count, set and snapshot consistency.'
    ),
    keywords: {
      zh: ['Text-to-SQL 下钻', 'SQL AST 解析 pglast', 'PostgreSQL RLS 权限', 'BI 图表明细一致', '企业 HR 智能分析', '灵枢 iHR'],
      en: ['Text-to-SQL drill-down', 'pglast SQL AST', 'PostgreSQL RLS', 'verifiable AI analytics', 'Lingshu iHR'],
    },
    tldr: w(
      '做企业级 Text-to-SQL 分析时，点图表「查看明细」若让大模型重新写 SQL，极易出现图表总数与明细名单口径漂移。灵枢 iHR 改用 pglast 解析原图 SQL 语法树并保留原始 FILTER 与 RLS 权限，并明确区分计数一致、成员集合一致与历史快照一致三层边界。',
      'In enterprise Text-to-SQL analytics, asking an LLM to write a fresh query for chart drill-down often drifts from the chart total. Lingshu iHR parses and reuses the chart SQL AST via pglast under PostgreSQL RLS, separating count, membership set and snapshot consistency.'
    ),
    faq: [
      {
        q: w('AI 数据分析图表点击「查看明细」为什么容易和图表数字对不上？', 'Why do AI chart drill-downs often disagree with the chart count?'),
        a: w(
          '如果下钻时重新把问题发给大模型生成第二条 SQL，模型可能漏掉原图的过滤条件、去重口径或时间窗口；即使人数碰巧相同，背后查出的成员集合也可能已经变了。',
          'Re-prompting the LLM for a second SQL query risks dropping original filters, DISTINCT clauses or date windows — and even matching counts can hide a changed set of records.'
        ),
      },
      {
        q: w('如何用 PostgreSQL 和 pglast 保证图表明细与原图同源？', 'How do PostgreSQL and pglast keep drill-downs consistent with the chart?'),
        a: w(
          '使用 pglast 解析画图 SQL 的抽象语法树，保留原始 FROM、JOIN、WHERE 与聚合 FILTER 条件，在同一 PostgreSQL RLS 权限上下文下直接改写为明细查询，避免 AI 二次臆测。',
          'Parse the chart SQL AST with pglast, preserve its exact FROM, JOIN, WHERE and aggregate FILTER clauses, and rewrite it into a detail query under the same PostgreSQL RLS context.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('灵枢 iHR', 'Lingshu iHR'), category: 'BusinessApplication', os: 'Web' },
  },
  agent: {
    seoTitle: w(
      'AI Agent 长任务断线续传怎么做？PostgreSQL 幂等键、租约代次与 SSE 检查点 — 张翼飞',
      'Durable AI Agent Runs with PostgreSQL Idempotency Keys, Lease Fencing & SSE — Yifei Zhang'
    ),
    description: w(
      'AgentPlatform 运行底座架构复盘：浏览器断开或工作进程崩溃后如何防止智能体重复执行与丢字？详解单库 PostgreSQL 幂等键、FOR UPDATE SKIP LOCKED 租约代次与先落库后 SSE 推送。',
      'Architecture case study for AgentPlatform: separating multi-minute AI agent runs from browser tabs using PostgreSQL idempotency keys, lease generation fencing and checkpointed SSE streaming.'
    ),
    keywords: {
      zh: ['AI Agent 长任务持久化', 'PostgreSQL 租约防重', 'SSE 断线重连', 'AgentPlatform 架构', '幂等键 fencing token', '智能体基础设施'],
      en: ['durable AI agent runtime', 'PostgreSQL lease fencing', 'SSE reconnect', 'idempotency key', 'AgentPlatform'],
    },
    tldr: w(
      '耗时数分钟的 AI Agent 报告任务不能绑定浏览器连接生命周期。AgentPlatform 用单库 PostgreSQL 承载协调层：前端幂等键接住握手断线，lease_generation 租约代次阻止僵尸进程并发覆写，检查点先落库再推 SSE，并对外部写操作施加下游幂等或人工确认闸口。',
      'Multi-minute AI agent runs cannot be tied to a browser tab. AgentPlatform coordinates runs in PostgreSQL with client idempotency keys, lease-generation fencing against stale workers, committed checkpoints before SSE streaming, and human confirmation gates for external writes.'
    ),
    faq: [
      {
        q: w('AI Agent 执行长任务时用户关掉网页或断网怎么办？', 'How should an AI agent handle a closed tab or dropped connection during a long run?'),
        a: w(
          '将任务生命周期与 HTTP/SSE 连接解耦：创建任务时写入前端幂等键，执行进度按检查点先持久化到 PostgreSQL 再推送 SSE，客户端重连后按任务号拉取已落库进度并继续订阅。',
          'Decouple job lifetime from the HTTP/SSE stream: attach a client idempotency key at creation, persist checkpoints in PostgreSQL before streaming SSE events, and let reconnecting clients resume from committed state.'
        ),
      },
      {
        q: w('为什么选择单库 PostgreSQL 而不是独立分布式编排引擎来做 Agent 运行底座？', 'Why use PostgreSQL instead of a separate distributed workflow engine for an agent runtime?'),
        a: w(
          '中小规模企业内部 AI 平台往往无需运维复杂编排集群；PostgreSQL 原生的事务、唯一索引幂等键、FOR UPDATE SKIP LOCKED 与递增 lease_generation 即可在单库内提供强一致的任务认领与并发防重。',
          'For internal enterprise AI platforms, PostgreSQL transactions, unique idempotency indexes, FOR UPDATE SKIP LOCKED and monotonic lease generations provide strong consistency without running a separate orchestration cluster.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('AgentPlatform', 'AgentPlatform'), category: 'DeveloperApplication', os: 'Web' },
  },
  perf: {
    seoTitle: w(
      '企业绩效计分引擎设计：显式空值状态、Python AST 公式校验与人机确认边界（衡绩）— 张翼飞',
      'Enterprise Performance Scoring Engine: Explicit States, Python AST Validation & Human Review — Yifei Zhang'
    ),
    description: w(
      '衡绩 PerfGrid / 小单元绩效评价复盘：如何用显式状态位区分「缺分、零分与暂缓评价」，用 Python AST 安全校验自定义计分公式，并将易被博弈的指标留给人工确认与反驳。',
      'Case study of PerfGrid: separating pending, explicit-zero and deferred states, validating custom formulas safely with Python AST, and keeping gameable metrics in human sign-off.'
    ),
    keywords: {
      zh: ['绩效计分引擎', 'Python AST 公式校验', '缺分与零分区分', '古德哈特定律考核', '企业绩效系统设计', '衡绩 PerfGrid'],
      en: ['performance scoring engine', 'Python AST formula validation', 'Goodhart law metrics', 'HR performance software', 'PerfGrid'],
    },
    tldr: w(
      '绩效考核软件最常栽在两个边界：一是把「待输入」和「得零分」混成同一个 54 分，二是把易被钻空子的指标硬写进死公式。衡绩通过显式状态机、暂缓指标权重重分、Python AST 预检封堵算术风险，同时把主观判断明确保留在「AI 建议 + 人工确认反驳」流程中。',
      'Performance software fails when missing ratings blur into zeroes or when gameable targets are forced into rigid formulas. PerfGrid combines explicit rating states, weight redistribution for deferred items, shared Python AST validation and human-confirmed sign-off.'
    ),
    faq: [
      {
        q: w('绩效系统中如何安全执行业务方自定义的计分公式？', 'How can performance software safely evaluate custom user-defined scoring formulas?'),
        a: w(
          '绝不要直接 eval 字符串；应使用 Python AST 解析表达式白名单（仅允许算术运算、min/max/round 等受控函数与声明变量），在合同签订前同步校验语法、目标为零分母风险并支持代入试算。',
          'Never eval raw strings; parse formulas via a restricted Python AST allowlist of arithmetic ops and approved functions, validating zero-target edge cases and previewing results before contract sign-off.'
        ),
      },
      {
        q: w('考核指标里「暂未填分」「0 分」和「本期暂缓评价」在系统里应该怎么区分？', 'How should a scoring engine distinguish missing entries, explicit zeroes and deferred metrics?'),
        a: w(
          '三者必须作为显式状态位独立存储：缺分保留权重但阻止定档，显式零分正常计入总分，暂缓评价则将对应指标退出当期计算并按比例重分其余有效指标权重。',
          'Store them as explicit states: pending entries hold weight and block final grading, explicit zeroes count toward the score, and deferred metrics exit the cycle with remaining weights normalised.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('智擎 · 小单元绩效评价', 'PerfGrid / Unit Performance'), category: 'BusinessApplication', os: 'Web' },
  },
  tongxing: {
    seoTitle: w(
      '非技术团队怎么落地 AI 培训？6 章 31 节互动课《同行·小满》课程与交互设计 — 张翼飞',
      'Teaching AI to Non-Coders: Designing the 31-Lesson Interactive Course Tongxing · Xiaoman — Yifei Zhang'
    ),
    description: w(
      '服务 2,800 人次企业 AI 培训沉淀的互动课程《同行·小满》设计复盘：为什么纯讲提示词公式回到工位就用不上，以及如何用「带教 AI 新同事」让业务同事把真实任务落成工具。',
      'Course design study behind Tongxing · Xiaoman (used across 2,800 AI trainees): why prompt templates fail on Monday morning and how mentoring an AI new hire turns real briefs into tools.'
    ),
    keywords: {
      zh: ['企业 AI 培训怎么落地', '非技术团队学 AI', 'AI 互动课程设计', '同行小满', '提示词工程教学', 'AI 赋能业务'],
      en: ['enterprise AI training', 'teaching AI to non-coders', 'interactive AI course', 'Tongxing Xiaoman'],
    },
    tldr: w(
      '给不写代码的业务同事讲 AI，背提示词模板很难迁移到真实工位。我把 2,800 人次内训做成 6 章 31 节免登互动课《同行·小满》，让学员以「带教人」视角给 AI 新人补齐背景、目标与验收标准，直接对照两次方案差异并把高频环节做成轻量工具。',
      'Prompt-formula workshops rarely transfer back to non-technical desks. Drawing on 2,800 trainees, Tongxing · Xiaoman turns AI enablement into 31 open interactive lessons where learners mentor an AI new hire and compare how clearer briefs reshape real deliverables.'
    ),
    faq: [
      {
        q: w('为什么企业买了 AI 工具、做了提示词培训，业务同事还是用不上？', 'Why do teams struggle to apply AI after taking prompt-engineering workshops?'),
        a: w(
          '因为课堂只教抽象话术，没有把同事手头正在做的真实业务交办拆开练习；回到工位面对模糊需求，依然不知道该先交代哪些背景、边界和验收标准。',
          'Workshops focus on generic prompt tricks rather than decomposing real daily briefs, leaving colleagues unsure which context, constraints and acceptance criteria to supply on Monday.'
        ),
      },
      {
        q: w('《同行·小满》AI 互动课可以免费直接体验吗？', 'Can I try the Tongxing · Xiaoman interactive AI course directly?'),
        a: w(
          '可以，课程已公开部署在 xiaoman.degotchi.com，全套 6 章 31 节免登录即可直接上手体验交办对比与智能体装配实验。',
          'Yes — all 6 chapters and 31 interactive lessons are publicly open without sign-in at xiaoman.degotchi.com.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('同行 · 小满', 'Tongxing · Xiaoman'), category: 'EducationalApplication', os: 'Web', url: 'https://xiaoman.degotchi.com/' },
  },
  'interview-agent': {
    seoTitle: w(
      'AI 工作流日志排障：933 次读取标「已完成」，为什么统一设 30 秒超时会误杀？— 张翼飞',
      'AI Workflow Trace Analysis: Why a Blanket 30s Timeout Misdiagnoses 933 “Completed” Lookups — Yifei Zhang'
    ),
    description: w(
      '474 场评聘、400+ 份材料实战的评聘智能体性能复盘：交叉核对 17,572 条步骤日志与 1,433 次读取返回状态，拆解外层吞异常、大量 skipped 扭曲 P95 与并行超时估算误区。',
      'AgentOps trace audit from the Review Assistant (474 reviews, 400+ dossiers): cross-checking 17,572 steps and 1,433 lookups to expose swallowed errors, skipped-skewed P95 and parallel timeout traps.'
    ),
    keywords: {
      zh: ['AI Agent 日志分析', 'AgentOps 性能优化', 'P95 尾延迟陷阱', '30 秒超时误杀', '评聘智能体', '大模型工作流可观测性'],
      en: ['AI agent observability', 'AgentOps trace analysis', 'P95 latency skew', 'LLM timeout tuning', 'Review Assistant'],
    },
    tldr: w(
      '核对评聘智能体两批共 1,433 次读取日志发现：第一批超过 30 秒的 23 次读取全部成功，下一批超过 30 秒的 62 次却全部失败且外层仍标「已完成」。可观测性必须做到三条底线：外层不吞内层失败、算 P95 前剔除 skipped、并行链路不能用串行截断相加估收益。',
      'Auditing 1,433 lookups across two batches showed all 23 slow calls (>30s) succeeded in batch one while all 62 failed in batch two despite outer “completed” flags. Reliable AgentOps requires surfacing inner failures, excluding skipped calls from P95 and never summing parallel savings linearly.'
    ),
    faq: [
      {
        q: w('为什么给 AI Agent 工具调用设统一 30 秒超时很危险？', 'Why is a blanket 30-second timeout dangerous for AI agent tool calls?'),
        a: w(
          '在慢查询正常完成的批次里，超过 30 秒的调用可能 100% 是有效结果，一刀切超时会把高价值材料全切掉；而真正需要隔离的是上游挂死，必须结合细分阶段埋点与状态码判断。',
          'In healthy slow batches, every call past 30s can still return valid data; a blanket cap discards real evidence instead of isolating stalled upstreams with stage-level timings and error codes.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('评聘智能体', 'Review Assistant'), category: 'BusinessApplication', os: 'Web' },
  },
  score: {
    seoTitle: w(
      '电子签字评分系统的数据一致性：80.385 浮点舍入分歧与 SHA-256 联签重认 — 张翼飞',
      'Data Integrity in Signed Panel Scoring: 80.385 Decimal Rounding & SHA-256 Re-Approval — Yifei Zhang'
    ),
    description: w(
      '线上评分工作台（474 场评聘实战）工程复盘：解决 JavaScript 浮点 80.385 舍入导致看板与签字单相差 0.01，以及用按行 SHA-256 摘要实现改分/改评语后自动阻断导出并触发重签。',
      'Engineering review of Interview Scoring (474 panel sessions): fixing an 80.385 IEEE-754 rounding split with decimal arithmetic and binding exports to row-level SHA-256 approvals.'
    ),
    keywords: {
      zh: ['JavaScript 浮点舍入 80.385', 'Decimal 精确计分', '电子签名 SHA-256 摘要', '面试评分系统', '数据一致性'],
      en: ['JavaScript floating point rounding', 'decimal arithmetic scoring', 'SHA-256 e-signature integrity', 'interview scoring system'],
    },
    tldr: w(
      '线上评分系统若在看板、签字单和导出表各自算分，JS 浮点 80.385 舍入会制造 0.01 分差。我们将计算收口为十进制精确运算、末尾统一舍入，并将每次电子签署绑定到按行计算的 SHA-256 摘要——哪怕改 0.1 分或一条评语，正式导出立即锁死直至受影响评委重签。',
      'When live dashboards, sign-off sheets and exports calculate totals separately, IEEE-754 rounding at 80.385 creates a 0.01 split. Switching to decimal arithmetic with single final rounding and row-level SHA-256 digests locks export whenever even a 0.1 mark or comment changes.'
    ),
    faq: [
      {
        q: w('评分系统中改了 0.1 分或一句评语，如何防止导出过期的旧签字表？', 'How do you stop a scoring system from exporting stale signatures after a 0.1 edit?'),
        a: w(
          '对每一行包含所有评委打分与评语的规范化载荷计算 SHA-256 摘要并与签字记录绑定；任何改动都会令摘要不匹配，导出接口服务端校验不通过即自动阻断正式版生成。',
          'Compute a canonical SHA-256 digest over each row’s marks and comments and bind every approval to it; any edit invalidates the digest and blocks official export on the server until re-signed.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('线上评分工作台', 'Interview Scoring'), category: 'BusinessApplication', os: 'Web' },
  },
  audit: {
    seoTitle: w(
      'LLM 自动评测为什么失真？同一批回答跑出 30 / 21 / 17 三张成绩单的判分器复盘 — 张翼飞',
      'Why Automated LLM Graders Drift: Same Answers Scoring 30, 21 and 17 — Yifei Zhang'
    ),
    description: w(
      'Coverage-CEG 大模型评测实验复盘：回答一字未改，仅切换断言提取方式和逗号切句，通过率从 30 降到 21 再到 17；附逐题 CSV 与可运行 Python 复现脚本。',
      'LLM evaluation audit: holding model answers constant while changing claim extraction and comma splitting dropped passes from 30 to 21 to 17. Includes paired CSV and Python audit script.'
    ),
    keywords: {
      zh: ['LLM 评测判分器', '大模型准确率评测陷阱', 'Jaccard 相似度误判', 'Coverage-CEG', 'RAG 证据校验'],
      en: ['LLM evaluation grader bias', 'automated eval audit', 'Jaccard claim matching', 'RAG verification'],
    },
    tldr: w(
      '在 6 类模板×5 变体共 30 道评测题里，模型回答一字未改，仅将判分输入从自列断言改为正文切句并按逗号切分，通过数便从 30 跌至 21 再跌至 17——暴露出字对 Jaccard 长度惩罚、否定词漏配与逗号拆断因果证据三类自动判分器失真。',
      'Across 30 answers (6 templates × 5 variants), keeping every answer identical while switching from declared claims to sentence and comma splits dropped passes from 30 to 21 to 17 — exposing Jaccard length penalties, missed negations and broken causal clauses.'
    ),
    faq: [
      {
        q: w('用字符 2-gram Jaccard 自动给大模型回答打分有哪些典型误判？', 'What are the typical failure modes of character 2-gram Jaccard LLM graders?'),
        a: w(
          '主要有三类：模型多写半句合理解释就会拉大分母导致相似度掉线、规则词表漏掉「不必然」等否定表达导致反义误过、以及按逗号硬切句拆散原本成立的证据因果。',
          'Three main traps: extra valid explanation inflates the denominator and drops overlap, fixed negation lists miss nuanced phrasing, and comma splitting breaks causal evidence across clauses.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
  },
  priority: {
    seoTitle: w(
      '人才组队算法的贪心陷阱与二分图匹配边界：调换两行需求顺序为何改变缺人结论？— 张翼飞',
      'Greedy vs Bipartite Matching in Staffing Software: Why Row Order Flipped a Vacancy — Yifei Zhang'
    ),
    description: w(
      '灵枢 iHR 组队算法复盘：两人两岗调换顺序就从缺人变满员；用 19,683 张穷举小表对比贪心与二分图最大权匹配，并拆解数学最优为何反而可能放弃 86 分去凑两个 1 分。',
      'Staffing algorithm review from Lingshu iHR: a 2×2 counterexample and 19,683 matrices comparing greedy selection with bipartite matching, plus why hard qualification gates matter.'
    ),
    keywords: {
      zh: ['贪心算法反例', '二分图最大权匹配', '人才调配组队算法', 'Bellman-Ford 匹配', '灵枢 iHR'],
      en: ['greedy assignment counterexample', 'bipartite matching staffing', 'Bellman-Ford matching', 'Lingshu iHR'],
    },
    tldr: w(
      '按需求行顺序贪心挑最高分候选人，只要第一行占走了唯一能补第二行的多面手，系统就会误报「无人可用」。引入全局二分图匹配虽能消除顺序依赖，但若不拆清硬性资格门槛，满员优先目标反而可能放弃 86 分专家去凑两个 1 分人选。',
      'Greedy row-by-row assignment can report a false vacancy whenever the first role consumes the only cross-skilled candidate. Global bipartite matching removes order sensitivity, but without explicit hard qualification thresholds it can trade an 86-point match for two 1-point fills.'
    ),
    faq: [
      {
        q: w('资源分配或人员组队用贪心算法为什么经常出现假性缺人？', 'Why does greedy assignment create false shortages in team staffing?'),
        a: w(
          '贪心算法按当前行局部最高分先锁定人选，没有考虑被锁走的人是否是后面稀缺岗位的唯一合格候选，导致全局有可行解却局部无解。',
          'Greedy selection locks the local highest scorer for the current row without checking whether that person is the sole qualified candidate for a later scarce role.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
  },
  retrieval: {
    seoTitle: w(
      '企业知识库 RAG 校验盲点：「需提交」改成「无需提交」，旧条款为何还能通过子串验证？— 张翼飞',
      'RAG Source Verification Blind Spot: Why “No Longer Required” Still Matched “Required” — Yifei Zhang'
    ),
    description: w(
      '灵枢 iHR × Agent Infra 企业知识检索复盘：本地改制度、远端异步建索引期间，为什么 snippet in content 子串校验拦不住单字否定改写，以及如何用文档级内容摘要兜底。',
      'Enterprise RAG verification case study: why substring checks fail when a policy flips from “required” to “no longer required” during async re-indexing, and how document digests close the gap.'
    ),
    keywords: {
      zh: ['企业知识库 RAG 校验', '异步索引陈旧引用', '子串匹配盲点', '文档摘要版本校验', 'Agent Infra'],
      en: ['enterprise RAG verification', 'stale index citation bug', 'substring verification flaw', 'document digest check'],
    },
    tldr: w(
      '当制度正文在本地修改、远端检索引擎异步更新索引时，若仅用 `snippet in doc.content_md` 校验引用是否过时，「需提交」改为「无需提交」仍会作为子串悄然通过。正确做法是为索引绑定文档级正文摘要哈希，在版本不一致时直接拦截或降级实时核验。',
      'When policies update locally ahead of async search indexing, checking `snippet in doc.content_md` lets “required” silently match inside “no longer required”. Binding indexed chunks to a document-level content digest catches stale citations immediately.'
    ),
    faq: [
      {
        q: w('RAG 知识库如何防止引用已修改或作废的旧制度条款？', 'How can an enterprise RAG system prevent citing outdated policy clauses?'),
        a: w(
          '不能只靠片段子串匹配，应在每次入库/索引时携带源文档的内容摘要（Hash）与版本号，召回阶段先比对当前有效文档摘要，失配即拒绝直接引用并回退到最新正文检索。',
          'Store a content hash and version of the source document with every indexed chunk, verify it against the live document digest at retrieval time, and reject stale chunks instead of relying on substring checks.'
        ),
      },
    ],
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
  },
  workload: {
    seoTitle: w(
      '工时统计 SQL 口径排坑：饱和度 0.2 亮绿灯背后的隐藏分母、跨月错位与舍入边界 — 张翼飞',
      'Workload Reporting SQL Audit: Hidden Denominators, Mismatched Months & Rounding Edges — Yifei Zhang'
    ),
    description: w(
      '灵枢 iHR 工作量雷达 SQL 视图复盘：为什么项目饱和度 0.2 却亮起「填报饱和」绿灯？拆解隐藏工时分母、考勤与工时跨月时间窗口错位，以及上游 ROUND 三位小数引发的三分钟跳变。',
      'SQL reporting audit from Lingshu iHR: tracing why a 0.2 project allocation triggers a green status badge across hidden timesheet denominators, mismatched 3-month windows and upstream rounding.'
    ),
    keywords: {
      zh: ['工时统计 SQL 口径', '饱和度计算陷阱', 'PostgreSQL ROUND 边界', 'HR 工作量雷达', '数据口径治理'],
      en: ['SQL workload reporting', 'PostgreSQL ROUND edge case', 'time-window mismatch SQL', 'HR capacity radar'],
    },
    tldr: w(
      '工作量雷达里「项目饱和度 0.2」与「绿灯填报饱和」同框，背后叠着三重 SQL 口径陷阱：前端只展项目占比却用填报工时判灯、考勤与工时各取最新三个月造成跨月错位、以及上游视图提前 ROUND(..., 3) 让差 3 分钟的记录越过 0.7 阈值。',
      'Seeing 0.2 allocation beside a green “sufficient hours” badge traced to three SQL traps: hidden timesheet denominators in the classifier, mismatched 3-month windows between attendance and timesheets, and upstream ROUND(..., 3) flipping the 0.7 threshold over three minutes.'
    ),
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
  },
  chiproom: {
    seoTitle: w(
      'Web Audio 浏览器 8-bit 合成器与无缝 WAV/MIDI 导出实现（芯音室）— 张翼飞',
      'Building a Browser 8-Bit Web Audio Synthesiser with Seamless WAV & MIDI Export (Chiproom) — Yifei Zhang'
    ),
    description: w(
      '芯音室技术手记：如何将乐句与时间线解耦，用 Web Audio 音频时钟前瞻调度与双圈离线渲染在浏览器里编曲并无损导出循环 WAV、MIDI 与工程文件。',
      'Maker notes on Chiproom: decoupling musical phrases from timeline slots and sharing one Web Audio engine across live look-ahead playback and seamless offline WAV/MIDI export.'
    ),
    keywords: {
      zh: ['Web Audio API 合成器', '浏览器 MIDI 导出', '无缝循环 WAV 离线渲染', '8-bit 编曲器', '芯音室'],
      en: ['Web Audio API synthesiser', 'browser MIDI export', 'OfflineAudioContext seamless WAV loop', 'Chiproom'],
    },
    tldr: w(
      '芯音室把乐句数据与时间线引用解耦，采用 Web Audio 音频时钟前瞻调度避免 JS 定时器抖动，并通过两圈离线渲染截取第二圈消除起音爆音，让网页即弹即改并导出无缝循环 WAV 与标准 MIDI。',
      'Chiproom decouples phrase patterns from timeline slots, uses Web Audio look-ahead scheduling to prevent JS timer jitter, and renders two offline passes to slice a click-free looping WAV alongside standard MIDI.'
    ),
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('芯音室', 'Chiproom'), category: 'MultimediaApplication', os: 'Web' },
  },
  danlu: {
    seoTitle: w(
      '人机协同做炼丹游戏《丹炉》：白心控火手感、Web Audio 声音反馈与极坐标丹纹 — 张翼飞',
      'Designing Danlu with AI: Split-Second Timing, Web Audio Feedback & Procedural Polar Seals — Yifei Zhang'
    ),
    description: w(
      '炼丹博弈游戏《丹炉》创作与声音复盘：如何用 0.19s 与 2s 四段音效、风险驱动的动态颤响让玩家双眼不离指针，并用极坐标玫瑰线将每炉冒险轨迹长成独一无二的丹纹。',
      'Game feel and sound design notes for Danlu: four calibrated Web Audio cues, risk-driven tremor and polar rose-curve seals encoding every push-your-luck decision.'
    ),
    keywords: {
      zh: ['独立游戏声音设计', 'Web Audio 游戏音效', 'AI 协同开发游戏', '极坐标程序化生成', '丹炉'],
      en: ['indie game sound design', 'Web Audio game feedback', 'AI co-created game', 'procedural polar curves', 'Danlu'],
    },
    tldr: w(
      '在押注「再淬一转」的炼丹游戏里，听觉必须替眼睛分担状态反馈。我围绕指针划过白心的一瞬校准了四段 Web Audio 音效与随炸炉风险加速的炉身颤响，并用极坐标玫瑰线把整炉的贪心与精准编码进开炉丹纹。',
      'In a split-second push-your-luck game, audio carries state while eyes stay on the needle. Danlu pairs four timed Web Audio cues with risk-scaled furnace tremor and encodes each run’s precision and greed into a procedural polar seal.'
    ),
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
    software: { name: w('丹炉', 'Danlu'), category: 'GameApplication', os: 'Web' },
  },
  paper: {
    seoTitle: w(
      'WebGL 四色 CMYK 半调网屏着色器与视觉克制权衡（paperprint-fx）— 张翼飞',
      'Four-Angle CMYK Halftone Shaders in WebGL & Avoiding Temporal Moiré (paperprint-fx) — Yifei Zhang'
    ),
    description: w(
      'paperprint-fx 图形渲染实验：从圆面积平方根推导到 15°/75°/0°/45° CMYK 错角网屏 GLSL 着色器，并解析为何首页动态 3D 飞鸟主动放弃细网屏、改用 Canvas 2D 只给太阳挖洞。',
      'WebGL graphics study: from dot-area square-root maths to four-angle CMYK halftone shaders, and why the moving 3D homepage bird kept continuous shading while Canvas 2D dots went only to the sun.'
    ),
    keywords: {
      zh: ['WebGL 半调网屏着色器', 'CMYK 印刷网点 GLSL', 'Canvas 2D destination-out', '莫尔纹抑制', 'paperprint-fx'],
      en: ['WebGL halftone shader', 'CMYK screen angles GLSL', 'Canvas 2D halftone', 'temporal aliasing moiré'],
    },
    tldr: w(
      '将连续灰阶转成印刷网点必须按圆面积开平方计算半径并错开 CMYK 四色网角。我们在 WebGL 验证了静态四色半调质感，但在首页动态 3D 机械鸟上主动做了减法——规避运动闪烁莫尔纹，改用轻量 Canvas 2D 仅为静态朱砂太阳铺设渐变网点。',
      'Printing shades of grey with dots requires square-root radius mapping and rotated CMYK screen angles. After building the full WebGL halftone shader, we deliberately kept continuous shading on the moving 3D bird to avoid temporal moiré and applied Canvas 2D dots only to the static sun.'
    ),
    datePublished: '2026-12-14',
    dateModified: '2026-12-30',
  },
  architecture: {
    seoTitle: w(
      '企业 AI 应用架构取舍：从 RBAC、PostgreSQL RLS 到 Agent Infra 公共底座 — 张翼飞',
      'Enterprise AI Architecture Tradeoffs: RBAC, PostgreSQL RLS & Agent Infra — Yifei Zhang'
    ),
    description: w(
      '企业 AI 架构深度复盘：拆解多角色组合越权、AI 动态 SQL 下的权限前移、为什么选择 RBAC + PostgreSQL RLS（security_invoker + SET LOCAL）及其四个代价，以及 Agent Infra 的复用边界、跨系统委托授权、四 Schema 部署取舍与架构演进红线。',
      'Deep architectural essay on enterprise AI systems: fixing Cartesian RBAC leaks, enforcing runtime agent SQL with PostgreSQL RLS (security_invoker + SET LOCAL), drawing SDK vs Agent Infra service boundaries, delegated auth, 4-schema modular deployment, and objective re-evaluation triggers.'
    ),
    keywords: {
      zh: [
        '企业 AI 架构设计',
        'RBAC PostgreSQL RLS',
        'AI Agent 权限控制',
        '组合越权',
        'security_invoker SET LOCAL',
        'Agent Infra 公共服务',
        '模块化单体与微服务取舍',
        '跨系统委托授权',
      ],
      en: [
        'enterprise AI architecture',
        'RBAC PostgreSQL RLS',
        'AI agent authorization',
        'Cartesian privilege escalation',
        'PostgreSQL security_invoker SET LOCAL',
        'Agent Infra shared services',
        'modular monolith vs microservices',
        'delegated authorization',
      ],
    },
    tldr: w(
      '当智能体在运行期动态生成 SQL、多个内部系统共用文档解析与知识检索时，架构核心在于边界分工：用「范围×数据域」元组封堵多角色组合越权，将行级过滤沉进 PostgreSQL RLS + security_invoker + 事务级 SET LOCAL；按运行时运维负担而非代码重复次数决定何时抽成 Agent Infra，让公共底座只描述客观结果（如 partial 缺页与 403/503 分离）而不吸收业务语义，先拆重负载 Worker 与四隔离 Schema，并为未来演进预设明确触发红线。',
      'When AI agents compose SQL at runtime and multiple internal apps share parsing and retrieval, sound architecture hinges on boundary discipline: stop Cartesian RBAC leaks with (scope, domain) tuples, enforce row visibility in PostgreSQL RLS with security_invoker and transaction-local SET LOCAL, extract Agent Infra only when operational burden—not line count—justifies it, keep shared APIs factual (partial status, distinct 403 vs 503), isolate heavy workers and four PG schemas first, and define objective triggers for future splits.'
    ),
    faq: [
      {
        q: w(
          '为什么给 AI Agent 开放动态 SQL 后，不能只在应用层对查询结果做后置过滤？',
          'Why can’t application-level post-filtering secure dynamic SQL generated by an AI agent?'
        ),
        a: w(
          '一旦排序、LIMIT Top-K、平均值或分位数在授权过滤之前计算，未授权记录会占掉名额并把本该入围的可见记录提前淘汰，导致排名、均值与占比全部失真；必须通过 PostgreSQL RLS 等机制让授权范围在计算前生效。',
          'When sorting, LIMIT Top-K, averages or percentiles run before authorisation filtering, restricted rows displace valid records and corrupt both rankings and aggregates. Scope must be enforced inside the query plan via mechanisms such as PostgreSQL RLS.'
        ),
      },
      {
        q: w(
          '判断一段代码应该复制、抽成 SDK 还是独立成 Agent Infra 服务，最硬的判据是什么？',
          'How do you decide between duplicating code, extracting an SDK, or building a standalone Agent Infra service?'
        ),
        a: w(
          '不要只看代码是否重复了三次，而要看「抽成 SDK 后各接入方是否仍需重复维护重型运行时运维」——例如 OCR 识别引擎升级、异步任务队列、原件存储与重试治理。纯计算且语义稳定放 SDK，带重状态与运维负担才抽独立服务。',
          'Ignore the Rule of Three and ask what runtime operational work callers still duplicate after extracting an SDK—such as OCR engine upgrades, async queues, raw storage and retry recovery. Keep stateless logic in libraries; extract a service only when operational weight demands centralising.'
        ),
      },
      {
        q: w(
          'Agent Infra 有四个核心模块，什么时候才应该从模块化单体拆成独立微服务？',
          'When should a four-module Agent Infra modular monolith be split into separate microservices?'
        ),
        a: w(
          '不要因为 CPU 或外部抓取阻塞就急着拆微服务——那靠拆独立后台 Worker 与资源限流即可解决。真正触发拆服务的红线是「某个模块的发布故障反复迫使无关模块陪跑回滚」，且前提是数据库早已按四套无跨库外键的 schema 隔离好了退路。',
          'Do not split microservices solely for compute or crawl contention—dedicated background workers and quotas solve that. Split along release boundaries only when one module’s failed deployments repeatedly force unrelated modules to roll back, enabled by isolated schemas with no cross-schema joins or foreign keys.'
        ),
      },
    ],
    datePublished: '2026-12-30',
    dateModified: '2026-12-30',
    ogImage: 'media/ihr-film.webp',
  },
};

export function routePath(place: Place, lang: Language): string {
  const prefix = lang === 'en' ? '/en' : '';
  if (place.work) return `${prefix}/work/${encodeURIComponent(place.work)}/`;
  if (place.note) return `${prefix}/note/${encodeURIComponent(place.note)}/`;
  return prefix ? `${prefix}/` : '/';
}

export function canonicalUrl(place: Place, lang: Language): string {
  return SITE_ORIGIN + routePath(place, lang);
}
