import { useEffect, useRef, type CSSProperties } from 'react';
import { useSite, asset } from '../core/nav';
import audit from './figures/audit.json';
import type { Story } from '../content/issue';
import { Icon } from '../core/icon';
import { clamp } from '../core/animation';

export function AuditPrint() {
  const { t } = useSite();
  return (
    <div
      className="audit-print"
      role="img"
      aria-label={t(
        '三组各三十个标记。按自报断言、按句、再按逗号切分，各有 30、21、17 题通过。',
        'Three grids of thirty. Declared claims, sentences and comma splits yield 30, 21 and 17 passes.'
      )}
    >
      <div aria-hidden="true" className="press-heading">
        <span>FIG. 01</span>
        <span>n = 30</span>
      </div>
      <div className="proof-columns" aria-hidden="true">
        {[audit.declared, audit.sentence, audit.comma].map((set, i) => (
          <div key={i} className="proof-set">
            <strong>{set.reduce((x, y) => x + y, 0)}</strong>
            <i>
              {[t('断言清单', 'Claims'), t('正文切句', 'Sentences'), t('加切逗号', 'Commas')][i]}
            </i>
            <ul>
              {set.map((v, n) => (
                <li
                  key={n}
                  className={v ? 'filled' : 'cut'}
                  style={
                    {
                      '--delay': (i * 7 + (n % 5) * 1.52 + Math.floor(n / 5)) * 13 + 'ms',
                    } as CSSProperties
                  }
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Plate({
  story,
  hero = false,
  focus = false,
}: {
  story: Story;
  hero?: boolean;
  focus?: boolean;
}) {
  const { motion } = useSite(),
    node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = node.current!;
    if (!motion || hero) return;
    let handle = 0;
    const paint = () => {
      const box = el.getBoundingClientRect();
      const y = clamp(
        (innerHeight * 0.5 - box.top - box.height * 0.5) / (innerHeight * 0.5 + box.height * 0.5),
        -1,
        1
      );
      el.style.setProperty('--movement', (y * 3.45).toFixed(3) + '%');
      handle = 0;
    };
    const scroll = () => {
      if (!handle) handle = requestAnimationFrame(paint);
    };
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        scroll();
        window.addEventListener('scroll', scroll, { passive: true });
      } else window.removeEventListener('scroll', scroll);
    });
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(handle);
      window.removeEventListener('scroll', scroll);
      el.style.removeProperty('--movement');
    };
  }, [motion, hero]);
  const src = story.cover;
  return (
    <div
      ref={node}
      className={
        'edition-plate plate-' +
        story.id +
        (focus ? ' print-roll' : '') +
        (hero ? ' is-jacket' : '')
      }
      aria-hidden="true"
      onPointerMove={(e) => {
        if (!motion || hero || e.pointerType !== 'mouse') return;
        const rect = e.currentTarget.getBoundingClientRect();
        node.current!.style.setProperty(
          '--px',
          ((e.clientX - rect.left) / rect.width - 0.5) * -4 + '%'
        );
        node.current!.style.setProperty(
          '--py',
          ((e.clientY - rect.top) / rect.height - 0.5) * -4 + '%'
        );
      }}
    >
      {src ? (
        <div className="print" aria-hidden="false" id={focus ? 'print-ihr' : undefined}>
          <img
            width={2400}
            height={1350}
            src={asset('art/' + src + '-cover.webp')}
            srcSet={
              asset('art/' + src + '-s.webp') +
              ' 1080w, ' +
              asset('art/' + src + '-cover.webp') +
              ' 2400w'
            }
            sizes={
              hero || focus ? '(max-width: 940px) 100vw, 56vw' : '(max-width: 720px) 100vw, 35vw'
            }
            loading={hero || focus ? 'eager' : 'lazy'}
            decoding="async"
            alt=""
          />
        </div>
      ) : story.id === 'audit' ? (
        <AuditPrint />
      ) : (
        <Schematic id={story.id} />
      )}
      {!hero && (
        <span className="plate-arrow">
          <Icon name="upRight" size={23} />
        </span>
      )}
    </div>
  );
}

// Small, engraved title figures correspond to the type of problem in each article.
export function Schematic({ id }: { id: string }) {
  return (
    <svg
      className={'engraving engraving-' + id}
      viewBox="0 0 480 300"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {id === 'workload' ? (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle
                cx="240"
                cy="150"
                r={125 - 30 * i}
                strokeWidth={1.6}
                strokeDasharray={i === 1 ? '7 6' : undefined}
              />
              {i < 2 && (
                <circle
                  cx="240"
                  cy="150"
                  r={125 - i * 60}
                  stroke={i === 1 ? '#ff4516' : 'currentColor'}
                  strokeWidth={18}
                  pathLength={100}
                  transform="rotate(-90 240 150)"
                  strokeDasharray={i === 0 ? '20 80' : '80 20'}
                />
              )}
            </g>
          ))}
          <path d="M48 150H432 M240 4V296" strokeWidth={1.6} />
          <circle cx="240" cy="150" r="13" fill="#f74716" stroke="none" />
        </g>
      ) : id === 'priority' ? (
        <>
          {[
            [79, 72, 401, 72],
            [79, 72, 401, 228],
            [79, 228, 401, 72],
          ].map(([x, y, a, b], n) => (
            <g key={n} stroke={n ? '#f74716' : 'currentColor'}>
              {Array.from({ length: 15 }, (_, i) => (
                <path
                  key={i}
                  d={`M${x} ${y + (i - 7) * 3.3}C${x + 178},${y - (i - 7) * 3},${a - 165},${b - (i - 7) * 3},${a},${b + (i - 7) * 3.3}`}
                  strokeWidth="1.4"
                />
              ))}
            </g>
          ))}
          {[79, 401].map((x) =>
            [72, 228].map((y) => (
              <g key={x + '-' + y}>
                <circle cx={x} cy={y} r={37} fill="var(--ground,#e6e5db)" strokeWidth="2" />
                <circle
                  cx={x}
                  cy={y}
                  r={18}
                  fill={x === 401 ? '#fb461b' : 'currentColor'}
                  stroke="none"
                />
              </g>
            ))
          )}
        </>
      ) : id === 'retrieval' ? (
        <g transform="translate(74 76) skewY(-14)">
          {Array.from({ length: 17 }, (_, i) => (
            <g key={i} transform={'translate(' + i * 7 + ' ' + i * 8 + ')'}>
              <path
                d="M0 0h218v100H0z"
                fill={i === 11 ? '#ff4818' : 'var(--ground,#e6e5db)'}
                strokeWidth="1.65"
              />
              {i === 16 && (
                <>
                  <path d="M20 25h170M20 37h117M20 53h165M20 65h138M20 77h94" strokeWidth="2.5" />
                  <path stroke="#fb461b" d="M20 37h117" strokeWidth="6" />
                </>
              )}
            </g>
          ))}
        </g>
      ) : id === 'interview-agent' ? (
        <g>
          {Array.from({ length: 37 }, (_, i) => (
            <path
              key={i}
              stroke={i % 6 === 0 ? '#f74716' : 'currentColor'}
              strokeWidth="1.6"
              d={`M30 ${231 - i * 3.8} L156 ${231 - i * 3.8} Q${280 + i * 2} ${230 - i * 3.8} ${284 + i * 1.9} ${204 - i * 3.4} T${366 + i * 1.9} ${26 + i * 0.46}`}
            />
          ))}
        </g>
      ) : id === 'score' ? (
        <g transform="translate(240 150)">
          {Array.from({ length: 90 }, (_, i) => (
            <path
              key={i}
              d={`M${Math.cos((i * Math.PI) / 45) * 59} ${Math.sin((i * Math.PI) / 45) * 59} L${Math.cos(((i - 7) * Math.PI) / 45) * 162} ${Math.sin(((i - 7) * Math.PI) / 45) * 118}`}
              strokeWidth={i % 5 === 0 ? 3 : 1.1}
            />
          ))}
          <path stroke="#f74716" strokeWidth="7" d="M0 0L99 -103" />
          <circle r={14} fill="#f74716" stroke="none" />
        </g>
      ) : (
        <g transform="translate(238 150) rotate(-16)">
          {Array.from({ length: 21 * 14 }, (_, i) => {
            const x = (i % 21) - 10,
              y = Math.floor(i / 21) - 6.5;
            return (
              <circle
                key={i}
                stroke="none"
                fill={x < 1 ? 'currentColor' : '#f74716'}
                cx={x * 16}
                cy={y * 16}
                r={Math.max(0.6, 8 - Math.abs(x + Math.sin(y * 0.44) * 4) * 0.66)}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
}
