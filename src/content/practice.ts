import { words as w, type Words, type FilmId } from '../core/nav';
import type { Subject } from './issue';

export type ProofItem = {
  id: string;
  tag: Words;
  label: Words;
} & ({ url: string } | { film: FilmId } | { report: string });

export const proofStrip: ProofItem[] = [
  {
    id: 'proof-solpane',
    tag: w('已上架 App Store', 'Live on App Store'),
    label: w('晴窗 Solpane', 'Solpane iOS'),
    url: 'https://apps.apple.com/us/app/id6848992464',
  },
  {
    id: 'proof-ihr',
    tag: w('02:26 产品实录', '02:26 walkthrough'),
    label: w('灵枢 iHR', 'Lingshu iHR'),
    film: 'ihr',
  },
  {
    id: 'proof-tongxing',
    tag: w('免登试学 · 31 节', 'Open · 31 lessons'),
    label: w('同行 · 小满', 'Tongxing · Xiaoman'),
    url: 'https://xiaoman.degotchi.com/',
  },
  {
    id: 'proof-report',
    tag: w('12 项能力 · 3 个重点', '12 skills · 3 questions'),
    label: w('评聘 · 岗位匹配报告', 'Role match report'),
    report: 'judge',
  },
];

export const profileSnapshot = {
  bio: w(
    '我在人力资源一线做产品。谁做过类似项目，最近又有空？面试时，哪段经历值得追问？改了分，原先的签字还算数吗？我从这些问题出发，和使用者梳理规则，再设计界面、编写代码。',
    'I build products from questions I encounter in HR. Who has time and relevant experience? What should a panel ask? Is a signature valid after a score changes? I work through the rules with users, design the interface and build the software.'
  ),
  stack: [
    'Python · AST',
    'TypeScript · React',
    'PostgreSQL · RLS · SQL AST',
    'AI Agent Runtime',
    'Swift · iOS',
    'Web Audio · WebGL',
  ],
  boundary: w(
    '如果你的团队正在找一起做产品、搭技术架构的同事，我也很愿意聊聊。',
    'If you’re looking for someone to join your team and shape both the product and its architecture, I’d love to hear from you.'
  ),
};

export type Engagement = {
  id: string;
  index: string;
  cadence: Words;
  title: Words;
  fit: Words;
  deliverable: Words;
  cases: { id: Subject | 'solpane' | 'kaiwu'; label?: Words }[];
};

export const engagements: Engagement[] = [
  {
    id: 'systems',
    index: '01',
    cadence: w('2–6 周专项 / 顾问', '2–6 week sprint'),
    title: w('复杂业务系统与 AI 落地', 'Enterprise systems & AI'),
    fit: w(
      '已有系统但月底仍靠 Excel 手工合表；或企业 AI 停在 Demo，上线就遇口径漂移、断线重跑与权限失控。',
      'Teams still reconciling spreadsheets by hand, or enterprise AI tools stuck after the demo on data accuracy, retries and permissions.'
    ),
    deliverable: w(
      '业务规则梳理 + 可核验核心模块落地（PostgreSQL / Python / Agent 底座）+ 回归验收用例。',
      'Auditable rule design, production core modules (PostgreSQL / Python / Agent runtime) and regression test suites.'
    ),
    cases: [{ id: 'ihr' }, { id: 'agent' }, { id: 'perf' }],
  },
  {
    id: 'prototype',
    index: '02',
    cadence: w('1–3 周快速验证', '1–3 week MVP'),
    title: w('0→1 原型与独立产品冲刺', '0→1 prototype & MVP'),
    fit: w(
      '有一个清晰产品想法，希望在投入整支研发团队前，用可上手的真实版本验证核心假设。',
      'Founders or teams wanting a working Web or iOS build to test core assumptions before committing a full engineering squad.'
    ),
    deliverable: w(
      '核心交互定义 + 可运行高保真原型或 Web / iOS 首版交付 + 关键取舍清单。',
      'Core interaction architecture, a runnable Web or iOS first build and an explicit scope cut list.'
    ),
    cases: [
      { id: 'solpane', label: w('晴窗 Solpane', 'Solpane') },
      { id: 'kaiwu', label: w('开物', 'Kaiwu') },
      { id: 'chiproom' },
    ],
  },
  {
    id: 'workshop',
    index: '03',
    cadence: w('定制工作坊 + 跟进', 'Workshop + follow-up'),
    title: w('非技术团队 AI 实战内训', 'Team AI enablement'),
    fit: w(
      '买了 AI 工具也听过提示词课，但业务同事回到工位依然不知道怎么把手头工作交给 AI。',
      'Teams that bought AI licences and took prompt classes, yet still struggle to hand real daily briefs over to AI.'
    ),
    deliverable: w(
      '基于你们真实业务任务的互动案例 + 1–2 个能直接带回工位的轻量工作流工具。',
      'Interactive exercises built around your own briefs plus one or two lightweight workflows colleagues actually use on Monday.'
    ),
    cases: [{ id: 'tongxing', label: w('同行 · 小满', 'Tongxing · Xiaoman') }],
  },
];

export type Overview = {
  summary?: Words;
  problem: Words;
  approach: Words;
  invitation: Words;
  stack?: string[];
  deliverable?: Words;
  related?: Subject[];
};

export const overviews: Partial<Record<Subject, Overview>> = {
  ihr: {
    summary: w(
      '把企业 HR 智能分析的「查看明细」从 AI 追问重构为 SQL AST 复用，并划清人数一致、集合一致与历史快照三层口径边界。',
      'Rebuilt chart drill-down in an enterprise HR analytics system from AI follow-ups into SQL AST reuse, separating count, set and snapshot consistency.'
    ),
    problem: w(
      '管理者看到图表写着「3 人」，紧接着一定会问是哪三个人、按什么口径筛出来的——靠 AI 重新追问很难保证和原图一致。',
      'When a manager sees “3 people” on a chart, the next questions are always who was counted and under which rules — asking the model a second time rarely guarantees a match.'
    ),
    approach: w(
      '我把灵枢 iHR 的「查看明细」改成解析并复用原图 SQL，再通过边界测试排查展示列歧义与「一致」提示背后隐藏的数据口径边界。',
      'I rebuilt the drill-down in Lingshu iHR to parse and reuse the chart’s SQL, then tested where extra display columns and status labels still mislead readers.'
    ),
    invitation: w('你们也在为同一个数字核对几份名单吗？', 'Reconciling different lists behind the same number?'),
    stack: ['PostgreSQL', 'pglast', 'RLS', 'Python', 'React'],
    deliverable: w('生产系统模块 · 脱敏样例复现', 'Production module · sanitised replay'),
    related: ['workload', 'priority', 'retrieval'],
  },
  agent: {
    summary: w(
      '基于单库 PostgreSQL 幂等键、租约代次与落库检查点，解决多分钟智能体长任务的断线续传与并发防重写入。',
      'Separated multi-minute AI agent runs from browser sessions using PostgreSQL idempotency keys, lease generations and committed checkpoints.'
    ),
    problem: w(
      'AI 读材料、写报告常耗时数分钟。网页断开或执行进程中途退出后，重连既可能丢进度，也可能把同一份工作再做一遍。',
      'Generating a deep report easily outlasts a browser tab. After a drop or worker crash, retrying risks losing progress or running the same job twice.'
    ),
    approach: w(
      '我把运行协调交给了 PostgreSQL：用前端幂等键接住握手断线，用租约代次管住并发写入，并在检查点落库后再通过 SSE 推送正文。',
      'I moved run coordination into PostgreSQL: client idempotency keys cover handshake drops, lease generations guard writes and SSE streams only follow committed checkpoints.'
    ),
    invitation: w('你们的 AI 长任务也会卡在断线重试这一步吗？', 'Trying to resume long AI jobs without running them twice?'),
    stack: ['PostgreSQL', 'Python', 'Agno', 'SSE', 'Lease Fencing'],
    deliverable: w('生产运行底座 · 边界用例验证', 'Production runtime · boundary checks'),
    related: ['interview-agent', 'audit'],
  },
  perf: {
    summary: w(
      '区分待输入、显式零分与剔除状态，并用 Python AST 预检封堵公式隐患，把易被博弈的指标明确留给人工确认与反驳。',
      'Separated pending, explicit-zero and excluded states with shared Python AST validation, while keeping gameable judgements in human review.'
    ),
    problem: w(
      '绩效考核最怕两件事：把「暂时缺分」和「明确得零分」混成一格，或把容易被钻空子的目标硬写成单一计分公式。',
      'Performance reviews break down in two ways: treating a missing rating the same as a zero, or forcing gameable goals into a single rigid formula.'
    ),
    approach: w(
      '在衡绩 PerfGrid 里，我用显式状态位和 Python AST 校验把可确定规则写死，同时把需要结合材料判断的部分留给人审与反驳。',
      'In PerfGrid, I separated completion state from scores, validated expressions through Python’s AST and kept AI suggestions distinct from human-confirmed ratings.'
    ),
    invitation: w('你们也有一条很难写进公式的考核规则吗？', 'Is there a review rule your spreadsheet can’t quite express?'),
    stack: ['Python AST', 'TypeScript', 'React', 'Scoring Engine'],
    deliverable: w('生产计分引擎 · 脱敏算例复现', 'Production scoring engine · sanitised cases'),
    related: ['score'],
  },
  tongxing: {
    summary: w(
      '将企业内部 AI 培训改造成 6 章 31 节在线互动课：同事带教 AI 新人「小满」，在真实派活与反问中把工作落成工具。',
      'Turned an internal AI workshop into a 6-chapter, 31-lesson interactive course where non-coders mentor Xiaoman on real work briefs.'
    ),
    problem: w(
      '同事听完提示词技巧课，回到工位面对真实任务，依然不知道怎么把手上的工作拆给 AI。',
      'Colleagues finished prompt workshops knowing the jargon, yet still struggled to hand a real assignment over to AI back at their desks.'
    ),
    approach: w(
      '我把内部分享改写成六章互动故事：读者带教 AI 新人「小满」，亲眼对照两份入职方案，体会自己补清哪一句验收条件改变了结果。',
      'I turned the workshop into a six-chapter interactive story where readers mentor Xiaoman and compare two onboarding plans to see how one sharper requirement transforms the output.'
    ),
    invitation: w('你也想拿团队手头的一件事来做 AI 内训吗？', 'Want to build an AI workshop around your team’s own work?'),
    stack: ['Course Design', 'TypeScript', 'Interactive Narrative', 'LLM'],
    deliverable: w('公开在线互动课 · 免登可试学', 'Public interactive course · open access'),
  },
  workload: {
    summary: w(
      '对照灵枢 iHR 工时统计与状态判色两段 SQL，定位上游三位小数舍入临界跳变与考勤/工时跨月窗口错位。',
      'Audited Lingshu iHR’s workload ratio and status SQL views, pinpointing a three-decimal rounding edge and a mismatched three-month window.'
    ),
    problem: w(
      '同一名员工在项目表里饱和度只有 0.2，工作量雷达却亮着「填报饱和」绿灯——两个数字到底该信谁？',
      'The same employee shows 0.2 project allocation alongside a green “Sufficient hours logged” badge — which signal should a staffing manager trust?'
    ),
    approach: w(
      '我把灵枢 iHR 里算比例与判颜色的 SQL 视图拆开对照，定位了上游舍入边界与考勤、工时跨月统计窗口错位两个口径问题。',
      'I ran the reporting and classification SQL views in Lingshu iHR side by side, tracing both an upstream rounding edge and a mismatched three-month window.'
    ),
    invitation: w('你们团队也在为工时表和项目排期对不上头疼吗？', 'Trying to reconcile timesheets with project allocations?'),
    stack: ['PostgreSQL', 'SQL Views', 'Data Governance'],
    deliverable: w('生产 SQL 口径审计 · 临时库复现', 'Production SQL audit · disposable DB replay'),
    related: ['ihr'],
  },
  priority: {
    summary: w(
      '用两人两岗反例与 19,683 张穷举小表拆解灵枢 iHR 贪心组队盲点，并界定全局匹配落地前必须拆清的硬门槛。',
      'Exposed greedy staffing bias in Lingshu iHR with a 2×2 counterexample and 19,683 test matrices, defining hard-requirement gates before rollout.'
    ),
    problem: w(
      '同样两个人、两个岗位，仅把需求单里的两行调换顺序，组队推荐就从「建议外部招聘」变成了「人手足够」。',
      'With the exact same two candidates and two roles, swapping two rows in the request flipped the staffing verdict from external hiring to fully staffed.'
    ),
    approach: w(
      '我复现了灵枢 iHR 贪心选人的过滤顺序，并用最小反例与二分图匹配原型检验全局分配能修什么、又会带来什么新的业务门槛问题。',
      'I reproduced the greedy selection loop in Lingshu iHR, then built a matching prototype to see what global assignment fixes — and what new threshold rules it demands.'
    ),
    invitation: w('你们也在做排班、派单或资源匹配规则吗？', 'Working through staffing, scheduling or matching rules?'),
    stack: ['Python', 'Bipartite Matching', 'Bellman–Ford'],
    deliverable: w('生产函数复盘 · 含可下载验证脚本', 'Algorithm audit · downloadable Python scripts'),
    related: ['ihr'],
  },
  retrieval: {
    summary: w(
      '重放灵枢 iHR 混合检索的原文校验函数，定位子串匹配对单字否定改写的盲点，给出文档级摘要兜底方案。',
      'Replayed Lingshu iHR’s source-verification check, isolating a substring blind spot on negated policies and designing a document-digest guard.'
    ),
    problem: w(
      '制度从「需提交」改成「无需提交」，检索索引还没同步，旧条款依然通过了企业知识库的原文校验。',
      'A policy changed from “required” to “no longer required”, yet an outdated passage still passed the knowledge base’s source check before re-indexing.'
    ),
    approach: w(
      '我用固定检索响应重放灵枢 iHR 的原文校验逻辑，定位子串匹配的盲点，并提出用文档正文摘要在索引同步前兜底。',
      'I replayed Lingshu iHR’s verification step against fixed search replies, isolated the substring blind spot and proposed document-level digest checks while the index catches up.'
    ),
    invitation: w('你们也遇到过知识库引用旧规定的情况吗？', 'Does your search tool still quote outdated policies?'),
    stack: ['PostgreSQL', 'Hybrid RAG', 'RRF', 'Python'],
    deliverable: w('检索链路审计 · 脱敏回归重放', 'Retrieval audit · deterministic replay'),
    related: ['ihr'],
  },
  audit: {
    summary: w(
      '保持 30 题模型回答一字未改，仅切换断言提取与标点切分，通过率从 30 掉到 21 再到 17，定位自动判分器的三处失效机制。',
      'Holding 30 LLM answers constant, changing claim extraction and comma splits cut passes from 30 to 21 to 17 — isolating three grader failure modes.'
    ),
    problem: w(
      '同一批大模型回答一字未改，只换断言来源和切句标点，通过率就从 30/30 掉到 21/30，再掉到 17/30。',
      'Without changing a single model answer, switching how claims were extracted dropped the pass count from 30 to 21 and then to 17.'
    ),
    approach: w(
      '我逐题拆解了自列断言与正文切句的判分分歧，把问题追到字对 Jaccard 长度惩罚、否定词漏配与逗号断句对因果证据的破坏。',
      'I traced every disagreement between declared claims and sentence splits down to Jaccard length penalties, missed negation markers and comma splits that broke causal evidence.'
    ),
    invitation: w('你们也在搭建大模型评测或自动判分规则吗？', 'Building automated evaluation or grading rules for LLM outputs?'),
    stack: ['LLM Eval', 'Python', 'Coverage-CEG', 'Jaccard'],
    deliverable: w('探索性评测复盘 · 含逐题 CSV 与脚本', 'Evaluation audit · paired CSV & script'),
    related: ['agent'],
  },
  architecture: {
    summary: w(
      '拆解企业 AI 落地的两类核心架构决策：用 RBAC + PostgreSQL RLS 守住运行期动态查询底线，用「懂结果、不懂业务」的 Agent Infra 与模块化单体边界控制复用代价，并给出四条架构翻转红线。',
      'Dissects two core enterprise AI tradeoffs: enforcing runtime SQL scope with RBAC + PostgreSQL RLS, and drawing service, delegation and modular-hub boundaries for Agent Infra with explicit flip triggers.'
    ),
    problem: w(
      '给智能体开放动态查询后，权限从编译期推迟到运行期；多系统共用解析与检索后，过早抽象与集中化故障又会把团队拖进连带发版。',
      'Runtime SQL generation breaks build-time permission assumptions, while premature shared services couple unrelated release cycles and widen blast radius.'
    ),
    approach: w(
      '用元组授权封堵组合越权，将行级边界沉进 PostgreSQL RLS + security_invoker + SET LOCAL；按运行时运维负担划分 SDK 与 Agent Infra 边界，先拆重负载 Worker 与四 Schema，再定义明确的演进触发条件。',
      'Closed Cartesian leaks with tuple grants and transaction-scoped PostgreSQL RLS; drew the SDK vs service line by operational burden, separated heavy workers and four PG schemas first, and documented flip conditions.'
    ),
    invitation: w('你们也在权衡企业 AI 的权限边界与公共底座拆分吗？', 'Weighing permission boundaries or shared AI infra for your team?'),
    stack: ['RBAC · Tuple Scope', 'PostgreSQL RLS', 'security_invoker', 'Agent Infra', 'Modular Hub'],
    deliverable: w('架构决策长文 · 含交互推演与演进触发清单', 'Architecture monograph · interactive diagrams & flip triggers'),
    related: ['ihr', 'agent', 'retrieval'],
  },
  'interview-agent': {
    summary: w(
      '交叉核对 17,572 条评聘步骤日志与 1,433 次读取返回状态，揭示外层「已完成」如何掩盖失败以及 30 秒超时为何会误杀全部有效读取。',
      'Cross-checked 17,572 workflow steps and 1,433 lookups to show how “completed” masked failures and why a blanket 30s timeout would drop every valid result.'
    ),
    problem: w(
      '评聘报告里少了一段项目经历。外层流程标着「已完成」，评委怎么知道是没有记录，还是系统根本没读到？',
      'A project is missing from a review report while the workflow step reads “completed.” Did the search find nothing, or did the lookup fail?'
    ),
    approach: w(
      '我把流程日志和每次读取的返回状态逐条对照，找出藏在「已完成」里的静默失败，并核对统一设 30 秒超时会误杀哪些有效结果。',
      'I cross-checked step logs against individual adapter outcomes, exposed failures hidden inside completed steps and tested what a blanket 30-second timeout would discard.'
    ),
    invitation: w('你们也在追查自动化报告里缺失的记录吗？', 'Tracking down missing records in an automated report?'),
    stack: ['AgentOps', 'Python', 'Trace Analysis', 'P95'],
    deliverable: w('生产日志回放 · 脱敏汇总分析', 'Production trace audit · aggregate replay'),
    related: ['agent'],
  },
  score: {
    summary: w(
      '把现场看板切换到十进制精确计算消除 80.385 舍入分歧，并用按行组装的 SHA-256 摘要保障评委改评语后必须联签重认。',
      'Resolved an 80.385 floating-point split via decimal arithmetic and bound multi-judge approvals to row-level SHA-256 digests before export.'
    ),
    problem: w(
      '同一组评委打分，现场看板和签字单的总分可能差 0.01；签字后只改一句评语，又该由谁重新确认？',
      'The live dashboard and the sign-off sheet could disagree by 0.01, and editing a single comment raised another question: whose approval is invalidated?'
    ),
    approach: w(
      '我把看板改成十进制精确计算、只在最后舍入一次，并用按行组装的 SHA-256 摘要验证更正后必须由受影响评委重签才能再次导出。',
      'I switched the dashboard to decimal arithmetic with a single final rounding step, and verified that comment edits invalidate affected SHA-256 sign-off digests before export.'
    ),
    invitation: w('你们的看板和签字单也要靠人手核对吗？', 'Still checking a live dashboard against signed figures by hand?'),
    stack: ['TypeScript', 'Decimal Arithmetic', 'SHA-256', 'E-Sign'],
    deliverable: w('生产发布修复 · 含可下载验证脚本', 'Shipped fix · downloadable rounding script'),
    related: ['perf'],
  },
  chiproom: {
    summary: w(
      '将乐句与时间线引用解耦，用 Web Audio 音频时钟预调度加两圈离线渲染，在浏览器里直接编曲并导出无缝 WAV / MIDI。',
      'Decoupled phrases from timeline slots and paired Web Audio look-ahead scheduling with multi-pass offline rendering for seamless WAV and MIDI export.'
    ),
    problem: w(
      '写一段 8 秒游戏循环配乐不想打开重型 DAW，却又需要稳定节拍、第二遍局部变奏与无缝循环 WAV / MIDI 导出。',
      'Writing an eight-second game loop shouldn’t require a heavy DAW, yet still demands tight timing, phrase variations and seamless WAV/MIDI export.'
    ),
    approach: w(
      '共用同一套 Web Audio 合成内核完成实时弹奏与双圈离线渲染，本页即可直接试弹、改音并带走工程。',
      'Shared one Web Audio synthesis core across live playback and multi-pass offline rendering — playable and exportable right on this page.'
    ),
    invitation: w('想聊交互式音频工具或浏览器创意工程吗？', 'Interested in interactive audio tools or creative web engineering?'),
    stack: ['Web Audio API', 'TypeScript', 'MIDI', 'WAV Export'],
    deliverable: w('可交互网页原件 · 支持导出 WAV / MIDI', 'Live browser instrument · WAV & MIDI export'),
  },
  danlu: {
    summary: w(
      '围绕「再淬一转」的风险博弈，打磨四段差异化音效、动态颤响与极坐标丹纹，完成人机协同玩法与视听验证。',
      'Designed push-your-luck timing rules, four distinct audio cues, risk-driven furnace tremor and procedural polar seals in an alchemy game.'
    ),
    problem: w(
      '炼丹「再淬一转」的紧张只有一瞬间，如何让玩家在不离开指针的前提下，单靠听觉与节奏感读懂风险与成败？',
      'Push-your-luck timing lasts a split second — how can audio cues and rhythm communicate risk and precision without pulling eyes off the needle?'
    ),
    approach: w(
      '由我把控规则、多轮试玩与四段 Web Audio 声音反馈，协同 AI 完成玩法实现与美术迭代，最终把冒险轨迹编码进开炉丹纹。',
      'I directed playtesting, risk curves and Web Audio feedback alongside AI-assisted implementation and art, encoding each run’s choices into its final seal.'
    ),
    invitation: w('想聊人机协同产品原型或交互声音设计吗？', 'Want to talk AI-assisted prototyping or interaction sound design?'),
    stack: ['Web Audio', 'Canvas', 'Game Feel', 'AI Co-Creation'],
    deliverable: w('可试玩原件 · 附游戏实录与音效样本', 'Playable web game · captures & audio samples'),
  },
  paper: {
    summary: w(
      '从圆面积平方根推导到四色 CMYK 错角网屏着色器，解析为什么最后在首页只把网点留给了静态太阳。',
      'From dot-area square-root maths to four-angle CMYK halftone shaders — and why only the homepage sun kept the screen.'
    ),
    problem: w(
      '把连续灰阶交给离散墨点时，半径、网角、纸色与动态重采样都会改变质感，怎样控制才不会变成嘈杂莫尔纹？',
      'Turning continuous tones into discrete ink dots depends on area maths, screen angles, paper colour and resampling without noisy moiré.'
    ),
    approach: w(
      '先在 WebGL 中实现四色错角半调网屏验证静态质感，再针对首页动态飞鸟做减法，用 Canvas 2D 单独渲染太阳渐变网点。',
      'Implemented four-angle CMYK halftones in WebGL for static proofs, then kept continuous metal tones on the moving bird and moved halftone dots to the sun.'
    ),
    invitation: w('想聊 WebGL 图形实验或品牌视觉工程吗？', 'Interested in WebGL graphics or design engineering?'),
    stack: ['WebGL', 'GLSL', 'Canvas 2D', 'CMYK Halftone'],
    deliverable: w('图形渲染实验 · 含交互样张对比', 'Graphics study · interactive proof comparison'),
  },
};
