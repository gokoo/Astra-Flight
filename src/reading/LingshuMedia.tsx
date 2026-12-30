import { useRef, type PointerEvent } from 'react';
import { asset, useSite } from '../core/nav';
import { Icon } from '../core/icon';
import { seen, stamp } from '../content/films';
import { ihrGuide } from '../content/ihrGuide';
import '../style/lingshu-media.css';

export function LingshuMedia() {
  const { lang, t, motion, openMedia } = useSite();
  const counter = useRef<HTMLSpanElement>(null);

  function preview(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'mouse' || !motion) return;
    const card = e.currentTarget;
    const bounds = card.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    const frame = Math.min(23, Math.floor(fraction * 24));
    const strip = card.querySelector<HTMLElement>('.seen-frames')!;
    if (!strip.style.backgroundImage) {
      strip.style.backgroundImage = 'url(' + asset('media/' + seen.file + '-strip.webp') + ')';
    }
    strip.style.backgroundPosition = (frame % 6) * 20 + '% ' + Math.floor(frame / 6) * 100 / 3 + '%';
    card.style.setProperty('--position', String(fraction));
    card.classList.add('previewing');
    counter.current!.textContent = stamp(Math.min(seen.length - 1, fraction * seen.length));
  }
  function reset(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.classList.remove('previewing');
    counter.current!.textContent = stamp(seen.length);
  }
  return (
    <section id="ihr-media" className="ihr-media" data-reading-anchor
      aria-label={t('灵枢宣传片与产品手册', 'Lingshu film and brochure')}>
      <button type="button" className="seen-film" onPointerMove={preview} onPointerLeave={reset}
        onPointerCancel={reset} onClick={() => openMedia({ film: seen.id })}
        aria-label={t('播放宣传片《被看见》，1 分钟', 'Play Seen, a one-minute film')}>
        <span className="seen-frame">
          <img alt="" width="1600" height="900" src={asset('media/' + seen.file + '-film.webp')} />
          <span className="seen-frames" aria-hidden="true" />
          <span className="seen-start"><Icon name="play" size={24} /></span>
        </span>
        <span className="ihr-legend">
          <b>{t('宣传片《被看见》', 'Seen · Brand film')}</b>
          <span className="mono" ref={counter}>{stamp(seen.length)}</span>
        </span>
      </button>
      <div className="ihr-book">
        <button type="button" className="guide-open" aria-label={t('翻阅产品手册，共 8 页', 'Read the 8-page brochure in Chinese')}
          onClick={() => openMedia({ brochure: true })}>
          <span className="guide-fan" aria-hidden="true">
            {[1, 2, 0].map(i => <img key={i} alt="" width="360" height="733"
              src={asset(ihrGuide.shots[i].thumb)} draggable={false} />)}
          </span>
          <span className="ihr-legend">
            <b>{t('产品手册', 'Brochure')}</b>
            <span>{t('8 页', '8 pp. · Chinese')}</span>
          </span>
        </button>
        <a className="guide-save" href={asset(ihrGuide.pdf)}
          aria-label={t('下载产品手册 PDF', 'Download brochure PDF in Chinese')}
          download={lang === 'zh' ? '灵枢iHR-产品手册.pdf' : 'Lingshu-iHR-ZH.pdf'}>
          PDF <Icon name="download" size={15} />
        </a>
      </div>
    </section>
  );
}
