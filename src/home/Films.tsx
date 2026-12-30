import { useEffect, useState, useRef, type PointerEvent } from 'react';
import { asset, useSite } from '../core/nav';
import { Icon, Magnet } from '../core/icon';
import { films, stamp } from '../content/films';
import { clamp } from '../core/animation';
import '../style/films.css';

export function Films() {
  const { t, lang, motion, tick, openMedia } = useSite();
  const [index, select] = useState(0);
  const film = films[index];
  const roll = useRef<HTMLButtonElement>(null),
    stampRef = useRef<HTMLSpanElement>(null);
  const selected = film.file;
  useEffect(() => {
    const button = roll.current!;
    const panel = button.closest<HTMLElement>('.screening')!;
    function parallax() {
      const r = button.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        const d = clamp((innerHeight - r.top) / (innerHeight + r.height));
        panel.style.setProperty('--angle', String(d - 0.5));
      }
    }
    if (!motion) {
      panel.style.removeProperty('--angle');
      return;
    }
    window.addEventListener('scroll', parallax, { passive: true });
    parallax();
    return () => window.removeEventListener('scroll', parallax);
  }, [motion]);
  function hover(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'mouse' || !motion) return;
    const b = e.currentTarget,
      r = b.getBoundingClientRect();
    const k = clamp((e.clientX - r.left) / r.width);
    const j = Math.min(23, Math.floor(k * 24));
    const preview = b.querySelector<HTMLDivElement>('.filmstrip')!;
    const url = asset('media/' + selected + '-strip.webp');
    if (preview.dataset.file !== selected) {
      preview.style.backgroundImage = 'url(' + url + ')';
      preview.dataset.file = selected;
    }
    preview.style.backgroundPosition = (j % 6) * 20 + '% ' + (Math.floor(j / 6) / 3) * 100 + '%';
    b.style.setProperty('--played', k * 100 + '%');
    stampRef.current!.textContent = stamp(Math.min(film.length - 1, film.length * k));
    b.classList.add('scrubbing');
  }
  function change(i: number) {
    if (index !== i) {
      tick('touch');
      select(i);
    }
  }
  return (
    <section id="films" className="screening" aria-labelledby="screening-title">
      <div className="colour-spill" aria-hidden="true">
        <img alt="" key={index} loading="lazy" src={asset('media/' + selected + '-film.webp')} />
      </div>
      <div className="frame">
        <div className="screening-title">
          <h2 id="screening-title">{t('放映室', 'Screenings')}</h2>
          <div className="recording">
            <svg width="106" height="40" aria-hidden="true" viewBox="0 0 106 40">
              {Array.from({ length: 35 }, (_, i) => {
                const h = 2 + Math.pow(Math.abs(Math.cos(i * 0.97) * Math.sin(i * 0.23)), 0.9) * 16;
                return (
                  <path
                    key={i}
                    stroke="currentColor"
                    strokeWidth="1.4"
                    d={'M' + (1 + i * 3) + ' ' + (20 - h) + 'v' + 2 * h}
                  />
                );
              })}
            </svg>
            <span className="mono">{String(films.length).padStart(2, '0')}</span>
            {t('部短片', 'films')}
          </div>
        </div>
        <div className="projection">
          <div className="film-left">
            <button
              className="film-screen"
              id="screen"
              ref={roll}
              aria-label={t('播放', 'Play ') + film.title[lang]}
              onClick={() => openMedia({ film: film.id })}
              onPointerMove={hover}
              onPointerLeave={(e) => e.currentTarget.classList.remove('scrubbing')}
            >
              <img
                key={index}
                className="film-still"
                src={asset('media/' + selected + '-film.webp')}
                alt=""
                loading="lazy"
                draggable="false"
              />
              <div className="filmstrip" key={'roll-' + index} />
              <span className="film-hit">
                <Magnet amt={15}>
                  <Icon name="play" size={37} />
                </Magnet>
              </span>
              <div className="film-position" aria-hidden="true">
                <span ref={stampRef} className="mono">
                  00:00
                </span>
                <i />
              </div>
            </button>
            <p className="screening-desc" key={film.id}>
              {film.teaser[lang]}
            </p>
          </div>
          <div className="programme">
            {films.map((item, i) => (
              <button
                className={'programme-item ' + (i === index ? 'showing' : '')}
                onClick={() => {
                  change(i);
                  openMedia({ film: item.id });
                }}
                onFocus={() => change(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') change(i);
                }}
                key={item.id}
              >
                <span className="sr-only">{t('播放', 'Play ')}</span>
                <span className="programme-cue" aria-hidden="true">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <Icon name="play" size={19} />
                </span>
                <span className="programme-name">{item.title[lang]}</span>
                <span className="duration">{stamp(item.length)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
