import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { asset, useSite } from './nav';
import { Icon } from './icon';
import { products, pad } from '../content/screens';
import '../style/screens.css';

export function ScreenSeries({ id, pick }: { id: string; pick?: number[] }) {
  const { t, lang, openMedia, motion, tick } = useSite();
  const { name, shots: allShots, pair } = products[id];
  const order = pick?.length ? pick.filter((n) => n >= 0 && n < allShots.length) : allShots.map((_, n) => n);
  const shots = order.map((n) => allShots[n]);
  const [index, set] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<[number, number] | null>(null);
  const current = shots[index];
  const rawIndex = order[index];
  const count = shots.length;
  const totalCount = allShots.length;
  const step = (next: number) => {
    const value = (next + count) % count;
    if (value !== index) {
      tick('paper');
      set(value);
    }
  };
  useEffect(() => {
    const rail = strip.current;
    if (!rail) return;
    const selected = rail.children[index] as HTMLElement;
    if (!selected) return;
    const target = selected.offsetLeft - (rail.clientWidth - selected.offsetWidth) / 2;
    rail.scrollTo({ left: target, behavior: motion ? 'smooth' : 'instant' });
  }, [motion, index]);
  function onKey(e: KeyboardEvent) {
    const forward = e.key === 'ArrowRight';
    if ((!forward && e.key !== 'ArrowLeft') || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const next = (index + (forward ? 1 : -1) + count) % count;
    step(next);
    if (strip.current?.contains(e.target as HTMLElement)) {
      (strip.current.children[next] as HTMLElement).focus({ preventScroll: true });
    }
  }
  function swipe(e: TouchEvent) {
    const origin = start.current;
    start.current = null;
    if (!origin || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - origin[0];
    const dy = e.changedTouches[0].clientY - origin[1];
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.7)) step(index - Math.sign(dx));
  }
  const pairPositions = pair?.map((raw) => order.indexOf(raw)).filter((pos) => pos >= 0);
  return (
    <div className="screens" data-series={id} role="group"
      aria-label={name[lang] + t('系统实拍', ' screenshots')} onKeyDown={onKey}>
      <button type="button" className="screen-print"
        onTouchStart={(e) => {
          start.current = e.touches.length === 1
            ? [e.touches[0].clientX, e.touches[0].clientY] : null;
        }}
        onTouchEnd={swipe} onTouchCancel={() => (start.current = null)}
        aria-label={(current.report ? t('读完整报告', 'Read in full · ') : t('全屏查看', 'Open full screen · ')) + current.label[lang]}
        onClick={() => openMedia(current.report ? { product: current.report, index: 0 } : { product: id, index: rawIndex })}>
        <img key={current.src} width={current.width} height={current.height}
          draggable={false} src={asset(current.preview)}
          decoding="async" loading={index === 0 ? 'lazy' : 'eager'}
          alt={name[lang] + ' · ' + current.label[lang]} />
        <span className="screen-open"><Icon name="expand" size={17} /></span>
      </button>
      {count > 1 && (
        <div className="screen-rail">
          <div className="screen-strip" ref={strip}>
            {shots.map((s, n) => (
              <button type="button" key={s.src} title={s.label[lang]}
                aria-pressed={n === index} tabIndex={n === index ? 0 : -1}
                aria-label={pad(n + 1) + ' · ' + s.label[lang]} onClick={() => step(n)}>
                <img alt="" src={asset(s.thumb)} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
          <span className="screen-steps">
            <button type="button" aria-label={t('上一张', 'Previous image')} onClick={() => step(index - 1)}>
              <Icon name="left" size={17} />
            </button>
            <button type="button" aria-label={t('下一张', 'Next image')} onClick={() => step(index + 1)}>
              <Icon name="right" size={17} />
            </button>
          </span>
        </div>
      )}
      <div className="screen-detail" aria-live="polite" aria-atomic="true">
        <span className="screen-number mono">{pad(index + 1)} / {pad(count)}</span>
        <p><strong>{current.label[lang]}</strong>{current.caption[lang]}</p>
        {totalCount > count && (
          <button
            type="button"
            className="screen-all mono"
            onClick={() => openMedia({ product: id, index: rawIndex })}
          >
            {t('全集 ' + totalCount + ' 张', 'All ' + totalCount)}
            <Icon name="expand" size={13} />
          </button>
        )}
      </div>
      {!!pairPositions?.length && <div className="screen-pair" role="group"
        aria-label={t('查看关键步骤', 'See key steps')}>
        {pairPositions.map((pos, i) => (
          <button key={pos} type="button" aria-pressed={index === pos} onClick={() => step(pos)}>
            {i > 0 && <Icon name="right" size={15} />}
            {shots[pos].label[lang]}
          </button>
        ))}
      </div>}
    </div>
  );
}

export function ReportLinks({ id, anchorIds = false }: { id: string; anchorIds?: boolean }) {
  const { openMedia, lang, t } = useSite();
  const refs = id === 'interview-agent' ? ['judge', 'feedback', 'post'] :
    id === 'score' ? ['signed'] : id === 'ihr' ? ['talent-report'] : [];
  const available = refs.filter((key) => products[key]?.reading);
  if (!available.length) return null;
  return (
    <div className="report-links">
      {available.map((key) => {
        const doc = products[key];
        return (
          <button
            type="button"
            id={anchorIds ? 'record-' + key : undefined}
            key={key}
            onClick={() => openMedia({ product: key, index: 0 })}
          >
            <Icon name="list" size={15} />
            {doc.name[lang]}
            {doc.shots.length > 1 && <span className="mono">{doc.shots.length + t(' 页', ' pp.')}</span>}
          </button>
        );
      })}
    </div>
  );
}
