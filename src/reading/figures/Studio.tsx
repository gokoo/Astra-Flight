import { useState, useRef, useEffect, useId } from 'react';
import { Figure, Film, Listing } from './Elements';
import { Icon } from '../../core/icon';
import { useSite, asset } from '../../core/nav';
import { playUrl } from '../../content/experience';
import { Listening } from '../Listening';
import peaks from './phrase.json';
import { initialStudy, pitchName } from '../../studies/arrangement';

const phrase = initialStudy().tracks[0].patterns[0].notes;
const bars = peaks
  .map((v, i) => 'M' + (2 * i + 1) + ' ' + (50 - v * 0.73) + 'v' + (v * 1.46 + 0.8))
  .join('');
function MusicClip() {
  const { t, media, motion } = useSite();
  const audio = useRef<HTMLAudioElement>(null),
    [playing, set] = useState(false),
    [current, seek] = useState(0);
  const [problem, failed] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    function draw() {
      const node = audio.current;
      if (!node) return;
      seek(Math.min(8, node.currentTime));
      frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => {
    const node = audio.current!;
    return () => {
      node.pause();
    };
  }, []);
  useEffect(() => {
    if (media) audio.current?.pause();
  }, [media]);
  const where = (current % 4) * 8;
  const row = current >= 4 ? 1 : 0;
  const label = playing
    ? t('暂停', 'Pause')
    : current >= 7.99
      ? t('再听一遍', 'Replay')
      : t('听两遍的区别', 'Hear the two endings');
  return (
    <div className="music-paper">
      <div className="sample-head">
        <button
          className="listen-phrase"
          onClick={async () => {
            const el = audio.current!;
            if (!el.paused) {
              el.pause();
              set(false);
              seek(el.currentTime);
              return;
            }
            if (el.currentTime >= 7.99) el.currentTime = 0;
            failed(false);
            try {
              await el.play();
            } catch {
              failed(true);
            }
          }}
        >
          <Icon name={playing ? 'pause' : current >= 7.99 ? 'replay' : 'play'} size={16} />
          {label}
        </button>
        <span className="mono">{current.toFixed(1)} / 8.0 s</span>
        <audio
          ref={audio}
          src={asset('reading/answer.mp3')}
          preload="metadata"
          onPause={() => set(false)}
          onEnded={() => {
            set(false);
            seek(8);
          }}
          onPlaying={(e) => set(!e.currentTarget.paused)}
        />
      </div>
      {problem && (
        <a className="sample-save" href={asset('reading/answer.mp3')}>
          {t('在播放器里听', 'Use audio player')}
        </a>
      )}
      <div className="sample-body">
        {['A', 'B'].map((name, i) => (
          <div className={'phrase-show ' + (i === row && playing ? 'current-bar' : '')} key={name}>
            <span className="mono">{name}</span>
            <div
              className="note-bars"
              role="img"
              aria-label={
                i
                  ? t('第二遍，最后一格休止', 'Second pass, last note omitted')
                  : t('第一遍，最后一格是 A4', 'First pass, A4 at the end')
              }
            >
              {phrase.map((n, k) => (
                <span
                  key={k}
                  title={i === 1 && k === 15 ? t('休止', 'Rest') : pitchName(n.pitch)}
                  style={{
                    gridColumn: n.step + 1 + ' / span ' + n.length,
                    gridRow: 1,
                    alignSelf: 'start',
                    marginTop: 0,
                    top: 78 - (n.pitch - 64) * 5.2 + '%',
                  }}
                  className={i === 1 && k === 15 ? 'rest-bar' : ''}
                />
              ))}
              {row === i && playing && motion && <i style={{ left: (where / 32) * 100 + '%' }} />}
            </div>
          </div>
        ))}
      </div>
      <div className="peaks">
        <svg viewBox="0 0 640 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id={id}>
              <rect width={current * 80} height={100} />
            </clipPath>
          </defs>
          <path d={bars} stroke="currentColor" strokeWidth="1.3" />
          <path d={bars} stroke="#f74d1c" strokeWidth="1.5" clipPath={'url(#' + id + ')'} />
        </svg>
        <input
          type="range"
          min={0}
          max={8}
          step={0.025}
          aria-label={t('乐句播放位置', 'Excerpt position')}
          aria-valuetext={current.toFixed(2) + ' s'}
          value={current}
          onChange={(e) => {
            const at = Number(e.target.value);
            audio.current!.currentTime = at;
            if (at >= 8) {
              audio.current!.pause();
              set(false);
            }
            seek(at);
          }}
        />
      </div>
    </div>
  );
}

function Loop() {
  const { t } = useSite();
  return (
    <div className="pass-plan graphic-paper">
      <div className="diagram-heading">
        <span>44,100 Hz &nbsp; × &nbsp; 2</span>
        <b>{t('离线渲染', 'Offline render')}</b>
      </div>
      <div className="two-loops">
        {[0, 1].map((i) => (
          <div key={i}>
            <span>
              {i ? t('保留最后一圈', 'Keep last pass') : t('让尾音累积', 'Build up tails')}
            </span>
            <svg viewBox="0 0 640 102" preserveAspectRatio="none" aria-hidden="true">
              <path d={bars} stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>{i ? '8.0 → 16.0 s' : '0 → 8.0 s'}</span>
          </div>
        ))}
      </div>
      <div className="two-loops-final">
        <Icon name="down" />
        <span>{t('8 秒循环', '8-second loop')}</span>
      </div>
    </div>
  );
}
export function Studio({ kind, index }: { kind: string; index: number }) {
  const { t } = useSite();
  switch (kind) {
    case 'melody':
      return (
        <Figure
          index={index}
          caption={t(
            '从上方乐器导出的 A 与 B，每遍四秒。第二行末尾的空框是休止。乐谱只画主旋律，波形包含四轨。',
            'Two four-second passes exported from the instrument above. The outlined last cell is a rest. Lead notes above, four-track waveform below.'
          )}
        >
          <MusicClip />
        </Figure>
      );
    case 'loop':
      return (
        <Figure
          index={index}
          caption={t(
            '以连续两圈为例。波形重复使用同一段导出，示意截取位置。播放器循环的是后一圈。',
            'Two-pass cutting diagram using the same exported waveform twice. Only the later pass goes into the loop file.'
          )}
        >
          <Loop />
        </Figure>
      );
    case 'clock':
      return (
        <Listing
          index={index}
          name="audio.ts · tick"
          caption={t(
            '调度逻辑简写，省略轨道遍历和循环边界。排定时间交给音频时钟。',
            'Scheduling sketch, omitting track traversal and loop boundaries. The audio clock takes over at the scheduled time.'
          )}
          source={
            'const seconds = 60 / bpm / 4\nif (nextTime < ctx.currentTime - 0.1)\n  nextTime = ctx.currentTime + 0.025\nwhile (nextTime < ctx.currentTime + 0.12) {\n  scheduleStep(nextStep, nextTime)\n  nextTime += seconds\n  nextStep++\n}'
          }
        />
      );
    case 'sfx':
      return (
        <Figure
          index={index}
          caption={t(
            '点波形试听原作的四段音效。时长按试听文件标注，未叠加游戏里实时变化的音高和环境声。',
            'Play four sounds from the game. Times refer to the clips, before in-game pitch changes and ambience.'
          )}
        >
          <Listening />
        </Figure>
      );
    case 'furnace':
      return (
        <Figure
          index={index}
          caption={t(
            '炉身循环声。横轴是假设的风险值，纵轴是播放速率。2% 以下含边界，目标音量为零。',
            'Furnace tremor. Horizontal axis shows hypothetical risk. Vertical axis shows playback rate. Target volume is zero through 2%.'
          )}
        >
          <div className="furnace-chart">
            <div className="furnace-plot" aria-hidden="true">
              <svg viewBox="0 0 600 216" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
                    <stop stopColor="#fa7031" stopOpacity="0" />
                    <stop offset="1" stopColor="#fa7031" stopOpacity=".34" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 18H600M0 108H600M0 198H600M300 0V216M500 0V216"
                  fill="none"
                  stroke="#fffbec55"
                  strokeDasharray="3 5"
                  vectorEffect="non-scaling-stroke"
                />
                <path d="M24 189.36L500 18H600V216H24Z" fill="url(#flame)" />
                <path
                  d="M24 189.36L500 18H600"
                  pathLength="1"
                  className="tremor-path"
                  stroke="#ff9261"
                  strokeWidth={2.4}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                />
                {[24, 300, 500].map((n, i) => (
                  <circle key={n} cx={n} cy={[189.36, 90, 18][i]} fill="#ffd19e" r={5} />
                ))}
              </svg>
              <span>1.30×</span>
              <span>1.05×</span>
              <span>0.80×</span>
              <div>
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
              </div>
            </div>
            <div className="furnace-equation">
              <span>{t('播放速率', 'Rate')}</span>
              <code>0.8 + min(0.5, 1.2 × {t('风险', 'risk')})</code>
            </div>
          </div>
        </Figure>
      );
    case 'film-power':
      return (
        <Film
          id="power"
          title={t('药力爆表 · 预设局面', 'Off the Scale · Staged run')}
          time="00:30"
        />
      );
    case 'film-seals':
      return (
        <Film
          id="seals"
          title={t('万丹谱 · 看丹纹生长', 'A Book of Seals · Slow motion')}
          time="00:30"
        />
      );
    default:
      return (
        <a
          href={playUrl('danlu')}
          target="_blank"
          rel="noreferrer"
          className="tip-note"
        >
          <div>
            <span>{t('丹炉 · 中文原作', 'Danlu · In Chinese')}</span>
            <b>{t('开一炉试试', 'Play the original game')}</b>
          </div>
          <Icon name="upRight" size={22} />
        </a>
      );
  }
}
