import { useEffect, useRef, type ReactNode } from 'react';
import { asset, Link, useSite, words as w, type Words, type FilmId } from '../../core/nav';
import { Icon } from '../../core/icon';
import { issue, flat, type Subject } from '../../content/issue';
import { Copy } from '../Copy';

export function Figure({
  index,
  caption,
  children,
  wide = false,
  style = '',
}: {
  index: number;
  caption: string;
  children: ReactNode;
  wide?: boolean;
  style?: string;
}) {
  const { t, motion } = useSite();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!motion || !('IntersectionObserver' in window)) {
      el.classList.add('on-paper');
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('on-paper');
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [motion]);
  return (
    <figure ref={ref} className={'article-figure ' + style + (wide ? ' wide-figure' : '')}>
      {children}
      {caption && (
        <figcaption>
          {index > 0 && (
            <span>
              {t('图', 'Fig.')} {String(index).padStart(2, '0')}
            </span>
          )}
          <p>{caption}</p>
        </figcaption>
      )}
    </figure>
  );
}

type Screen = {
  src: string;
  title: Words;
  caption: Words;
  width: number;
  height: number;
  related?: string[];
};
const img = (
  file: string,
  width: number,
  height: number,
  title: Words,
  caption: Words,
  related?: string[]
): Screen => ({ src: 'reading/' + file + '.webp', title, caption, width, height, related });
const lessons = ['course-front', 'lesson', 'trace'];
export const plates: Record<string, Screen> = {
  'course-front': img(
    'xiaoman-front',
    2880,
    1800,
    w('同行 · 小满', 'Tongxing · Xiaoman'),
    w(
      '六章故事，从新人报到开始。图为课程原站首页。',
      'Six chapters begin with a new colleague arriving at work. The actual course homepage.'
    ),
    lessons
  ),
  lesson: img(
    'xiaoman-lesson',
    1584,
    2350,
    w('五个追问', 'Five follow-up questions'),
    w(
      '第三章第三节。让小满先问清楚，再动笔。',
      'Lesson 3.3. Xiaoman asks for context before drafting.'
    ),
    lessons
  ),
  trace: img(
    'xiaoman-trace',
    910,
    2060,
    w('第三个回答去了哪里', 'Where answer three ended up'),
    w(
      '选中第三个回答，查看它在第二份培训方案里留下的痕迹。',
      'Following the third answer through the second training plan.'
    ),
    lessons
  ),
};
export function Zoom({ id }: { id: string }) {
  const { t, lang, openMedia } = useSite();
  const screen = plates[id];
  const ids = screen.related ?? [id];
  return (
    <button
      className={'glass-photo photo-' + id}
      aria-label={t('放大查看', 'Enlarge') + ' · ' + screen.title[lang]}
      onClick={() => openMedia({ gallery: ids.map((k) => plates[k]), index: ids.indexOf(id) })}
    >
      <img
        src={asset(screen.src)}
        width={screen.width}
        height={screen.height}
        loading="lazy"
        alt={screen.title[lang]}
      />
      <span className="view-shot">
        <Icon name="expand" size={16} />
      </span>
    </button>
  );
}
export function Shot({ kind, index }: { kind: string; index: number }) {
  const { lang } = useSite();
  return (
    <Figure index={index} caption={plates[kind].caption[lang]}>
      <Zoom id={kind} />
    </Figure>
  );
}

export function EvidenceDrawer({
  label,
  meta,
  defaultOpen = false,
  children,
}: {
  label: string;
  meta?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="evidence-drawer" open={defaultOpen || undefined}>
      <summary className="evidence-summary">
        <span className="evidence-label">{label}</span>
        {meta && <span className="evidence-meta">{meta}</span>}
        <span className="evidence-chevron" aria-hidden="true">
          ▾
        </span>
      </summary>
      <div className="evidence-body">{children}</div>
    </details>
  );
}

export function Related({ id }: { id: Subject }) {
  const { lang, t } = useSite(),
    story = issue[id];
  return (
    <Link {...story.path} className="tip-note">
      <div>
        <span>
          {t('延伸阅读', 'Further reading')}
          <i>/</i>
          {story.field[lang]}
        </span>
        <b>{flat(story.title[lang])}</b>
      </div>
      <Icon name="upRight" size={22} />
    </Link>
  );
}
export function Film({ id, title, time }: { id: FilmId; title: string; time: string }) {
  const { t, openMedia } = useSite();
  return (
    <button className="still-link" onClick={() => openMedia({ film: id })}>
      <img
        src={asset('media/' + (id === 'danlu' ? 'kiln' : id) + '-film.webp')}
        width="1600"
        height="900"
        alt=""
        loading="lazy"
      />
      <span className="still-badge">
        <Icon name="play" size={20} />
      </span>
      <span className="still-title">
        <small className="mono">
          {t('播放', 'PLAY')} &nbsp; {time}
        </small>
        {title}
      </span>
    </button>
  );
}
export function Download({ name, hint }: { name: string; hint: string }) {
  return (
    <a className="paper-file" download href={asset('reading/' + name)}>
      <div>
        <b>{name}</b>
        <span>{hint}</span>
      </div>
      <Icon name="download" size={19} />
    </a>
  );
}
const token =
  /("[^"\n]*"|'[^'\n]*'|\b(?:SELECT|WHERE|FILTER|FROM|DISTINCT|ON|GROUP|ORDER|AS|DESC|BY|COUNT|SUM|ARRAY_AGG|WHEN|OR|AND|THEN|ELSE|END|CASE|if|else|is|elif|not|in|None|return|continue|from|for|def|and|or|as|await|const|new|while|let|true|false|null|float|vec[234]|uniform)\b|\b\d+(?:\.\d+)?\b|#[^\n]*)/g;
export function Listing({
  name,
  source,
  index,
  caption,
  scrollable = false,
}: {
  name: string;
  source: string;
  scrollable?: boolean;
  index: number;
  caption: string;
}) {
  return (
    <Figure index={index} caption={caption} style="listing">
      <div className="snippet-plate">
        <div>
          <span>{name}</span>
          <Copy value={source} short />
        </div>
        <pre
          className="code-scroll"
          role={scrollable ? 'region' : undefined}
          tabIndex={scrollable ? 0 : undefined}
          aria-label={scrollable ? name : undefined}
        >
          <code>
            {source.split(token).map((part, i) =>
              i % 2 === 0 ? (
                part
              ) : (
                <span
                  key={i}
                  className={
                    'ink-' +
                    (/^['"]/.test(part)
                      ? 'string'
                      : /^\d/.test(part)
                        ? 'number'
                        : part.startsWith('#')
                          ? 'comment'
                          : 'keyword')
                  }
                >
                  {part}
                </span>
              )
            )}
          </code>
        </pre>
      </div>
    </Figure>
  );
}

type Cell = string | number | ReactNode;
export function Grid({ columns, rows, name }: { columns: string[]; rows: Cell[][]; name: string }) {
  return (
    <table className="ledger" aria-label={name}>
      <thead>
        <tr>
          {columns.map((c, i) => (
            <th scope="col" key={i}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={j}>{cell}</td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function Journey({ items, label }: { items: [string, string][]; label: string }) {
  return (
    <ol className="thread-flow" aria-label={label}>
      {items.map(([title, body], i) => (
        <li key={title}>
          <span className="thread-pin">{String(i + 1).padStart(2, '0')}</span>
          <b>{title}</b>
          <span>{body}</span>
        </li>
      ))}
    </ol>
  );
}
