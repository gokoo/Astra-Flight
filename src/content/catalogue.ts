import { words as w, type Words } from '../core/nav';
export type Entry = {
  id: string;
  name: Words;
  brief: Words;
  kind: Words;
  launch?: string;
  gallery?: boolean;
};
const system = w('业务系统', 'Business software'),
  product = w('产品', 'Product'),
  game = w('游戏', 'Game');
// Featured games use their own standalone bundle for both entry points.
export const featuredGames = [
  {
    id: 'if-that-day',
    launch: 'if-that-day',
    name: w('如果那天', 'If That Day'),
    kind: w('像素叙事 · 人生模拟', 'Pixel art · Life simulation'),
    brief: w(
      '随机抽一个出生地，过完一生。也可以直接去卡诺的夜市，替阿米娜决定和谁吃最后一盘烤串。五年后，谁还会为她留座？',
      'Live a lifetime from a random birthplace, or join Amina in Kano. Who gets the last plate of skewers, and who remembers her five years later?'
    ),
    frames: [0, 5, 6],
    shortcut: '?sample=kano',
    sample: w('卡诺的最后一盘烤串', 'Kano story'),
  },
  {
    id: 'jielei',
    launch: 'jielei',
    name: w('借雷', 'Borrowed Thunder'),
    kind: w('单指动作 · 武侠', 'One-touch action · Wuxia'),
    brief: w(
      '从断桥出发，闯过十二关。点敌出剑，拖动走位。试剑时按住追斩，等脚下的金圈亮起再松手，把落雷引回敌阵。',
      'Fight through twelve stages from a broken bridge. Tap to strike and drag to dodge. In the trial, hold to attack and release at the gold ring to catch lightning.'
    ),
    frames: [1, 2, 4],
    shortcut: '?dojo',
    sample: w('万妖试剑', 'Sword trial'),
  },
];

export const catalogue: Entry[] = [
  { id: 'daily', name: w('团队工作日报', 'Daily report'), kind: system,
    brief: w('把各领域的原稿汇到一起，逐条核实风险，再从修订记录回看定稿过程。', 'Bring departmental updates together, resolve flagged items and trace the edits behind the final draft.'),
  },
  { id: 'monthly', name: w('月度评价', 'Monthly review'), kind: system,
    brief: w('员工填报重点工作，负责人按领域看进度，手机上也能逐项检查。', 'Staff log outcomes while leads follow progress by area on desktop or mobile.'),
  },
  { id: 'decision', name: w('单元决策推演', 'Unit planning'), kind: system,
    brief: w('人员调动后，收入、成本和考核目标各由谁承接？先按规则推一遍。', 'Preview how changes in staffing affect ownership of revenue, costs and targets.'),
  },
  { id: 'people', name: w('人才盘点驾驶舱', 'Talent review'), kind: system,
    brief: w('把岗位、人员和绩效条件组合起来，逐步缩小盘点范围。', 'Combine role, people and performance criteria to focus a talent review.'),
  },
  { id: 'infra', name: w('Agent Infra', 'Agent Infra'), kind: product,
    brief: w('定位表格中的单元格，让智能体填回原表，再检查公式和幻灯片。', 'Locate the right cells, write results back to the source workbook and validate formulas and slides.'),
  },
  { id: 'ledger', name: w('采购记账本', 'Purchase ledger'), kind: product,
    brief: w('预支款和个人垫付分开记，每笔报销都能查到凭证。', 'Separate advances from out-of-pocket expenses and trace each reimbursement to its receipt.'),
  },
  { id: 'excel', name: w('评聘结果 Excel 生成器', 'Assessment workbook'), kind: product,
    brief: w('核对岗位清单和结果汇总表，按评聘规则生成结果工作簿。', 'Match roles with assessment results and generate a consolidated workbook.'),
  },
  { id: 'sift', name: w('Sift', 'Sift'), kind: product,
    brief: w('从榜单变化中框选想研究的应用，横向比较同类产品在不同市场的表现。', 'Select apps from a moving chart and compare similar products across markets.'),
  },
  { id: 'headcount', name: w('月末人数统计台', 'Month-end headcount'), kind: system,
    brief: w('核对每月花名册和人员变动，汇成全年人数统计表。', 'Reconcile monthly rosters and staffing changes in an annual headcount report.'),
  },
  { id: 'salary', name: w('高级经理薪酬测算', 'Executive pay modelling'), kind: system,
    brief: w('调整目标绩效，比较不同方案下工资包的组成和变化。', 'Adjust target performance and compare the resulting pay packages.'),
  },
  { id: 'severance', name: w('协解金计算器', 'Separation calculator'), kind: system,
    brief: w('检查补偿测算的人员范围、计算依据和结果明细。', 'Check eligibility, the calculation basis and the breakdown of each estimate.'),
  },
  { id: 'payslip', name: w('邮件发薪系统', 'Payslip delivery'), kind: system,
    brief: w('从工资表导入到邮件预览，逐项核对个人工资条的字段和收件人。', 'Import a payroll workbook and check its fields, recipients and payslip previews.'),
  },
  {
    id: 'insight',
    name: w('智擎 Insight', 'Insight'),
    kind: system,
    brief: w(
      '面向政企申报与政策跟踪的协作系统，把参考材料、送审版本和正式提交分开留痕。',
      'Policy-tracking software that keeps reference files, reviewed drafts and official filings distinct.'
    ),
  },
  {
    id: 'solpane',
    name: w('晴窗 Solpane', 'Solpane'),
    kind: w('iPhone 应用', 'iPhone app'),
    brief: w(
      '用 iPhone 扫一圈窗外的遮挡，看看一年里哪几天、几点钟能晒到太阳。',
      'Scan the view from a window to see when direct sunlight can reach it throughout the year.'
    ),
  },
  {
    id: 'kaiwu',
    name: w('开物', 'Kaiwu'),
    kind: product,
    brief: w(
      '选项目类型、使用角色和接口数量，看看每个条件增加了多少人天和预算。',
      'Choose a project type, user roles and integrations to see how each choice changes the estimated cost and effort.'
    ),
  },
  {
    id: 'radar',
    name: w('AI Radar', 'AI Radar'),
    kind: product,
    brief: w(
      '把同一场发布会的多家报道合成一条简报，按栏目读原文，也能翻看往期。',
      'Read one brief per launch, follow the original coverage by topic or browse earlier editions.'
    ),
  },
  {
    id: 'vote',
    name: w('综合评议', 'Panel voting'),
    kind: system,
    brief: w(
      '面向多评委匿名打分与排序的评议系统：按人固定随机顺序，防位置偏见，重开也不乱序。',
      'Anonymous panel-voting software that randomises candidate order per reviewer while keeping it stable on return visits.'
    ),
  },
  {
    id: 'meal',
    name: w('餐费月结', 'Meal reconciliation'),
    kind: system,
    brief: w(
      '企业餐补月结对账工具，把原表、结算规则和复核状态绑在一起，方便日后查清每笔差额。',
      'Monthly meal-allowance reconciliation tool that stores source sheets, rules and review state together to trace discrepancies.'
    ),
  },
  ...featuredGames,
  {
    id: 'gummy',
    name: w('软糖弹射', 'Gummy Pop'),
    kind: game,
    launch: 'gummy-pop',
    brief: w(
      '拉开、瞄准、松手，利用反弹绕开障碍。',
      'Pull back, aim and bank a shot around obstacles.'
    ),
  },
  {
    id: 'last-course',
    name: w('毒宴', 'Last Course'),
    kind: game,
    launch: 'last-course',
    brief: w(
      '两个人，八道菜。自己吃，还是请对方先尝？',
      'Two diners and eight dishes. Take a bite or offer it to the other player?'
    ),
  },
  {
    id: 'ink-riot',
    name: w('百鬼涂城', 'Ink Riot'),
    kind: game,
    launch: 'ink-riot',
    brief: w(
      '用一根手指在鬼群里找出路，结束时带走一张版画战报。',
      'Steer through a crowd with one finger and take home a print of the run.'
    ),
  },
  {
    id: 'shiba',
    name: w('柴犬挂历 2027', 'Shiba Calendar 2027'),
    kind: w('印刷', 'Print'),
    gallery: true,
    brief: w(
      'A3 单页年度挂历设计：远看是一整幅柴犬笑脸插画，走近可直接查阅全年每一天。',
      'A one-sheet A3 wall calendar for 2027: a full-bleed Shiba grin from across the room, and every date readable up close.'
    ),
  },
];
export const shiba = [
  {
    src: 'plates/shiba-1.webp',
    title: w('柴犬挂历', 'Shiba Calendar'),
    caption: w('2027 年一张纸的挂历，A3 竖版。', 'A one-sheet A3 calendar for 2027.'),
  },
  {
    src: 'plates/shiba-2.webp',
    title: w('柴犬插画', 'Shiba illustration'),
    caption: w('从挂历里单独抽出来的插画。', 'A closer look at the illustration.'),
  },
];
