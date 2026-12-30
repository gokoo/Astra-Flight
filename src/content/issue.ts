import { words as w, type Words, type Place, type Language } from '../core/nav';

export type Subject =
  | 'ihr'
  | 'workload'
  | 'perf'
  | 'agent'
  | 'tongxing'
  | 'priority'
  | 'retrieval'
  | 'audit'
  | 'architecture'
  | 'interview-agent'
  | 'score'
  | 'chiproom'
  | 'danlu'
  | 'paper';
export type Story = {
  id: Subject;
  section: 'works' | 'writing' | 'studio';
  name: Words;
  field: Words;
  title: Words;
  intro: Words;
  role: Words;
  cover?: string;
  key?: string;
  next: Subject;
  path: Place;
};
export const issue: Record<Subject, Story> = {
  ihr: {
    id: 'ihr',
    path: { work: 'ihr' },
    section: 'works',
    name: w('灵枢 iHR', 'Lingshu iHR'),
    title: w('把图表下钻从追问 AI 改成复用原 SQL', 'Rebuilding a drill-down button in Lingshu iHR'),
    field: w('图表下钻 · PostgreSQL', 'Chart drill-down · PostgreSQL'),
    intro: w(
      '企业 HR 智能分析系统：用 SQL AST 复用替代 AI 二次追问，确保图表数字、明细名单与数据权限同源可核验。',
      'Enterprise HR analytics: replaced AI follow-up prompts with SQL AST reuse so charts, drill-down lists and permissions stay verifiable.'
    ),
    role: w(
      '业务架构、产品设计与工程实现',
      'Business architecture, product design and engineering'
    ),
    cover: 'ihr',
    key: '灵枢 lingshu 盘点 人事 智擎 zhiqing 管理 团队 数据治理 RLS 数据库 人才 调配 HR 权限 PostgreSQL 图表 口径 明细 名单 数据分析 pglast 下钻 COUNT DISTINCT drill down filter',
    next: 'workload',
  },
  workload: {
    id: 'workload',
    path: { note: 'workload' },
    section: 'writing',
    name: w('灵枢 iHR', 'Lingshu iHR'),
    title: w('饱和度只有 0.2，\n为什么亮了绿灯？', 'A green light at 20% allocation: two rules behind one badge'),
    field: w('工时统计', 'Workload reporting'),
    intro: w(
      '项目只记了 12 人天，工时却填了 384 小时。我把算比例和判颜色的两段 SQL 放在一起，发现临界处差三分钟、或跨月窗口错开一个月，状态灯就会给出相反结论。',
      'Twelve project days alongside 384 logged hours, and a status badge that flips over a three-minute rounding edge or a mismatched three-month window.'
    ),
    role: w('工时接入、统计口径与工作量雷达', 'Work logs, reporting rules and the workload radar'),
    key: '灵枢 智擎 空闲 工时 组队 饱和度 雷达 项目 20% 80% 工作量 人事 SQL 闲置 workload working hours availability',
    next: 'perf',
  },
  agent: {
    id: 'agent',
    path: { work: 'agent' },
    section: 'works',
    name: w('AgentPlatform', 'AgentPlatform'),
    field: w('智能体运行底座 · PostgreSQL', 'Agent runtime · PostgreSQL'),
    title: w('长任务 AI 底座：\n关掉网页，报告还在写吗？', 'Durable AI runs: Who owns the work when the tab closes?'),
    intro: w(
      '长任务 AI 运行底座：基于 PostgreSQL 幂等键、租约代次与检查点，解决多分钟任务的断线续传与并发防重。',
      'Durable AI agent runtime: PostgreSQL idempotency keys, lease fencing and checkpoints keep multi-minute runs safe across drops and retries.'
    ),
    role: w('运行机制设计、交互与验证', 'Runtime, interaction design and verification'),
    cover: 'agent',
    key: '智能体 agent platform PostgreSQL 幂等 租约 持久化 checkpoint SSE 任务 断线 异步 Agno concurrency reconnect how do i reconnect 断网',
    next: 'interview-agent',
  },
  perf: {
    id: 'perf',
    path: { work: 'perf' },
    section: 'works',
    name: w('衡绩 PerfGrid', 'PerfGrid'),
    field: w('绩效评价与计分引擎', 'Performance & scoring engine'),
    title: w('把能算清的写进引擎，\n把会博弈的留给人', 'Hard rules in the engine, human judgement at the edge'),
    intro: w(
      '企业绩效与计分引擎：用显式状态位和 Python AST 预检堵死算分歧义，把易被博弈的判断留给人工确认。',
      'Performance scoring engine: explicit completion states and Python AST validation eliminate scoring ambiguity while keeping judgements human.'
    ),
    role: w('评价规则、计分逻辑与产品设计', 'Assessment rules, scoring logic and product design'),
    cover: 'perf',
    key: '衡绩 产品化 二次开发 考核 绩效评价 计分 公式 权重 小单元 Python AST 指标',
    next: 'score',
  },
  tongxing: {
    id: 'tongxing',
    path: { work: 'tongxing' },
    section: 'works',
    name: w('同行 · 小满', 'Tongxing · Xiaoman'),
    field: w('企业 AI 实战课', 'Enterprise AI course'),
    title: w('给非技术团队的 AI 课：\n带新同事「小满」上班', 'Teaching AI to non-coders: Meet Xiaoman, your new colleague'),
    intro: w(
      '6 章 31 节免登企业 AI 互动课：不先背提示词，通过带教 AI 新人「小满」把真实工作需求变成可验收工具。',
      'Open 6-chapter, 31-lesson enterprise AI course: non-coders mentor Xiaoman on real briefs and turn daily bottlenecks into tools.'
    ),
    role: w('课程策划、故事与交互设计', 'Course concept, narrative and interaction design'),
    cover: 'tongxing',
    key: '小满 同行 AI 入门 培训 交办 教学 自学 非技术 xiaoman 教程 writing course',
    next: 'chiproom',
  },
  priority: {
    id: 'priority',
    path: { note: 'priority' },
    section: 'writing',
    name: w('灵枢 iHR', 'Lingshu iHR'),
    title: w('调换一行需求顺序，\n组队算法就不缺人了', 'Swapping two rows in a request fixed a staffing shortage'),
    field: w('组队算法', 'Assignment algorithms'),
    intro: w(
      '需求单里先写后端，灵枢 iHR 建议去外部招人；把对账换到第一行，同样两个人就够了。一个极小反例背后，是贪心选人与全局匹配的产品取舍。',
      'Two people, two roles and two opposite verdicts depending on row order — a small counterexample to greedy assignment in Lingshu iHR.'
    ),
    role: w('组队规则与算法复盘', 'Staffing rules and algorithm review'),
    key: '组队 选择题 调配 灵枢 智擎 算法 贪心算法 匹配 二分图 python 人才 greedy staffing',
    next: 'retrieval',
  },
  retrieval: {
    id: 'retrieval',
    path: { note: 'retrieval' },
    section: 'writing',
    name: w('灵枢 iHR × Agent Infra', 'Lingshu iHR × Agent Infra'),
    field: w('知识检索', 'Retrieval'),
    title: w(
      '多加一个「无」字，\n旧条款为何还能通过校验？',
      'When “no longer required” still passes the check for “required”'
    ),
    intro: w(
      '「需提交」改成「无需提交」，旧句照样通过原文校验，反倒是改个标点被拦下来。我把这两句话喂给灵枢 iHR 的检索校验函数，查清了子串匹配的盲点。',
      'Replaying the passage verification step in Lingshu iHR, where a one-character edit reverses an instruction yet still passes the substring check.'
    ),
    role: w('检索策略与来源校验', 'Search design and source verification'),
    key: 'agent-infra 知识库 向量 embedding rerank RRF RAG 召回 检索 灵枢 智擎 引用 证据 PostgreSQL',
    next: 'audit',
  },
  audit: {
    id: 'audit',
    path: { note: 'audit' },
    section: 'writing',
    name: w('智能体评测', 'Agent evaluation'),
    field: w('实验复盘', 'Research note'),
    title: w('同一批回答，\n为什么跑出三张成绩单？', 'Same answers, three different scores'),
    intro: w(
      '模型一个字都没改：按自列断言判 30 题全过，换最终正文剩 21 题，再多切一个逗号剩 17 题。顺着失分题一路追下去，真正出问题的究竟是模型还是判分器？',
      'Without changing a single model answer, 30 passes dropped to 21 and then 17. I traced the disagreements down to a comma split and a missed negation.'
    ),
    role: w('评测设计、判分复查与数据分析', 'Evaluation design and error analysis'),
    key: 'agent-accuracy-paper 评测 论文 评分 研究 实验 模型 LLM 准确率 幻觉 evidence DeepSeek Coverage-CEG Jaccard RAG',
    next: 'architecture',
  },
  architecture: {
    id: 'architecture',
    path: { note: 'architecture' },
    section: 'writing',
    name: w('灵枢 iHR × Agent Infra', 'Lingshu iHR × Agent Infra'),
    field: w('架构取舍', 'Architecture'),
    title: w(
      '企业 AI 应用的架构取舍：\n从 RBAC 到 Agent Infra',
      'Architectural tradeoffs in enterprise AI: from RBAC to Agent Infra'
    ),
    intro: w(
      '当智能体开始在运行期动态生成 SQL，当多个业务系统开始共用文档解析与知识检索，权限边界与服务复用如何分工？记录从 RBAC、PostgreSQL RLS 到 Agent Infra 的架构决策与演进红线。',
      'When agents compose SQL at runtime and multiple apps share parsing and retrieval, which constraints belong in PostgreSQL RLS, which stay in business backends, and when should each choice be revisited?'
    ),
    role: w('权限架构、数据边界与 Agent Infra 底座设计', 'Authorisation architecture, RLS boundaries and Agent Infra'),
    key: '架构 取舍 RBAC RLS PostgreSQL security_invoker SET LOCAL 权限 组合越权 提示词注入 Agent Infra 复用 SDK 微服务 模块化单体 schema 委托授权 故障隔离',
    next: 'tongxing',
  },
  'interview-agent': {
    id: 'interview-agent',
    path: { work: 'interview-agent' },
    section: 'writing',
    name: w('评聘智能体', 'Review Assistant'),
    field: w('性能分析', 'Performance analysis'),
    title: w('933 次读取标着「已完成」，\n为什么 30 秒超时会切错？', '933 “completed” lookups: What a 30-second timeout would have missed'),
    intro: w(
      '第一批超过 30 秒的 23 次读取全部成功，下一批超过 30 秒的 62 次却全部失败。回到评聘智能体的日志，我拆解了外层状态与真实调用结果为何脱节。',
      'All 23 slow lookups in one batch succeeded; in the next batch, all 62 failed. Going back to the Review Assistant logs revealed why outer step status hid the truth.'
    ),
    role: w('流程设计、性能分析与实验复盘', 'Workflow design and trace analysis'),
    key: '评聘 智能体 HR 评审 论文 agentops 日志 回放 面试 AI 尾延迟 性能 p95',
    next: 'priority',
  },
  score: {
    id: 'score',
    path: { work: 'score' },
    section: 'writing',
    name: w('线上评分系统', 'Interview Scoring'),
    field: w('数据一致性', 'Data integrity'),
    title: w('评委签下的，\n到底是哪一个总分？', 'Which total score did the panel sign?'),
    intro: w(
      '一个总分要流经现场看板、电子签字单和导出表。顺着小数点后第三位的浮点误差与签后改评语校验，检查每一处计算与联签边界。',
      'Following the third decimal place — and a single edited comment — across a live interview dashboard, signed confirmations and an exported worksheet.'
    ),
    role: w('评审流程、产品实现与交付', 'Review workflow, product development and delivery'),
    key: '线上 面试评分 打分 签字 电子签名 舍入 Decimal 评委 评聘 线上评分系统',
    next: 'agent',
  },
  chiproom: {
    id: 'chiproom',
    path: { work: 'chiproom' },
    section: 'studio',
    name: w('芯音室', 'Chiproom'),
    field: w('浏览器乐器', 'Browser instrument'),
    title: w('在浏览器里写一段旋律，\n再把它完整带走', 'Write a loop in the browser and carry it into another project'),
    intro: w(
      '浏览器 8-bit 合成器与编曲台：乐句与时间线解耦，网页直接试弹编辑并无缝导出循环 WAV、MIDI 与工程文件。',
      'Browser 8-bit synthesiser and sequencer: decouples phrases from timeline slots with seamless WAV loop, MIDI and project export.'
    ),
    role: w('乐句、交互、合成与文件导出', 'Composition, interface, synthesis and export'),
    cover: 'chiproom',
    key: 'midi wav 声音 芯音 音乐 乐器 8 bit 弹奏 piano web audio 编曲',
    next: 'danlu',
  },
  danlu: {
    id: 'danlu',
    path: { work: 'danlu' },
    section: 'studio',
    name: w('丹炉', 'Danlu'),
    field: w('炼丹游戏', 'Alchemy game'),
    title: w('指针划过白心的那一刻：\n炼丹游戏的节奏与声音', 'The instant the needle hits white: timing and sound in an alchemy game'),
    intro: w(
      '炼丹题材风险博弈游戏：围绕指针白心瞬间打磨四段音效、动态炉身颤响与极坐标丹纹，支持浏览器直接试玩。',
      'Push-your-luck alchemy game study pairing split-second timing with four tuned audio cues, risk tremor and procedural seals.'
    ),
    role: w('创意方向、试玩与声音打磨', 'Creative direction, playtesting and sound'),
    cover: 'danlu',
    key: '丹炉 游戏 炼丹 影像 视觉 动画 音效 声音 AI 游戏 danlu alchemy',
    next: 'paper',
  },
  paper: {
    id: 'paper',
    path: { work: 'paper' },
    section: 'writing',
    name: w('paperprint-fx', 'paperprint-fx'),
    field: w('图形与印刷', 'Graphics'),
    title: w('把灰度交给一颗墨点：\n半调网屏与印刷渲染', 'Printing a shade of grey with a dot: halftone screens in WebGL'),
    intro: w(
      '从一张灰阶图到四色错角网点。看半径、角度和纸色怎样改变最终观感，以及为什么首页最后只把网屏留给了太阳。',
      'From a grey ramp to four angled ink screens. How radius, rotation and paper colour shape the image — and why only the homepage sun kept the dots.'
    ),
    role: w('图形算法与渲染设计', 'Graphics and rendering'),
    key: '印刷 网点 视觉 实验 halftone canvas WebGL 纸质 grain 设计',
    next: 'ihr',
  },
};
export const features = [issue.agent, issue.perf, issue.tongxing];
export const essays = [
  issue.architecture,
  issue['interview-agent'],
  issue.priority,
  issue.retrieval,
  issue.workload,
  issue.score,
  issue.paper,
];
export const sourceText = import.meta.glob<string>('../reading/texts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});
export function content(id: Subject, lang: Language) {
  return (sourceText['../reading/texts/' + id + '.' + lang + '.md'] || '').trim();
}
export function duration(story: Story, lang: Language) {
  const src = content(story.id, lang);
  const figures = (src.match(/^::/gm) || []).length;
  const units = lang === 'zh' ? src.length / 353 : src.split(/\s+/).length / 214;
  const time = Math.max(2, Math.round(units + figures * 0.27));
  return time + (lang === 'zh' ? ' 分钟' : ' min');
}
export const stories = Object.values(issue);
export const findStory = ({ work, note }: Place) => {
  const slug = work || note;
  if (!slug) return undefined;
  if (slug === 'trace') return issue.agent;
  if (slug === 'timing') return issue.danlu;
  if (slug === 'xiaoman') return issue.tongxing;
  if (slug === 'lingshu') return issue.ihr;
  if (slug === 'perfgrid') return issue.perf;
  return stories.find((s) => s.id === slug);
};
export function flat(value: string) {
  return value.replace(/\n/g, '');
}
