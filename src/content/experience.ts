import { asset, words as w, type Words } from '../core/nav';
import { catalogue } from './catalogue';
import { films } from './films';
import { stories, type Subject } from './issue';

type Release = {
  kind: 'demo' | 'course' | 'product' | 'play';
  url: string;
  label: Words;
  support?: Words;
};

// Only published destinations belong here. Stories and films retain their own routes.
const xiaoman = 'https://xiaoman.degotchi.com/';
export const course = xiaoman + 'c/brief/3/';
const releases: Partial<Record<Subject | 'solpane' | 'kaiwu' | 'radar', Release>> = {
  tongxing: {
    kind: 'course',
    url: xiaoman,
    label: w('在线带小满上一天班', 'Try the Xiaoman course (Chinese)'),
  },
  kaiwu: {
    kind: 'product',
    url: 'https://gokoo.degotchi.com/tools/estimator',
    label: w('试算报价', 'Try estimator'),
  },
  radar: {
    kind: 'product',
    url: 'https://radar.degotchi.com/brief',
    label: w('读今日简报', 'Read briefing'),
  },
  solpane: {
    kind: 'product',
    url: 'https://apps.apple.com/us/app/id6848992464',
    label: w('App Store', 'App Store'),
  },
};

export function playUrl(launch: string) {
  return asset('play/' + launch + '/index.html');
}

export function experience(id: string) {
  const story = stories.find((s) => s.id === id);
  const entry = catalogue.find((e) => e.id === id);
  const film = films.find((f) => f.id === id) ?? films.find((f) => f.work === id);
  const launch = id === 'chiproom' || id === 'danlu' ? id : entry?.launch;
  const external = releases[id as keyof typeof releases];
  const release: Release | undefined = launch
    ? {
        kind: 'play',
        url: playUrl(launch),
        label: id === 'chiproom'
          ? w('打开完整编辑器', 'Full editor in Chinese')
          : w('打开游戏', 'Play in Chinese'),
      }
    : external?.url ? external : undefined;
  return {
    story,
    entry,
    film,
    release,
    availability: release?.kind ?? (story ? 'article' : film ? 'film' : 'index'),
  };
}
