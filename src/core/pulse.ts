import type { Language } from './nav';

export type PulseKind =
  | 'pageview'
  | 'section_view'
  | 'scroll_depth'
  | 'work_click'
  | 'demo_action'
  | 'article_read'
  | 'resume_download'
  | 'contact_intent'
  | 'engagement';

type QueuedEvent = {
  ts: number;
  kind: PulseKind;
  path: string;
  target: string;
  label: string;
  value: number;
  meta?: Record<string, string | number | boolean>;
};

const ENDPOINT = '/api/pulse/collect';
const VID_KEY = 'af_vid';
const SID_KEY = 'af_sid';
const VC_KEY = 'af_vc';
const REF_KEY = 'af_ref';
const UTM_KEY = 'af_utm';
const REFERRER_KEY = 'af_referrer';
const OPTOUT_KEY = 'af_optout';

function safeGet(storage: Storage, key: string): string {
  try {
    return storage.getItem(key) || '';
  } catch {
    return '';
  }
}

function safeSet(storage: Storage, key: string, value: string) {
  try {
    storage.setItem(key, value);
  } catch {}
}

function randomId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
}

function sanitizeRef(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

// Capture ?ref=, ?utm_source=, ?notrack= immediately at page boot before client routing runs.
const boot = (() => {
  if (typeof window === 'undefined') {
    return { enabled: false, ref: '', utm: '', referrer: '', vid: '', sid: '', visitNo: 1 };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('notrack') === '1') safeSet(localStorage, OPTOUT_KEY, '1');
  if (params.get('notrack') === '0') safeSet(localStorage, OPTOUT_KEY, '0');

  const debug = params.get('debug_pulse') === '1';
  const host = window.location.hostname;
  const isProd = host === 'yifei.degotchi.com' || debug;

  const urlRef = sanitizeRef(params.get('ref') || '');
  if (urlRef) safeSet(sessionStorage, REF_KEY, urlRef);
  const ref = urlRef || safeGet(sessionStorage, REF_KEY);

  const urlUtm = (params.get('utm_source') || '').trim().slice(0, 48);
  if (urlUtm) safeSet(sessionStorage, UTM_KEY, urlUtm);
  const utm = urlUtm || safeGet(sessionStorage, UTM_KEY);

  let referrer = safeGet(sessionStorage, REFERRER_KEY);
  if (!referrer && document.referrer) {
    try {
      const rh = new URL(document.referrer).hostname;
      if (rh && rh !== host) {
        referrer = document.referrer.slice(0, 300);
        safeSet(sessionStorage, REFERRER_KEY, referrer);
      }
    } catch {}
  }

  let vid = safeGet(localStorage, VID_KEY);
  if (!vid) {
    vid = randomId();
    safeSet(localStorage, VID_KEY, vid);
  }

  let sid = safeGet(sessionStorage, SID_KEY);
  let visitNo = Number(safeGet(localStorage, VC_KEY) || '0') || 0;
  if (!sid) {
    sid = randomId();
    safeSet(sessionStorage, SID_KEY, sid);
    visitNo += 1;
    safeSet(localStorage, VC_KEY, String(visitNo));
  } else if (visitNo < 1) {
    visitNo = 1;
    safeSet(localStorage, VC_KEY, '1');
  }

  return { enabled: isProd, ref, utm, referrer, vid, sid, visitNo };
})();

export function isOptedOut(): boolean {
  if (typeof window === 'undefined') return true;
  if (safeGet(localStorage, OPTOUT_KEY) === '1') return true;
  if (navigator.doNotTrack === '1') return true;
  return false;
}

export function setOptOut(next: boolean): void {
  if (typeof window === 'undefined') return;
  safeSet(localStorage, OPTOUT_KEY, next ? '1' : '0');
}

function active(): boolean {
  return boot.enabled && !isOptedOut();
}

let currentLang: Language = 'zh';
let currentPath = typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
let currentTarget = 'home';
let currentLabel = '首页';
let visibleSince = typeof document !== 'undefined' && document.visibilityState === 'visible' ? Date.now() : 0;
let accumulatedMs = 0;
let scrollMarks = new Set<number>();
const seenSections = new Set<string>();
let queue: QueuedEvent[] = [];
let flushTimer = 0;
let listenersBound = false;

function flush(useBeacon = false) {
  if (flushTimer) {
    window.clearTimeout(flushTimer);
    flushTimer = 0;
  }
  if (!queue.length || !active()) {
    queue = [];
    return;
  }
  const events = queue.splice(0, 20);
  const payload = JSON.stringify({
    vid: boot.vid,
    sid: boot.sid,
    visit_no: boot.visitNo,
    ref: boot.ref,
    utm_source: boot.utm,
    referrer: boot.referrer,
    lang: currentLang,
    events,
  });

  try {
    if (useBeacon && navigator.sendBeacon) {
      const ok = navigator.sendBeacon(
        ENDPOINT,
        new Blob([payload], { type: 'application/json' })
      );
      if (ok) return;
    }
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {});
  } catch {}
}

function scheduleFlush(immediate = false) {
  if (immediate || queue.length >= 8) {
    flush(immediate);
    return;
  }
  if (!flushTimer) {
    flushTimer = window.setTimeout(() => flush(false), 1800);
  }
}

export function track(
  kind: PulseKind,
  target: string,
  label: string,
  value = 0,
  meta?: Record<string, string | number | boolean>
) {
  if (!active()) return;
  queue.push({
    ts: Date.now(),
    kind,
    path: currentPath,
    target,
    label,
    value,
    ...(meta ? { meta } : {}),
  });
  const urgent =
    kind === 'pageview' ||
    kind === 'resume_download' ||
    kind === 'contact_intent' ||
    kind === 'demo_action' ||
    kind === 'work_click';
  scheduleFlush(urgent);
}

function flushEngagement(useBeacon = false) {
  if (visibleSince > 0) {
    accumulatedMs += Math.max(0, Date.now() - visibleSince);
    visibleSince = document.visibilityState === 'visible' ? Date.now() : 0;
  }
  const sec = Math.round(accumulatedMs / 1000);
  accumulatedMs = 0;
  if (sec >= 3 && active()) {
    queue.push({
      ts: Date.now(),
      kind: 'engagement',
      path: currentPath,
      target: currentTarget,
      label: `停留 · ${currentLabel}`,
      value: Math.min(sec, 600),
    });
    flush(useBeacon);
  } else if (useBeacon) {
    flush(true);
  }
}

function bindGlobalListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushEngagement(true);
    } else {
      visibleSince = Date.now();
    }
  });

  window.addEventListener('pagehide', () => flushEngagement(true));

  let scrollTick = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTick || !active()) return;
      scrollTick = window.setTimeout(() => {
        scrollTick = 0;
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.round((window.scrollY / max) * 100));
        for (const mark of [25, 50, 75, 100]) {
          if (pct >= mark && !scrollMarks.has(mark)) {
            scrollMarks.add(mark);
            if (mark >= 50) {
              queue.push({
                ts: Date.now(),
                kind: 'scroll_depth',
                path: currentPath,
                target: currentTarget,
                label: `阅读至 ${mark}% · ${currentLabel}`,
                value: mark,
              });
              scheduleFlush(false);
            }
          }
        }
      }, 350);
    },
    { passive: true }
  );
}

let lastTrackedKey = '';

export function trackPage(path: string, target: string, label: string, lang: Language) {
  if (typeof window === 'undefined') return;
  bindGlobalListeners();
  const key = `${lang}:${path}`;
  if (key === lastTrackedKey) return;
  if (lastTrackedKey) flushEngagement(false);

  lastTrackedKey = key;
  currentLang = lang;
  currentPath = path;
  currentTarget = target;
  currentLabel = label;
  scrollMarks = new Set();
  visibleSince = document.visibilityState === 'visible' ? Date.now() : 0;
  accumulatedMs = 0;

  track('pageview', target, label);
}

export function observeHomeSections(): () => void {
  if (typeof window === 'undefined' || !active() || !('IntersectionObserver' in window)) {
    return () => {};
  }
  const sections: [string, string][] = [
    ['capabilities', '查看「能力、技术栈与合作方式」'],
    ['works', '浏览「代表作品」'],
    ['writing', '浏览「工程笔记」'],
    ['studio', '浏览「更多交付与创意实验」'],
    ['contact', '到达「联系方式」'],
  ];
  const timers = new Map<string, number>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id;
        if (seenSections.has(id)) continue;
        if (entry.isIntersecting) {
          if (!timers.has(id)) {
            timers.set(
              id,
              window.setTimeout(() => {
                seenSections.add(id);
                timers.delete(id);
                const label = sections.find(([sid]) => sid === id)?.[1] || id;
                track('section_view', id, label);
              }, 900)
            );
          }
        } else {
          const t = timers.get(id);
          if (t) {
            window.clearTimeout(t);
            timers.delete(id);
          }
        }
      }
    },
    { threshold: 0.25 }
  );

  for (const [id] of sections) {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  }

  return () => {
    io.disconnect();
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
  };
}
