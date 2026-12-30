import { words as w, type Words } from '../core/nav';
import type { Subject } from '../content/issue';
export const references: Record<Subject, { sources: string[]; remark: Words }> = {
  ihr: {
    sources: [
      'EChart.tsx · 31ba637 / 982286d',
      'agent/chart_drill.py · find_chart_sql / build_drill_query',
      'api/agent.py · chart-drill',
      'PostgreSQL 17.5 · PGlite',
    ],
    remark: w(
      '对照 11 月 26 日两次提交的请求。配套脚本可重算 23 条项目记录、按人汇总和两次名单变化。',
      'The two 26 November commits show how the request changed. The SQL script reproduces the 23 records, the per-person rollup and both roster changes.'
    ),
  },
  workload: {
    sources: [
      'views.sql · v_workload_radar',
      'views.sql · v_worklog_3m',
      'ae312b4^ / d7fa154 · PostgreSQL 17.5',
    ],
    remark: w(
      '对照新旧视图的状态分支。在 PostgreSQL 中复算 335.75 与 335.80 小时，检查舍入对 0.7 判定的影响。',
      'I compared the two versions of the status rule and checked the 335.75 and 335.80 hour cases in PostgreSQL to see how rounding affected the 0.7 threshold.'
    ),
  },
  priority: {
    sources: [
      'team.py · rank_candidates / suggest_team',
      'TeamBuilder.tsx',
      'assignment.py',
      'matching.py · 3⁹',
    ],
    remark: w(
      '两人算例使用灵枢的排序与选人函数。配套的两个脚本分别复算岗位顺序和全局匹配原型，后者逐一核对 19,683 张三人三岗表。',
      'The two-person case uses Lingshu’s ranking and selection functions. The scripts reproduce the ordering example and test a separate matching prototype on all 19,683 three-by-three matrices.'
    ),
  },
  retrieval: {
    sources: [
      'knowledge.py · chunk_md / search',
      'knowledge_service/search.py',
      'test_kb_and_web.py · general search',
    ],
    remark: w(
      '灵枢 iHR 通用知识库与 Agent Infra 的调用路径。我从 knowledge.py 单独加载 _infra_hits，配合内存表和固定检索响应复放五条回归候选与「需提交 / 无需提交」对照样例。',
      'The search path spans Lingshu iHR and Agent Infra. I loaded _infra_hits from knowledge.py against an in-memory table and fixed service replies to replay both the five-hit regression fixture and the one-character negation example.'
    ),
  },
  perf: {
    sources: [
      'scoring_engine.py · _raw_item_score / _weighted',
      'formula_engine.py · evaluate_formula',
    ],
    remark: w(
      '用衡绩的单项计分、加权汇总和公式校验函数复算。两份订单用来比较报价对成本占比的影响。',
      'I checked the examples against PerfGrid’s item scoring, weighting and formula validation functions. The two orders isolate the effect of pricing on the cost ratio.'
    ),
  },
  agent: {
    sources: ['PHASE20A · Durable Run Coordinator', 'durable_repository.py', 'tests/phase20a'],
    remark: w(
      '按 2026 年 7 月运行机制整理。图中时间为演算，独立核对了原函数的六种租约输入和四种调用计数，未作吞吐量测试。',
      'Based on the July 2026 runtime. The timeline is illustrative. Six lease inputs and four usage combinations were checked in isolation. No throughput claim is made.'
    ),
  },
  tongxing: {
    sources: ['同行 · 3.3', 'QuestionBack / preset.json', '2026.11.11 · deepseek-flash'],
    remark: w(
      '我负责课程策划与编辑，Claude 与 GPT 参与方案、写作和实现。文中对照的是第三章保存的两次完整输出。',
      'I directed and edited the course with Claude and GPT contributing to planning, writing and implementation. The comparison uses both full outputs saved in chapter three.'
    ),
  },
  audit: {
    sources: [
      'Coverage-CEG Generic v3',
      'evaluation.py · evaluate_result',
      'independent_answer_audit.py',
      '6 × 5 · paired outcomes',
    ],
    remark: w(
      '六类模板 × 五道衍生题的离线诊断，非大样本模型排名结论。前两列对齐留存的两种评分记录，第三列是在同一规则判分器上补充的逗号切分敏感性检查。',
      'Offline diagnostic across six template families of five items each, not a benchmark ranking. The first two columns match saved evaluations; the third adds a comma-splitting sensitivity check on the same rule-based grader.'
    ),
  },
  architecture: {
    sources: [
      'NIST · Role-Based Access Control (RBAC)',
      'OWASP · LLM01 Prompt Injection & LLM06 Excessive Agency',
      'PostgreSQL 16 · Row Security Policies / security_invoker / SET LOCAL',
      'LingShu iHR & Agent Infra Hub (doc · kb · art · acq)',
    ],
    remark: w(
      '结合 1,600 人企业内灵枢 iHR 与 Agent Infra 的真实架构演进整理。文中组合越权矩阵与 Top-3 过滤算例采用脱敏示意数据，用于直观呈现边界失效机制。',
      'Distilled from the production architecture of Lingshu iHR and Agent Infra across a 1,600-person organisation. The scope-merge matrix and five-record ranking example use sanitised illustrations to isolate each failure mode.'
    ),
  },
  'interview-agent': {
    sources: [
      'AgentOps · pipeline_optimization_replay',
      'project_data.py · get_data',
      'runner.py · step status',
    ],
    remark: w(
      '取 17,572 条带有效时长的已完成步骤，按本地行号分为前 933 次与后 500 次两批，逐条核对 1,433 次项目读取的内部返回状态。图表仅展示汇总，预算截断为离线估算。',
      '17,572 completed steps with valid durations split in local row-ID order into batches of 933 and 500 project lookups, cross-checked against 1,433 adapter outcomes. Figures show aggregates only; budget clipping is an offline estimate.'
    ),
  },
  score: {
    sources: ['scoring.service.ts', 'signing.service.ts', '2026.09.11 · release verification'],
    remark: w(
      '计分函数用于复算舍入边界。签署摘要的核对步骤取自 2026 年 9 月 11 日发布验证记录。',
      'The scoring function reproduces the rounding case. The signing checks follow the release verification notes from 11 September 2026.'
    ),
  },
  chiproom: {
    sources: ['Chiproom · audio.ts', 'midi.ts', 'arrangement.ts'],
    remark: w(
      '此页使用芯音室的声音引擎和 MIDI 导出。乐器面板为本次作品集单独制作，完整版保留原有中文界面。',
      'This instrument uses Chiproom’s audio engine and MIDI exporter. The panel was built for this portfolio. The full editor is in Chinese.'
    ),
  },
  danlu: {
    sources: ['丹炉 · 选药 / 点火 / 白心 / 收丹', 'Web Audio · gameplay captures'],
    remark: w(
      '我负责创作方向、试玩与声音反馈，Claude 负责玩法实现、数值和代码，GPT 生成游戏美术。声音与影像摘自原作。',
      'I directed, tested and tuned sound. Claude implemented gameplay, balancing and code. GPT generated the artwork. Sound and footage come from the original game.'
    ),
  },
  paper: {
    sources: ['paperprint-fx · WebGL', 'CMYK · halftone', 'Astra Flight · Sun'],
    remark: w(
      '图版使用本站的原创三维渲染。个人站的太阳网点和库里的四色网屏各有实现。',
      'Plates use original renders from this site. The sun on the cover and the library’s CMYK screen use distinct implementations.'
    ),
  },
};
