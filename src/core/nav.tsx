import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { track } from './pulse';

export type Language = 'zh' | 'en';
export type Words = { zh: string; en: string };
export const words = (zh: string, en: string): Words => ({ zh, en });
export type FilmId = 'seen' | 'ihr' | 'danlu' | 'power' | 'seals';
export type Place = { work?: string; note?: string; section?: string };
type Route = Place & { lang: Language };
export type MediaView =
  | { query: string }
  | { film: FilmId }
  | { brochure: true }
  | { product: string; index: number }
  | { gallery: { src: string; title: Words; caption: Words }[]; index: number };
type Site = {
  route: Route;
  lang: Language;
  t: (zh: string, en: string) => string;
  to: (place: Place, replace?: boolean) => void;
  setLang: (l: Language) => void;
  motion: boolean;
  setMotion: (active: boolean) => void;
  sound: boolean;
  toggleSound: () => void;
  tick: (kind?: 'choose' | 'paper' | 'lift' | 'touch') => void;
  media: MediaView | null;
  openMedia: (data: MediaView | null) => void;
};
const Nav = createContext<Site | null>(null);
export function useSite() {
  return useContext(Nav)!;
}
export function asset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}
export function resumeFile(lang: Language) {
  return {
    href: asset('Yifei-Zhang-' + lang.toUpperCase() + '.pdf'),
    download: lang === 'zh'
      ? '张翼飞-企业AI应用与全栈开发.pdf'
      : 'Yifei-Zhang-Enterprise-AI-and-Full-Stack-Development.pdf',
  };
}
export function href(route: Route) {
  const prefix = route.lang === 'en' ? '/en' : '';
  const path = route.work
    ? `${prefix}/work/${encodeURIComponent(route.work)}/`
    : route.note
      ? `${prefix}/note/${encodeURIComponent(route.note)}/`
      : prefix
        ? `${prefix}/`
        : '/';
  return path + (route.section ? '#' + encodeURIComponent(route.section) : '');
}
export function readRoute(): Route {
  const q = new URLSearchParams(location.search);
  const segs = location.pathname.replace(/\/index\.html$/i, '').split('/').filter(Boolean);
  let lang: Language = q.get('lang') === 'en' ? 'en' : 'zh';
  let idx = 0;
  if (segs[0] === 'en') {
    lang = 'en';
    idx = 1;
  }
  let work = q.get('work') || undefined;
  let note = work ? undefined : q.get('note') || undefined;
  if (!work && !note && segs.length >= idx + 2) {
    const kind = segs[idx];
    const slug = decodeURIComponent(segs[idx + 1]);
    if (kind === 'work') work = slug;
    else if (kind === 'note' || kind === 'notes') note = slug;
  }
  let section = q.has('profile') ? 'about' : decodeURIComponent(location.hash.slice(1));
  if (
    !section &&
    work &&
    [
      'monthly',
      'decision',
      'ledger',
      'people',
      'sift',
      'infra',
      'daily',
      'excel',
      'headcount',
      'salary',
      'severance',
      'payslip',
      'kaiwu',
      'solpane',
      'radar',
      'insight',
      'shiba',
      'if-that-day',
      'jielei',
      'last-course',
      'gummy',
      'ink-riot',
      'vote',
      'meal',
    ].includes(work)
  )
    section = 'record-' + work;
  if (section === 'try' && work && !['chiproom', 'danlu'].includes(work)) section = '';
  if (section === 'notes') section = 'writing';
  // Opening a bookmark with an older slug must not create a second
  // history entry on the first chapter change.
  const aliases: Record<string, string> = {
    lingshu: 'ihr',
    xiaoman: 'tongxing',
    perfgrid: 'perf',
    trace: 'agent',
    timing: 'danlu',
  };
  const slug = work || note;
  if (slug && Object.hasOwn(aliases, slug)) return { lang, work: aliases[slug], section };
  return { lang, work, note, section };
}
export function Link({
  work,
  note,
  section,
  children,
  onClick,
  ...props
}: Place & Omit<ComponentProps<'a'>, 'href'>) {
  const { to, lang } = useSite();
  const place = { work, note, section };
  function follow(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
      return;
    e.preventDefault();
    to(place);
  }
  return (
    <a {...props} href={href({ ...place, lang })} onClick={follow}>
      {children}
    </a>
  );
}
function storedMotion() {
  try {
    return sessionStorage.getItem('flight-motion');
  } catch {
    return null;
  }
}
function syncScroll(route: Route, behavior: ScrollBehavior = 'instant', position?: number) {
  if (position != null) {
    window.scrollTo({ top: position, behavior: 'instant' });
    return;
  }
  const node = route.section ? document.getElementById(route.section) : null;
  if (node) node.scrollIntoView({ block: 'start', behavior });
  else window.scrollTo({ top: 0, behavior });
}
export function SiteProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState(readRoute);
  const [motion, allowMotion] = useState(() =>
    storedMotion() !== null
      ? storedMotion() !== 'off'
      : !matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [sound, allowSound] = useState(false),
    [media, setMedia] = useState<MediaView | null>(null);
  const openMedia = useCallback((next: MediaView | null) => {
    setMedia(next);
    if (!next) return;
    if ('film' in next) {
      track('demo_action', next.film, next.film === 'ihr' ? '播放灵枢 iHR 产品实录短片' : '播放产品短片 · ' + next.film);
    } else if ('product' in next) {
      track('work_click', next.product, '放大翻看系统实拍 · ' + next.product);
    } else if ('brochure' in next) {
      track('work_click', 'brochure', '打开产品手册预览');
    } else if ('query' in next) {
      track('demo_action', 'finder', '打开站内查找与问答 ⌘K');
    }
  }, []);
  const audio = useRef<AudioContext | null>(null);
  const setMotion = (enabled: boolean) => {
    allowMotion(enabled);
    try {
      sessionStorage.setItem('flight-motion', enabled ? 'on' : 'off');
    } catch {}
  };
  const playTick = useCallback((kind: 'choose' | 'paper' | 'lift' | 'touch' = 'choose') => {
    const ctx = audio.current;
    if (!ctx || ctx.state !== 'running' || document.hidden) return;
    const now = ctx.currentTime;
    const f =
      kind === 'choose' ? 698.46 : kind === 'lift' ? 1108.73 : kind === 'touch' ? 880 : 415.3;
    for (const [pitch, delay, amp] of [
      [f, 0, 0.024],
      [f * 1.5, 0.013, 0.014],
    ]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = pitch;
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(amp, now + delay + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.115);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.13);
    }
  }, []);
  const toggleSound = () => {
    if (sound) {
      allowSound(false);
      audio.current?.suspend().catch(() => {});
      return;
    }
    try {
      const ctx = audio.current ?? new AudioContext();
      audio.current = ctx;
      void ctx
        .resume()
        .then(() => {
          allowSound(true);
          playTick('lift');
        })
        .catch(() => allowSound(false));
    } catch {
      allowSound(false);
    }
  };
  const tick = useCallback(
    (kind?: 'choose' | 'paper' | 'lift' | 'touch') => {
      if (sound && !media) playTick(kind);
    },
    [sound, media, playTick]
  );
  const lang = route.lang;
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en);
  function go(next: Route, replace = false, back?: number | null) {
    const languageOnly =
      back === undefined &&
      next.lang !== lang &&
      next.work === route.work &&
      next.note === route.note;
    const same = next.work === route.work && next.note === route.note;
    // Article landmarks move the reading cursor, not browser history.
    const reading = !!(route.work || route.note) && !!document.querySelector('.monograph');
    const previousY = scrollY;
    // Paired editions share block IDs. On a language switch keep the same
    // place in the paragraph, even if translation changes the page height.
    const line = Math.min(innerHeight * 0.24, 180);
    const passage =
      languageOnly && previousY > 20
        ? Array.from(document.querySelectorAll<HTMLElement>('[data-reading-anchor]'))
            .filter((e) => e.getBoundingClientRect().top <= line)
            .pop()
        : undefined;
    const placeInPassage = passage
      ? (line - passage.getBoundingClientRect().top) / Math.max(1, passage.offsetHeight)
      : 0;
    if (back === undefined) {
      if (href(next) !== location.pathname + location.search + location.hash) {
        history.replaceState(
          { ...history.state, y: previousY, focusId: document.activeElement?.id || '' },
          '',
          location.href
        );
        if (replace || languageOnly || (same && reading))
          history.replaceState({ ...history.state, y: previousY }, '', href(next));
        else
          history.pushState(
            { origin: route.work || route.note || 'home', originLang: lang },
            '',
            href(next)
          );
      }
    }
    const commit = () => {
      flushSync(() => {
        openMedia(null);
        setRoute(next);
      });
      if (languageOnly && passage) {
        const translated = document.getElementById(passage.id);
        if (translated)
          window.scrollTo({
            top:
              window.scrollY +
              translated.getBoundingClientRect().top +
              placeInPassage * translated.offsetHeight -
              line,
            behavior: 'instant',
          });
      }
      if (!languageOnly) {
        syncScroll(
          next,
          motion && same && back === undefined ? 'smooth' : 'instant',
          back ?? undefined
        );
        const previous =
          back !== undefined && history.state?.focusId
            ? document.getElementById(history.state.focusId)
            : null;
        const target = next.section ? document.getElementById(next.section) : null;
        const focus = previous ?? target ?? document.querySelector<HTMLElement>('main h1');
        if (focus) {
          if (focus.tabIndex < 0) focus.tabIndex = -1;
          focus.focus({ preventScroll: true });
        }
      }
    };
    // A saved scroll offset must apply during the history traversal itself.
    if (back === undefined && !same && !media && document.startViewTransition && motion) {
      document.startViewTransition(commit).finished.catch(() => {});
    } else commit();
  }
  const to = (place: Place, replace = false) => go({ ...place, lang }, replace);
  const setLang = (lang: Language) => {
    if (route.lang !== lang) go({ ...route, lang }, true);
  };
  useEffect(() => {
    history.scrollRestoration = 'manual';
    const pref = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      if (!storedMotion()) allowMotion(!pref.matches);
    };
    pref.addEventListener('change', update);
    const frame = requestAnimationFrame(() => syncScroll(readRoute()));
    return () => {
      pref.removeEventListener('change', update);
      cancelAnimationFrame(frame);
      void audio.current?.close();
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.dataset.motion = motion ? 'on' : 'off';
    const pop = (e: PopStateEvent) => go(readRoute(), false, e.state?.y ?? null);
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  });
  return (
    <Nav.Provider
      value={{
        route,
        lang,
        t,
        motion,
        setMotion,
        sound,
        toggleSound,
        tick,
        media,
        openMedia,
        to,
        setLang,
      }}
    >
      {children}
    </Nav.Provider>
  );
}
