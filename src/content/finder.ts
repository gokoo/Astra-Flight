import { words as w, type Place, type Words, type FilmId, type Language } from '../core/nav';
import { stories, flat, content } from './issue';
import { films, stamp } from './films';
import { ihrGuide } from './ihrGuide';
import { catalogue, featuredGames } from './catalogue';
import { experience } from './experience';
import { cover, products } from './screens';
import { email } from './profile';
type Question = { label: Words; match: RegExp; reply: Words; references: string[] };
export type SearchHit = {
  id: string;
  title: Words;
  kind: Words;
  hint?: string;
  alias?: string;
  picture?: string;
  destination?: Place;
  question?: Question;
  film?: FilmId;
  brochure?: boolean;
  pdf?: boolean;
};
const xiaoman = experience('tongxing').release;
const questions: Question[] = [
  {
    label: w('第一次来，先看什么？', 'Where should I begin?'),
    match: /第一次|代表作|先看|先读|自我介绍|你是谁|begin|start|whoareyou|overview|recommend/,
    reply: w(
      '可以先翻翻灵枢的系统实拍。从技能图谱看到组队名单，想想下个月有个新项目，能从哪些团队抽人？',
      'Start with the Lingshu screens. Follow the skill map through to a proposed team. Who could take on a new project next month?'
    ),
    references: ['screens-ihr', 'film-ihr', 'ihr', 'resume'],
  },
  {
    label: w('你怎么判断 AI 的回答能不能信？', 'How do you check AI answers?'),
    match: /怎么判断|能不能信|是否可信|能相信|howdoyoucheck|cani(trust|believe)/,
    reply: w(
      '我会核对原文，再看评分程序自己有没有误判。一次三十题的实验里，九道失分题的证据检查全都通过了。',
      'I check the source and then the grader. In a 30-item experiment, nine missed the reference even though every evidence check passed.'
    ),
    references: ['audit', 'retrieval', 'interview-agent'],
  },
  {
    label: w('怎么联系你聊个项目？', 'How can I get in touch?'),
    match: /联系|合作|咨询|邮箱|邮件|找你|职业机会|contact|email|reachyou|intouch|collaborat|partnership|consult|hireyou|worktogether|workwithyou|jobopportunit/,
    reply: w(
      `有产品想法、AI 应用或工作中的问题想讨论，欢迎写信给我。${email}`,
      `Email me at ${email}. I’m happy to talk about a product idea, AI in your work, or a collaboration.`
    ),
    references: ['contact', 'capabilities', 'resume'],
  },
  {
    label: w('哪些作品可以亲手试试？', 'Which products can I try?'),
    match: /产品体验|体验版|体验灵枢|灵枢体验|演示|试用|亲手试|直接体验|demo|trial|productexperience|tryout|canitry|trylingshu|trytheproduct/,
    reply: w(
      '试试灵枢的交互图表、带小满上一天班，或用开物估算项目成本。逮奇雷达可以直接看简报，晴窗已在 App Store 上架。',
      'Explore the Lingshu data, try Xiaoman’s course, estimate a project in Kaiwu, or read the Radar briefing. Solpane is on the App Store.'
    ),
    references: ['ihr-analysis', 'try-tongxing', 'kaiwu', 'radar', 'solpane'],
  },
  {
    label: w('你能帮团队解决什么问题？', 'What can you help my team with?'),
    match: /能做什么|能帮|能解决|企业服务|项目开发|软件开发|产品开发|业务流程|whatcanyoudo|howcanyouhelp|whatcanyouhelp|capabilities|services|projectdevelopment|softwaredevelopment|productdevelopment/,
    reply: w(
      '我通常从一个具体的卡点开始：复杂业务系统与 AI 落地（2–6 周专项）、0→1 原型冲刺（1–3 周）或非技术团队 AI 实战内训，同时也开放全职资深岗位交流。',
      'I work in three ways: 2–6 week enterprise systems & AI sprints, 1–3 week 0→1 prototypes, or hands-on team AI workshops — and I’m open to senior full-time roles.'
    ),
    references: ['capabilities', 'score', 'agent', 'contact'],
  },
  {
    label: w('不写代码的同事怎么学 AI？', 'How do you teach AI to people who don’t code?'),
    match: /培训|怎么学ai|小满体验|体验小满|training|workshop|teachai|tryxiaoman|aicourse/,
    reply: w(
      '我把一次内部分享做成了《同行》。你给新同事小满派个任务，再看看自己补充的哪句话改变了他的方案。',
      'I turned an internal AI workshop into Tongxing. You give a new colleague, Xiaoman, an assignment and see which details in your brief change the plan.'
    ),
    references: [...(xiaoman ? ['try-tongxing'] : []), 'tongxing', 'contact'],
  },
  {
    label: w('做过哪些企业产品？', 'What have you built for teams?'),
    match: /哪些企业|企业产品|哪些产品|业务系统|团队协作|builtforteams|enterprise/,
    reply: w(
      '我从人力资源与组织管理入手，做了组队、评聘和绩效系统。再把长任务执行和知识检索里反复要用的能力单独拿出来做。',
      'I started with staffing, reviews and performance, then worked on the execution and retrieval services behind them.'
    ),
    references: ['ihr', 'perf', 'agent', 'score', 'retrieval'],
  },
  {
    label: w('小满是谁？', 'Who is Xiaoman?'),
    match: /小满是谁|谁是小满|whoisxiaoman/,
    reply: w(
      '小满是我在《同行》里给大模型起的名字。整套课写给不写代码的人，读者是他第一天上班的带教人。',
      'Xiaoman is the new hire in Tongxing, a six-chapter AI course for colleagues who don’t code. You’re the mentor.'
    ),
    references: ['tongxing'],
  },
  {
    label: w('哪几件作品能直接玩？', 'Which projects can I play?'),
    match: /^游戏$|^game$|可以玩|能玩|直接玩|好玩|试玩|什么游戏|哪些游戏|caniplay|games/,
    reply: w(
      '想读故事，可以去《如果那天》里的卡诺吃顿夜宵。想试手感，打开《借雷》的万妖试剑。六款游戏都能在浏览器里玩，芯音室还能弹琴和编曲。',
      'Try a story in Kano in If That Day, or catch a lightning bolt in Borrowed Thunder. All six games run in the browser. You can also play and compose in Chiproom.'
    ),
    references: [...featuredGames.map(({ id }) => id), 'danlu', 'gummy', 'ink-riot', 'last-course', 'chiproom'],
  },
  {
    label: w('你与 AI 是怎么分工的？', 'How do you work with AI?'),
    match: /谁做的游戏|怎么分工|如何分工|自己做|协作方式|whodidwhat|workwithai|yourrole/,
    reply: w(
      '我从业务规则、交互和验收用例入手，和 AI 编程工具一起实现。具体到丹炉，我定方向、试玩和调整声音，Claude 实现玩法和数值，GPT 生成游戏美术。',
      'I define rules, interaction and acceptance cases and build with AI coding tools. For Danlu I directed, tested and tuned sound. Claude implemented gameplay and balancing, and GPT generated the art.'
    ),
    references: ['danlu', 'ihr', 'perf'],
  },
];
const library: SearchHit[] = [
  {
    id: 'contact',
    title: w('联系张翼飞', 'Contact Yifei Zhang'),
    kind: w('邮箱', 'Email'),
    destination: { section: 'contact' },
    alias: email + ' 合作 咨询 找你 mail get in touch',
  },
  {
    id: 'capabilities',
    title: w('能力、技术栈与合作方式', 'Capabilities & engagements'),
    kind: w('能力', 'Skills'),
    destination: { section: 'capabilities' },
    alias: '企业服务 项目开发 能做什么 技术栈 合作方式 How I help stack',
  },
  {
    id: 'resume',
    title: w('下载中文简历', 'Download English CV'),
    kind: w('简历', 'CV'),
    pdf: true,
    alias: '简历 履历 cv resume résumé pdf 求职 招聘 经历',
  },
  {
    id: 'about',
    title: w('关于张翼飞', 'About Yifei Zhang'),
    kind: w('关于', 'About'),
    destination: { section: 'about' },
    alias: '个人简介 about bio profile yifei zhang 经历',
  },
  {
    id: 'flight',
    title: w('机械飞鸟', 'In Flight'),
    kind: w('三维实验', '3D study'),
    picture: 'flight/study.webp',
    destination: { note: 'flight' },
    alias: '拆解 透视 飞鸟 机械 飞行 羽毛 海报 lab bird webgl three.js blender',
  },
  ...stories.map((s) => ({
    id: s.id,
    title: w(s.name.zh + ' · ' + flat(s.title.zh), flat(s.title.en)),
    kind: s.field,
    destination: s.path,
    picture: cover(s.id),
    alias: [s.name.en, s.key, s.intro.zh, s.intro.en].join(' '),
  })),
  {
    id: 'ihr-analysis',
    title: w('灵枢 · 人才流向与技能分析', 'Lingshu · Workforce and skills'),
    kind: w('交互分析', 'Interactive analysis'),
    picture: cover('ihr'),
    destination: { work: 'ihr-analysis' },
    alias: 'iHR 高级分析 桑基图 桑葚图 技能矩阵 散点图 交互图表 资源调配 人才盘点 负荷 AI 智能分析 Sankey scatter allocation',
  },
  {
    id: ihrGuide.id,
    brochure: true,
    title: w('灵枢 iHR · 产品手册', 'Lingshu iHR · Product brochure'),
    kind: w('手册 · 8 页', '8 pages · Chinese'),
    alias: '智擎 iHR 宣传手册 宣传册 折页 画册 产品介绍 PDF Zhiqing guide brochure',
    picture: ihrGuide.shots[0].thumb,
  },
  ...films.map((f) => ({
    id: 'film-' + f.id,
    film: f.id,
    title: f.title,
    kind: w('影像', 'Film'),
    hint: stamp(f.length),
    alias: f.teaser.zh + ' ' + f.teaser.en + ' 影像 film 视频 video' +
      (f.id === 'seen' ? ' 智擎 宣传片 品牌片 林夏 Zhiqing brand film' : ''),
    picture: 'media/' + f.file + '-film.webp',
  })),
  ...catalogue.map((e) => ({
    id: e.id,
    title: e.name,
    kind: e.kind,
    picture: cover(e.id),
    alias: e.brief.zh + ' ' + e.brief.en,
    destination: { section: 'record-' + e.id },
  })),
  ...Object.values(products).flatMap(({ id, name, shots, reading }) => {
    if (!shots.length) return [];
    const story = !reading && stories.find((item) => item.id === id);
    const shortName = name.zh.split(' ')[0];
    const unit = reading ? 'page' : 'screen';
    return [
      {
        id: 'screens-' + id,
        title: reading
          ? w(name.zh + ' · 文档预览', name.en + ' · Document')
          : w(name.zh + (featuredGames.some((g) => g.id === id) ? ' · 游戏实拍' : ' · 系统实拍'), name.en + ' · Screenshots'),
        kind: w(
          shots.length + (reading ? ' 页' : ' 张'),
          shots.length + ' ' + unit + (shots.length === 1 ? '' : 's')
        ),
        picture: cover(id),
        destination: story
          ? { ...story.path, section: 'project-screens' }
          : { section: 'record-' + id },
        alias: [
          reading ? '报告文档 报告样本 report' : '翻看系统实拍 界面实拍 界面截图 产品截图 view screens',
          shortName + '实拍',
          shortName + '截图',
          ...shots.flatMap((shot) => [shot.label.zh, shot.label.en]),
        ].join(' '),
      },
    ];
  }),
  ...['ihr', 'tongxing'].flatMap((id) => {
    const { story, release } = experience(id);
    if (!story || !release) return [];
    return [
      {
        id: 'try-' + id,
        title:
          release.kind === 'course'
            ? w('同行 · 小满课程入口', 'Tongxing · Meet Xiaoman')
            : w('灵枢 iHR · 演示入口与短片', 'Lingshu iHR · Demo and film'),
        kind: release.kind === 'course' ? w('互动课', 'Course') : w('演示', 'Demo'),
        picture: cover(id),
        destination: { section: 'case-' + id },
      },
    ];
  }),
];
const initial = questions.map((question, i) => ({
  id: 'q' + i,
  question,
  title: question.label,
  kind: w('问题', 'Question'),
}));
const normal = (q: string) =>
  q
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^a-z0-9\u3400-\u9fff]/g, '');
const index = library.map((hit) => {
  const article = stories.find((s) => s.id === hit.id);
  return {
    hit,
    name: normal(hit.title.zh + hit.title.en + (article?.name.en || '')),
    keys: normal([hit.kind.zh, hit.kind.en, hit.id, hit.alias].join(' ')),
    body: article ? normal(content(article.id, 'zh') + content(article.id, 'en')) : '',
  };
});
export function lookup(text: string, lang: Language): { answer: string; hits: SearchHit[] } {
  if (!text.trim()) return { hits: initial, answer: '' };
  const q = normal(text);
  if (!q) return { hits: [], answer: '' };
  const question =
    questions.find((it) => normal(it.label.zh) === q || normal(it.label.en) === q) ??
    questions.find((it) => it.match.test(q));
  if (question)
    return {
      answer: question.reply[lang],
      hits: question.references.map((id) => library.find((h) => h.id === id)!),
    };
  const hits = index
    .map((r) => ({
      hit: r.hit,
      rank:
        normal(r.hit.id) === q || normal(r.hit.title.zh) === q || normal(r.hit.title.en) === q
          ? 4
          : r.name.includes(q)
            ? 3
            : r.keys.includes(q)
              ? 2
              : q.length > 1 && r.body.includes(q)
                ? 1
                : 0,
    }))
    .filter((r) => r.rank)
    .sort((a, b) => b.rank - a.rank)
    .map((r) => r.hit);
  return { hits, answer: '' };
}
