import { Link, useSite } from '../core/nav';
import { Resume } from '../core/Shell';
import { Icon } from '../core/icon';
import { engagements, profileSnapshot } from '../content/practice';
import { experience } from '../content/experience';
import '../style/capabilities.css';

export function Capabilities() {
  const { t, lang, tick } = useSite();
  return (
    <section
      id="capabilities"
      className="practice-section capabilities frame"
      aria-labelledby="capability-title"
    >
      <div className="running-head">
        <h2 className="section-title" id="capability-title">
          {t('能力、技术栈与合作方式', 'Capabilities & how we can work together')}
          <span className="arrival" aria-hidden="true" />
        </h2>
        {lang === 'zh' && (
          <span className="running-en mono" aria-hidden="true">
            CAPABILITIES &amp; ENGAGEMENTS
          </span>
        )}
        <span className="hair-rule" aria-hidden="true" />
        <p>
          {t(
            '先和实际用系统的人走一遍流程，再决定哪一步值得做成工具。',
            'I walk through the work with the people doing it before deciding which step needs a tool.'
          )}
        </p>
      </div>

      <div id="about" className="profile-bar">
        <p className="profile-bio">{profileSnapshot.bio[lang]}</p>
        <div className="profile-meta-row">
          <div className="stack-pills" aria-label={t('核心技术栈', 'Core stack')}>
            {profileSnapshot.stack.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
          <Resume />
        </div>
      </div>

      <div className="engage-grid">
        {engagements.map((item) => (
          <article key={item.id} id={'help-' + item.id} className="engage-card">
            <div className="engage-head">
              <span className="mono">{item.index}</span>
              <span className="engage-cadence">{item.cadence[lang]}</span>
            </div>
            <h3>{item.title[lang]}</h3>
            <p className="engage-fit">
              <strong>{t('适合谁：', 'Best for: ')}</strong>
              {item.fit[lang]}
            </p>
            <p className="engage-deliver">
              <strong>{t('交付物：', 'Deliverable: ')}</strong>
              {item.deliverable[lang]}
            </p>
            <div className="engage-cases">
              {item.cases.map(({ id, label }) => {
                const { story, entry } = experience(id);
                const path = story?.path ?? { section: 'record-' + id };
                return (
                  <Link
                    key={id}
                    {...path}
                    id={'from-' + item.id + '-' + id}
                    onPointerEnter={() => tick('touch')}
                  >
                    {label?.[lang] ?? story?.name[lang] ?? entry?.name[lang]}
                    <Icon name="upRight" size={14} />
                  </Link>
                );
              })}
            </div>
          </article>
        ))}
      </div>

      <div className="boundary-note">
        <span>{profileSnapshot.boundary[lang]}</span>
        <Link section="contact" className="boundary-link" onPointerEnter={() => tick('touch')}>
          {t('直接联系我', 'Get in touch')}
          <Icon name="upRight" size={14} />
        </Link>
      </div>
    </section>
  );
}
