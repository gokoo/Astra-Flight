import type { ReactNode } from 'react';
import { experience } from '../content/experience';
import { seen, stamp } from '../content/films';
import { Link, useSite } from './nav';
import { track } from './pulse';
import { Icon } from './icon';
import '../style/experience.css';

// If a release is unavailable the existing story and film still stand on their own.
export function Experience({
  id,
  filmFirst,
  showPressKit,
  children,
}: {
  id: string;
  filmFirst?: boolean;
  showPressKit?: boolean;
  children?: ReactNode;
}) {
  const { t, lang, openMedia, tick } = useSite();
  const { release, film: walkthrough } = experience(id);
  const film = showPressKit ? seen : walkthrough;
  if (!release && !film && !children) return null;
  const preferFilm = (filmFirst ?? release?.kind === 'demo') && !!film;
  const filmNode = film && (
    <button
      className={preferFilm && id !== 'ihr' ? 'experience-primary experience-film' : 'experience-film'}
      onClick={() => openMedia({ film: film.id })}
    >
      <Icon name="play" size={15} />
      {showPressKit ? t('宣传片', 'Brand film') : id === 'ihr' ? t('产品实录', 'Walkthrough') : t('看短片', 'Watch film')}
      <span className="mono">{stamp(film.length)}</span>
    </button>
  );
  const releaseNode = release && (
    <a
      className={preferFilm ? 'visit-project visit-secondary' : 'visit-project'}
      href={release.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        tick('paper');
        track('demo_action', id, '体验外部产品 · ' + release.label.zh);
      }}
    >
      {release.label[lang]} <Icon name="upRight" size={15} />
    </a>
  );
  return (
    <div className={'project-actions' + (id === 'ihr' ? ' ihr-actions' : '')}>
      {id === 'ihr' && (
        <Link
          work="ihr-analysis"
          className="experience-primary explore-data"
          onClick={() => {
            tick('lift');
            track('demo_action', 'ihr-analysis', '进入灵枢交互分析 Demo');
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 22 16" width="20" height="15" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M1 3C11 3 11 13 21 13M1 13C11 13 11 3 21 3M1 8H21" />
            <path d="M1 1V15M21 1V15" />
          </svg>
          {t('交互分析', 'Explore data')}
        </Link>
      )}
      {preferFilm ? (
        <>
          {filmNode}
          {releaseNode}
        </>
      ) : (
        <>
          {releaseNode}
          {filmNode}
        </>
      )}
      {showPressKit && (
        <button className="experience-guide" onClick={() => openMedia({ brochure: true })}>
          <Icon name="book" size={16} />
          {t('产品手册', 'Brochure')}
        </button>
      )}
      {release?.support && (
        <a href={release.support[lang]} target="_blank" rel="noopener noreferrer">
          {t('产品支持', 'App support')} <Icon name="upRight" size={14} />
        </a>
      )}
      {children}
    </div>
  );
}
