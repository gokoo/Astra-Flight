import {
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent,
} from 'react';
import { useSite, asset, Link, type MediaView, type FilmId } from './nav';
import { Icon } from './icon';
import { Finder } from './Finder';
import { films, stamp } from '../content/films';
import { products } from '../content/screens';
import { ihrGuide } from '../content/ihrGuide';
import { AlbumSelect, ScreenReader } from './ScreenReader';
import '../style/media.css';

function FilmViewer({ id }: { id: FilmId }) {
  const { t, lang, openMedia } = useSite();
  const idx = films.findIndex((item) => item.id === id);
  const film = films[idx],
    upNext = films[(idx + 1) % films.length];
  const video = useRef<HTMLVideoElement>(null);
  const english = useRef<HTMLTrackElement>(null);
  const [error, report] = useState(false);
  useEffect(() => {
    const player = video.current!;
    // The video is the only audible source in this dialog. Leave its volume under user control.
    void player.play().catch(() => {});
    return () => {
      player.pause();
    };
  }, []);
  return (
    <div className="feature-player">
      <div className="player-cap">
        <h2 id="media-label">{film.title[lang]}</h2>
        <span className="duration">{stamp(film.length)}</span>
      </div>
      <video
        controls
        ref={video}
        playsInline
        autoPlay
        preload="auto"
        onLoadedMetadata={() => {
          // WebKit resets track modes during media selection, even with the default attribute.
          if (lang === 'en' && english.current) english.current.track.mode = 'showing';
        }}
        onError={() => report(true)}
        poster={asset('media/' + film.file + '-film.webp')}
        src={asset('media/' + film.file + '.mp4')}
        aria-label={film.title[lang]}
      >
        <track
          kind="captions"
          srcLang="zh"
          label="中文"
          src={asset('media/' + film.id + '-zh.vtt')}
        />
        <track
          kind="captions"
          ref={english}
          srcLang="en"
          default={lang === 'en'}
          label="English"
          src={asset('media/' + film.id + '-en.vtt')}
        />
      </video>
      {error && (
        <p role="alert">
          {t(
            '视频没有载入。可以下载后播放。',
            'The video could not load. You can download a copy.'
          )}
        </p>
      )}
      <div className="player-foot">
        {film.work && (
          <Link work={film.work}>
            {t('查看项目', 'View project')}
            <Icon name="upRight" size={15} />
          </Link>
        )}
        <a href={asset('media/' + film.file + '.mp4')} download>
          {t('下载影片', 'Save film')} <Icon name="download" size={15} />
        </a>
        <button onClick={() => openMedia({ film: upNext.id })} title={upNext.title[lang]}>
          {film.id === 'seen' ? t('产品实录', 'Walkthrough') : t('下一部', 'Next film')}
          <Icon name="right" size={16} />
        </button>
      </div>
    </div>
  );
}

function GalleryViewer({ view, product }: { view: Extract<MediaView, { gallery: unknown }>; product?: string }) {
  const { t, lang, tick, motion, openMedia } = useSite();
  const { gallery } = view,
    count = gallery.length;
  const [index, choose] = useState(view.index),
    [zoom, zoomIn] = useState(false);
  const origin = useRef<[number, number] | null>(null),
    stage = useRef<HTMLDivElement>(null);
  const shot = gallery[index];
  const source = product ? products[product].shots[index] : undefined;
  const report = source?.report || source?.reference;
  const focus = useRef([0.5, 0.5]);
  const image = useRef<HTMLImageElement>(null);
  const gesture = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    didMove: boolean;
  } | null>(null);
  const ignoreClick = useRef(false);
  useLayoutEffect(() => {
    const box = stage.current!,
      im = image.current!,
      paper = im.parentElement!;
    let frame = 0,
      lastWidth = 0,
      lastHeight = 0,
      animation: Animation | undefined;
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box;
      if (!im.naturalWidth || !w || !h) return;
      if (lastWidth === w && lastHeight === h) return;
      const scale = Math.min(w / im.naturalWidth, h / im.naturalHeight);
      const baseZoom = Math.max(1.65, Math.min(3.9, 1 / scale));
      const fullRow = h / (im.naturalHeight * scale);
      // On wide tables keep labels and data on screen together while panning columns.
      const ratio = zoom ? (fullRow >= 1.45 ? Math.min(fullRow, baseZoom) : baseZoom) : 1;
      const fullWidth = Math.max(w, im.naturalWidth * scale * ratio);
      const fullHeight = Math.max(h, im.naturalHeight * scale * ratio);
      paper.style.width = fullWidth + 'px';
      paper.style.height = fullHeight + 'px';
      const [fx, fy] = focus.current;
      box.scrollTo({ left: fx * (fullWidth - w), top: fy * (fullHeight - h), behavior: 'instant' });
      if (zoom && !lastWidth && motion) {
        animation = im.animate(
          [
            {
              transform: 'scale(' + 1 / ratio + ')',
              transformOrigin: fx * 100 + '% ' + fy * 100 + '%',
            },
            { transform: 'scale(1)', transformOrigin: fx * 100 + '% ' + fy * 100 + '%' },
          ],
          { duration: 370, easing: 'cubic-bezier(.2,.83,.17,1)' }
        );
      }
      lastWidth = w;
      lastHeight = h;
    };
    const observe = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const wheel = (e: WheelEvent) => {
      if (
        !zoom ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.deltaX ||
        box.scrollHeight > box.clientHeight + 1 ||
        box.scrollWidth <= box.clientWidth
      )
        return;
      e.preventDefault();
      box.scrollLeft +=
        e.deltaY * (e.deltaMode === 1 ? 19 : e.deltaMode === 2 ? box.clientWidth : 1);
    };
    const observer = new ResizeObserver(observe);
    observer.observe(box);
    im.addEventListener('load', fit);
    box.addEventListener('wheel', wheel, { passive: false });
    fit();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      animation?.cancel();
      im.removeEventListener('load', fit);
      box.removeEventListener('wheel', wheel);
    };
  }, [shot.src, zoom, motion]);
  function beginPan(e: ReactPointerEvent<HTMLButtonElement>) {
    ignoreClick.current = false;
    if (!zoom || e.pointerType === 'touch' || e.button !== 0) return;
    const el = stage.current!;
    gesture.current = {
      x: e.clientX,
      y: e.clientY,
      left: el.scrollLeft,
      top: el.scrollTop,
      didMove: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pan(e: ReactPointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = start.x - e.clientX,
      dy = start.y - e.clientY;
    if (!start.didMove && Math.hypot(dx, dy) < 4) return;
    start.didMove = true;
    ignoreClick.current = true;
    stage.current!.scrollTo({ left: start.left + dx, top: start.top + dy, behavior: 'instant' });
  }
  function step(n: number) {
    if (count > 1) {
      choose((index + n + count) % count);
      zoomIn(false);
      tick();
    }
  }
  function start(e: TouchEvent) {
    if (e.touches.length !== 1 || zoom) {
      origin.current = null;
      return;
    }
    origin.current = [e.touches[0].screenX, e.touches[0].screenY];
  }
  function end(e: TouchEvent) {
    if (zoom || !origin.current) return;
    const a = e.changedTouches[0],
      dx = a.screenX - origin.current[0],
      dy = a.screenY - origin.current[1];
    if (Math.abs(dx) > Math.max(Math.abs(dy) * 1.5, 50)) step(-Math.sign(dx));
    origin.current = null;
  }
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement) return;
      if (zoom && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const val = (n: string, p: string) => (e.key === n ? -1 : e.key === p ? 1 : 0);
        stage.current?.scrollBy({
          left: val('ArrowLeft', 'ArrowRight') * 90,
          top: val('ArrowUp', 'ArrowDown') * 90,
          behavior: 'instant',
        });
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
      if (e.key === 'Escape' && zoom) {
        e.preventDefault();
        zoomIn(false);
      }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });
  function toggle(e?: ReactMouseEvent<HTMLButtonElement>) {
    if (ignoreClick.current && e?.detail) {
      ignoreClick.current = false;
      return;
    }
    const box = stage.current!.getBoundingClientRect();
    const unit = (n: number) => Math.max(0, Math.min(1, n));
    focus.current = e?.detail
      ? [unit((e.clientX - box.left) / box.width), unit((e.clientY - box.top) / box.height)]
      : [0.5, 0.5];
    zoomIn(!zoom);
  }
  const src = shot.src;
  return (
    <div className="still-viewer" style={product ? {
      '--image-fit': (94 * products[product].shots[index].height / products[product].shots[index].width) + 'vw',
    } as React.CSSProperties : undefined}>
      <div className="player-cap">
        {product && <AlbumSelect product={product} />}
        <h2 id="media-label">{shot.title[lang]}</h2>
        <span className="duration">
          {index + 1} / {count}
        </span>
      </div>
      <div
        ref={stage}
        className={'photo-stage ' + (zoom ? 'zoom-in' : '')}
        onTouchStart={start}
        onTouchEnd={end}
        onTouchCancel={() => (origin.current = null)}
      >
        <button
          className="zoom-picture"
          onPointerDown={beginPan}
          onPointerMove={pan}
          onLostPointerCapture={() => {
            gesture.current = null;
          }}
          onClick={toggle}
          aria-label={zoom ? t('还原大小', 'Fit to screen') : t('放大', 'Zoom in')}
        >
          <img ref={image} draggable={false} alt={shot.caption[lang]} src={asset(src)} key={src} />
        </button>
      </div>
      <div className="player-foot">
        <p aria-live="polite">{shot.caption[lang]}</p>
        <div className="photo-controls">
          {report && <button className="open-print" type="button" onClick={() => openMedia({ product: report, index: 0 })}>
            <Icon name="list" size={16} /> {t('读全文','Read report')}
          </button>}
          {product && !source?.report && <a className="report-download" href={asset(src)} aria-label={t('下载原图','Download original')}
              download={product + '-' + (index + 1) + '.' + src.split('.').pop()}>
            <Icon name="download" size={16} /> <span>{t('原图', 'Original')}</span>
          </a>}
          <button
            onClick={() => toggle()}
            aria-pressed={zoom}
            aria-label={zoom ? t('还原大小', 'Fit to screen') : t('放大', 'Zoom in')}
          >
            <Icon name={zoom ? 'resize' : 'expand'} size={19} />
          </button>
          {count > 1 && (
            <>
              <button onClick={() => step(-1)} aria-label={t('上一张', 'Previous image')}>
                <Icon name="left" size={20} />
              </button>
              <button onClick={() => step(1)} aria-label={t('下一张', 'Next image')}>
                <Icon name="right" size={20} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
function SystemViewer({ view }: { view: Extract<MediaView, { product: string }> }) {
  const item = products[view.product];
  if (item.reading) return <ScreenReader doc={item} />;
  return <GalleryViewer product={item.id} view={{
    index: view.index,
    gallery: item.shots.map(({ label, caption, src }) => ({ title: label, caption, src })),
  }} />;
}

function Modal({ view }: { view: Exclude<MediaView, { query: string }> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t, openMedia } = useSite();
  useLayoutEffect(() => {
    const dialog = ref.current!,
      returnTo = document.activeElement as HTMLElement,
      was = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    const video = dialog.querySelector('video');
    return () => {
      video?.pause();
      dialog.close();
      document.documentElement.style.overflow = was;
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, []);
  function close() {
    openMedia(null);
  }
  return (
    <dialog
      className="media-layer"
      ref={ref}
      aria-labelledby="media-label"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={'product' in view || 'brochure' in view ? 'theatre theatre-system' : 'theatre'}>
        <button className="exit circle" onClick={close} aria-label={t('关闭', 'Close')}>
          <Icon name="close" size={21} />
        </button>
        {'film' in view ? (
          <FilmViewer id={view.film} key={view.film} />
        ) : 'brochure' in view ? (
          <ScreenReader doc={ihrGuide} />
        ) : 'product' in view ? (
          <SystemViewer key={view.product} view={view} />
        ) : (
          <GalleryViewer view={view} />
        )}
      </div>
    </dialog>
  );
}
export function Media() {
  const { media, openMedia } = useSite();
  useLayoutEffect(() => {
    if (media) return;
    function find(e: KeyboardEvent) {
      if (e.repeat || e.defaultPrevented || e.isComposing || document.querySelector('.menu-on'))
        return;
      const current = e.target as HTMLElement;
      if (current.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(current.tagName)) return;
      if (
        (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) ||
        (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))
      ) {
        e.preventDefault();
        openMedia({ query: '' });
      }
    }
    window.addEventListener('keydown', find);
    return () => window.removeEventListener('keydown', find);
  }, [media, openMedia]);
  if (!media) return null;
  return 'query' in media ? <Finder initial={media.query} /> : <Modal view={media} />;
}
