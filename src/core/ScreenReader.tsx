import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { asset, Link, useSite } from './nav';
import { ihrGuide } from '../content/ihrGuide';
import { products, documents, type Product } from '../content/screens';
import { Icon } from './icon';

export function AlbumSelect({ product }: { product: string }) {
  const { lang, openMedia, t } = useSite();
  return (
    <label className="album-select">
      <span>{products[product].name[lang]}</span>
      <Icon name="down" size={14} />
      <select aria-label={t('切换产品或报告', 'Choose product or report')} value={product}
        onChange={(e) => openMedia({ product: e.currentTarget.value, index: 0 })}>
        <optgroup label={t('产品界面', 'Products')}>
          {Object.values(products).filter((item) => !item.reading).map((item) => (
            <option key={item.id} value={item.id}>{item.name[lang]} · {item.shots.length}</option>
          ))}
        </optgroup>
        <optgroup label={t('完整报告', 'Reports')}>
          {documents.map((item) => (
            <option key={item.id} value={item.id}>{item.name[lang]}</option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}

export function ScreenReader({ doc }: { doc: Product }) {
  const { lang, t, openMedia } = useSite();
  const column = useRef<HTMLDivElement>(null);
  const [zoom, changeZoom] = useState(false);
  const [page, setPage] = useState(0);
  const guide = doc === ihrGuide;
  const collection = documents.filter((item) => item.collection === doc.collection);
  const next = collection.length ? collection[(collection.indexOf(doc) + 1) % collection.length] : doc;
  const anchor = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  useLayoutEffect(() => {
    const pos = anchor.current;
    const view = column.current;
    if (view && pos) {
      view.scrollTo({
        top: pos.y * view.scrollHeight - pos.py,
        left: pos.x * view.scrollWidth - pos.px,
        behavior: 'instant',
      });
      anchor.current = null;
    }
  }, [zoom]);
  function zoomAt(e?: MouseEvent) {
    const view = column.current!;
    const bounds = view.getBoundingClientRect();
    const px = e?.detail ? e.clientX - bounds.left : view.clientWidth / 2;
    const py = e?.detail ? e.clientY - bounds.top : view.clientHeight / 2;
    const x = (px + view.scrollLeft) / view.scrollWidth;
    const y = (py + view.scrollTop) / view.scrollHeight;
    anchor.current = { x, y, px, py };
    changeZoom(!zoom);
  }
  function goTo(pageNumber: number) {
    const view = column.current!;
    const leaf = view.querySelectorAll('img')[pageNumber];
    if (!leaf) return;
    const bounds = leaf.getBoundingClientRect();
    const top = view.scrollTop + bounds.top - view.getBoundingClientRect().top;
    const center = top - Math.max(0, (view.clientHeight - bounds.height) / 2);
    const end = pageNumber === doc.shots.length - 1 && bounds.height < view.clientHeight;
    setPage(pageNumber);
    view.scrollTo({
      top: end ? view.scrollHeight : center,
      left: 0, behavior: 'instant',
    });
  }
  useEffect(() => {
    if (!guide || zoom) return;
    function turn(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const delta = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (!delta) return;
      e.preventDefault();
      goTo(page + delta);
    }
    document.addEventListener('keydown', turn);
    return () => document.removeEventListener('keydown', turn);
  }, [guide, page, zoom, doc]);

  function onScroll() {
    const view = column.current!;
    if (doc.shots.length < 2) return;
    if (view.scrollTop + view.clientHeight >= view.scrollHeight - 2) {
      setPage(doc.shots.length - 1);
      return;
    }
    const middle = view.getBoundingClientRect().top + view.clientHeight / 2;
    const pages = Array.from(view.querySelectorAll('img'));
    const active = pages.findIndex((im) => im.getBoundingClientRect().bottom >= middle);
    if (active >= 0) setPage(active);
  }
  return (
    <div className={guide ? 'report-reader guide-reader' : 'report-reader'}>
      <div className="player-cap">
        {!guide && <AlbumSelect product={doc.id} />}
        <h2 id="media-label">{guide ? doc.name[lang] : t('完整报告', 'Full report')}</h2>
        <span className="duration">{page + 1} / {doc.shots.length}</span>
      </div>
      {guide && !zoom && (
        <nav className="guide-chapters" aria-label={t('手册目录', 'Brochure contents')}>
          {doc.shots.map((shot, i) => (
            <button key={shot.src} aria-current={i === page ? 'page' : undefined}
              onClick={() => goTo(i)}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              {shot.label[lang]}
            </button>
          ))}
        </nav>
      )}
      <div tabIndex={0} ref={column} onScroll={onScroll}
        className={'report-scroll' + (zoom ? ' is-enlarged' : '')}
        role="region" aria-label={doc.name[lang]}>
        {doc.shots.map((shot, i) => {
          const sheet = (
            <button type="button" className={guide ? 'guide-leaf' : 'report-sheet'} key={shot.src} onClick={zoomAt}
              aria-label={shot.label[lang] + ' · ' + (zoom ? t('还原', 'Fit width') : t('放大', 'Zoom in'))}>
              <img alt={shot.caption[lang]} src={asset(shot.src)} width={shot.width} height={shot.height}
                draggable={false} decoding="async" loading={guide && i > 1 ? 'lazy' : undefined} />
            </button>
          );
          if (!guide) return sheet;
          return (
            <div className="report-sheet" key={shot.src}>
              {sheet}
              {(i === 0 || i === doc.shots.length - 1) && (
                <Link className="guide-signature" work="ihr" aria-label={t('灵枢案例', 'Lingshu case study')} />
              )}
              {i === doc.shots.length - 1 && <>
                <Link className="guide-demo" work="ihr-analysis" aria-label={t('灵枢交互分析', 'Explore the data')} />
                <Link className="guide-contact" section="contact" aria-label={t('联系张翼飞', 'Contact Yifei')} />
              </>}
            </div>
          );
        })}
      </div>
      <div className="player-foot">
        <p aria-live="polite">{doc.shots[page].caption[lang]}</p>
        <div className="photo-controls">
          {doc.shots.length === 1 && <a className="report-original" href={asset(doc.shots[0].src)}
            download={doc.name[lang] + '.' + doc.shots[0].src.split('.').pop()}>
            <Icon name="download" size={16} />{t('长图','Image')}
          </a>}
          {doc.workbook && <a className="report-download" href={asset(doc.workbook)} download>
            <Icon name="download" size={16} />Excel
          </a>}
          {doc.pdf && <a className="report-download" href={asset(doc.pdf)} download>
            <Icon name="download" size={16} />PDF
          </a>}
          {doc.shots.length > 1 && <>
            <button disabled={page === 0} aria-label={t('上一页', 'Previous page')}
              onClick={() => goTo(page - 1)}>
              <Icon name="left" size={16} />
            </button>
            <button disabled={page + 1 === doc.shots.length} aria-label={t('下一页', 'Next page')}
              onClick={() => goTo(page + 1)}>
              <Icon name="right" size={16} />
            </button>
          </>}
          <button aria-label={zoom ? t('还原', 'Fit width') : t('放大', 'Zoom in')}
            aria-pressed={zoom} onClick={() => zoomAt()}>
            <Icon name={zoom ? 'resize' : 'expand'} size={17} />
          </button>
          {next !== doc && doc.shots.length === 1 && <button aria-label={t('下一份报告', 'Next report')} title={next.name[lang]}
            onClick={() => openMedia({ product: next.id, index: 0 })}>
            <Icon name="right" size={18} />
          </button>}
        </div>
      </div>
    </div>
  );
}
