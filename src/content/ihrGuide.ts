import { words as w } from '../core/nav';
import type { Product } from './screens';

const chapters = [
  [w('产品概览', 'Overview'), w('一套平台，管理者、人力和员工各自能做什么？', 'One platform for managers, HR teams and employees.')],
  [w('管理者', 'Managers'), w('从团队技能和项目经历里找带队人选。', 'Find a team lead by looking at skills and past projects.')],
  [w('人力', 'HR teams'), w('用一句话发起分析，保留可以复用的方法。', 'Ask a question and save the analysis for next time.')],
  [w('员工', 'Employees'), w('从办事指引到个人发展报告。', 'From everyday HR questions to a personal development plan.')],
  [w('应用成果', 'Results'), w('人才盘点、评聘协同和实际投入。', 'Talent reviews, assessments and the time they take.')],
  [w('安全与定制', 'Controls'), w('按角色和数据范围授权，按业务选择部署方式。', 'Set access by role and data scope, then choose a deployment model.')],
  [w('组织智能', 'Research'), w('组织数字孪生与决策仿真。', 'Organizational digital twins and simulations.')],
  [w('开始使用', 'Get started'), w('从一份花名册开始，试试交互分析。', 'Start with a roster and explore the interactive analysis.')],
];

export const ihrGuide = {
  id: 'ihr-brochure',
  name: w('灵枢 iHR · 产品手册', 'Lingshu iHR · Brochure in Chinese'),
  reading: true,
  pdf: 'reading/Lingshu-iHR.pdf',
  shots: chapters.map(([label, caption], i) => {
    const file = 'reading/ihr/' + String(i + 1).padStart(2, '0');
    const src = file + '.webp';
    const thumb = i < 3 ? file + '-small.webp' : src;
    return { label, caption, src, preview: thumb, thumb, width: 1191, height: 2425 };
  }),
} satisfies Product;
