import { words as w, type FilmId, type Words } from '../core/nav';
export interface Film {
  id: FilmId;
  title: Words;
  file: string;
  length: number;
  teaser: Words;
  work?: string;
}
export const seen: Film = {
  id: 'seen',
  file: 'seen',
  title: w('灵枢 iHR · 被看见', 'Lingshu iHR · Seen'),
  length: 60,
  work: 'ihr',
  teaser: w(
    '新厂下月投产，谁能带队交付？',
    'A new plant opens next month. Who can lead the rollout?'
  ),
};
export const films: Film[] = [
  seen,
  {
    id: 'ihr',
    file: 'ihr',
    title: w('灵枢 iHR · 产品演示', 'Lingshu iHR · Walkthrough'),
    length: 146,
    work: 'ihr',
    teaser: w(
      '从一份人才档案出发，看看灵枢怎样做人才盘点，再跟着一次提问，从图表查到名单。',
      'Start with a profile, review a team’s skills and follow a question from the chart to the people behind it.'
    ),
  },
  {
    id: 'danlu',
    file: 'kiln',
    title: w('丹炉 · 再淬一转', 'Danlu · One More Turn'),
    length: 30,
    work: 'danlu',
    teaser: w(
      '一次失手，一次完美控火。整炉丹药的命运取决于指针扫过白心的那一瞬。',
      'One miss and one perfect hit. The whole batch depends on the instant the needle crosses the white centre.'
    ),
  },
  {
    id: 'power',
    file: 'power',
    title: w('丹炉 · 药力爆表', 'Danlu · Off the Scale'),
    length: 30,
    work: 'danlu',
    teaser: w(
      '一味药从 123 分起跳。换一换配伍，看看丹方和倍率怎样一层层叠起来。',
      'Start with a single ingredient worth 123 points and see how each change to the recipe affects the multiplier.'
    ),
  },
  {
    id: 'seals',
    file: 'seals',
    title: w('丹炉 · 万丹谱', 'Danlu · A Book of Seals'),
    length: 30,
    work: 'danlu',
    teaser: w(
      '把开炉的瞬间放慢，看一条曲线怎样长成一枚丹纹。',
      'A slow-motion look at the moment the furnace opens and a single curve grows into a seal.'
    ),
  },
];
export const stamp = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(Math.floor(n % 60)).padStart(2, '0');
