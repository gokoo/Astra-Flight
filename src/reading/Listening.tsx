import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { asset, useSite } from '../core/nav';
import { Icon } from '../core/icon';
import waves from '../content/danlu-audio.json';
const sounds = [
  ['pick', '选药', 'Select'],
  ['fire', '点火', 'Ignite'],
  ['perfect', '白心', 'Perfect'],
  ['bank', '收丹', 'Collect'],
] as const;
export function Listening() {
  const { t } = useSite(),
    [current, set] = useState<string | null>(null),
    [failure, report] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const [nonce, once] = useState(0);
  useEffect(() => () => player.current?.pause(), []);
  const play = (file: string) => {
    player.current?.pause();
    const a = (player.current = new Audio(asset('media/danlu-sfx/' + file + '.mp3')));
    a.volume = 0.58;
    a.onended = () => {
      if (player.current === a) set(null);
    };
    once((n) => n + 1);
    set(file);
    report(false);
    void a.play().catch(() => {
      if (a === player.current) {
        report(true);
        set(null);
      }
    });
  };
  return (
    <div className="listen">
      {sounds.map(([id, cn, en]) => (
        <button key={id} onClick={() => play(id)} className={current === id ? 'sounding' : ''}>
          <Icon name={current === id ? 'sound' : 'play'} size={18} />
          <span>{t(cn, en)}</span>
          <svg
            key={current === id ? nonce : -1}
            aria-hidden="true"
            viewBox="0 0 336 92"
            preserveAspectRatio="none"
            style={{ '--length': waves[id].seconds + 's' } as CSSProperties}
          >
            <defs>
              <linearGradient id={'signal-' + id} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop stopColor="#fb531b" />
                <stop offset=".98" stopColor="#feb06d" />
              </linearGradient>
            </defs>
            {waves[id].values.map((v, i) => (
              <path
                d={'M' + (2 + 4 * i) + ' ' + (46 - v * 0.43) + 'v' + (v * 0.86 + 1)}
                strokeWidth="2.4"
                stroke={current === id ? 'url(#signal-' + id + ')' : 'currentColor'}
                key={i}
              />
            ))}
          </svg>
          <span className="mono">{waves[id].seconds.toFixed(2)} s</span>
        </button>
      ))}
      {failure && (
        <p role="status">
          {t('没有播放成功，请再试一次。', 'Playback failed. Tap a sample to try again.')}
        </p>
      )}
    </div>
  );
}
