import { useState, useEffect, useMemo, useRef, type CSSProperties, type PointerEvent } from 'react';
import { asset, useSite } from '../core/nav';
import { Icon } from '../core/icon';
import { saveFile, saveText } from '../core/io';
import { clamp } from '../core/animation';
import { AudioEngine } from '../original/chiproom/audio';
import { exportMidi } from '../original/chiproom/midi';
import { PRESETS } from '../original/chiproom/model';
import { arrange, initialStudy, leadLine, pitchName, hardwarePitch, voices } from './arrangement';
import synth from './synth.json';
import '../style/keys.css';

const names = ['Pulse', 'Glass bell', 'Saw', 'Piano'];
const shortcuts = 'awsedftgyhujk';
const notes = synth.keys as [number, number[]][];
const buttons = synth.buttons as Record<string, number[]>;
const knobMin = 76,
  knobMax = 172;
type Gesture = {
  target: string;
  x: number;
  y: number;
  value: number;
  changed: boolean;
  last: string;
};
export default function Keys() {
  const { t, lang, media } = useSite();
  const [template] = useState(initialStudy);
  const [first, setFirst] = useState(() => leadLine(template)),
    [second, setSecond] = useState<number[] | null>(null);
  const [split, link] = useState(false),
    [slot, pick] = useState(0),
    [step, select] = useState(0);
  const [write, record] = useState(false),
    [tempo, speed] = useState(120),
    [tone, voice] = useState(0);
  const [solo, isolate] = useState(false),
    [playing, perform] = useState(false),
    [position, follow] = useState(-1);
  const [lit, light] = useState<number | undefined>(),
    [error, report] = useState(false),
    [rendering, render] = useState(false);
  const audio = useRef<AudioEngine | null>(null),
    turn = useRef(0);
  const keys = useRef<HTMLDivElement>(null),
    grip = useRef<Gesture | null>(null);
  const timeout = useRef(0);
  const index = useRef(0);
  index.current = step;
  const templ = template.tracks[0].patterns[0].notes;
  const editB = split && slot === 1;
  const pattern = editB ? second! : first;
  const project = useMemo(
    () => arrange(template, { a: first, b: second, split, bpm: tempo, tone, solo }),
    [template, first, second, split, tempo, tone, solo]
  );
  const ref = useRef(project);
  ref.current = project;
  function synthEngine() {
    if (!audio.current) {
      audio.current = new AudioEngine();
      audio.current.setVolume(0.63);
    }
    return audio.current;
  }
  function halt() {
    turn.current++;
    audio.current?.stop();
    perform(false);
    follow(-1);
  }
  async function play() {
    if (playing) {
      halt();
      return;
    }
    const id = ++turn.current;
    report(false);
    perform(true);
    try {
      const engine = synthEngine();
      await engine.start(
        () => ({ project: ref.current, mode: 'song', index: 0, loop: false }),
        () => {
          if (id === turn.current) {
            perform(false);
            follow(-1);
          }
        }
      );
    } catch {
      if (id === turn.current) {
        halt();
        report(true);
      }
    }
  }
  useEffect(() => {
    function leaves() {
      if (document.hidden) halt();
    }
    document.addEventListener('visibilitychange', leaves);
    return () => {
      document.removeEventListener('visibilitychange', leaves);
      turn.current++;
      window.clearTimeout(timeout.current);
      audio.current?.stop();
      void audio.current?.context?.close().catch(() => {});
    };
  }, []);
  useEffect(() => {
    if (media) halt();
  }, [media]);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    function draw() {
      const current = audio.current?.position() ?? -1;
      follow(current < 0 || current >= 64 ? -1 : Math.floor(current));
      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  function writeCell(pitch: number) {
    const place = index.current;
    const apply = (line: number[]) => line.map((v, i) => (i === place ? pitch : v));
    if (editB) setSecond((v) => apply(v ?? first));
    else setFirst(apply);
    index.current = (place + 1) % templ.length;
    select(index.current);
  }
  function performKey(p: number, canWrite = true) {
    if (!p) return;
    report(false);
    light(hardwarePitch(p));
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => light(undefined), 198);
    const track = project.tracks[0];
    void synthEngine()
      .preview(track, p, 0.238)
      .catch(() => report(true));
    if (canWrite && write) writeCell(p);
  }
  function hardware(button: string) {
    if (button === 'play') void play();
    else if (button === 'pattern') pick((x) => 1 - x);
    else if (button === 'voice') voice((x) => (x + 1) % voices.length);
    else if (button === 'speed') speed((v) => (v >= knobMax ? knobMin : Math.min(knobMax, v + 8)));
    else if (button.startsWith('key')) performKey(60 + Number(button.slice(3)));
  }
  const trigger = useRef(hardware);
  trigger.current = hardware;
  useEffect(() => {
    if (media) return;
    function playFromComputer(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      )
        return;
      const node = keys.current;
      if (!node || document.querySelector('.menu-on')) return;
      const bounds = node.getBoundingClientRect();
      if (bounds.bottom < 78 || bounds.top > innerHeight) return;
      const i = shortcuts.indexOf(e.key.toLowerCase());
      if (i >= 0 && e.key.length === 1) {
        e.preventDefault();
        trigger.current('key' + i);
      } else if (
        e.code === 'Space' &&
        (e.target === document.body || e.target === document.querySelector('main h1'))
      ) {
        e.preventDefault();
        trigger.current('play');
      }
    }
    window.addEventListener('keydown', playFromComputer);
    return () => window.removeEventListener('keydown', playFromComputer);
  }, [media]);
  function start(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return;
    const which = (e.target as SVGElement).dataset.voice;
    if (!which) return;
    const captured = e.currentTarget;
    if (grip.current) {
      if (which.startsWith('key')) hardware(which);
      return;
    }
    captured.setPointerCapture(e.pointerId);
    grip.current = {
      target: which,
      x: e.clientX,
      y: e.clientY,
      value: which === 'speed' ? tempo : tone,
      changed: false,
      last: which,
    };
    if (which !== 'speed' && which !== 'voice') hardware(which);
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const data = grip.current;
    if (!data || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (data.target === 'speed' || data.target === 'voice') {
      const amount = data.y - e.clientY + e.clientX - data.x;
      if (Math.abs(amount) > 4) data.changed = true;
      if (!data.changed) return;
      if (data.target === 'speed')
        speed(Math.round(clamp(data.value + amount * 0.72, knobMin, knobMax)));
      else voice(Math.round(clamp(data.value + amount / 23, 0, 3)));
    } else if (data.target.startsWith('key')) {
      const elem = document.elementFromPoint(e.clientX, e.clientY) as SVGElement;
      const code = elem?.dataset.voice || '';
      if (code !== data.last && code.startsWith('key')) hardware(code);
      data.last = code;
    }
  }
  function release(e: PointerEvent<SVGSVGElement>, cancel = false) {
    const data = grip.current;
    if (!data) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId) && e.type !== 'lostpointercapture') return;
    grip.current = null;
    if (!cancel && (data.target === 'speed' || data.target === 'voice') && !data.changed)
      hardware(data.target);
  }
  async function download(kind: 'midi' | 'wav' | 'project') {
    report(false);
    try {
      if (kind === 'midi')
        saveFile(new Blob([exportMidi(project, 'song', 0)], { type: 'audio/midi' }), 'Flight.mid');
      if (kind === 'project')
        saveText(JSON.stringify(project, null, 2), 'Flight.chiproom.json', 'application/json');
      if (kind === 'wav') {
        render(true);
        const data = await synthEngine().render(project, 'song', 0, true);
        saveFile(new Blob([data], { type: 'audio/wav' }), 'Flight-loop.wav');
      }
    } catch {
      report(true);
    } finally {
      if (kind === 'wav') render(false);
    }
  }
  const synthLabels: Record<string, string> = {
    speed: t('调节速度', 'Change tempo'),
    voice: t('切换音色', 'Change voice'),
    play: playing ? t('停止', 'Stop') : t('播放', 'Play'),
    pattern: t('切换乐句', 'Switch phrase'),
  };
  const positionInPhrase = position % 32;
  const noteAt =
    position < 0
      ? -1
      : templ.findIndex((n) => n.step <= positionInPhrase && n.step + n.length > positionInPhrase);
  const bar = position < 32 ? 0 : 1;
  const pitch = noteAt < 0 ? 0 : (bar === 0 || !split ? first : second!)[noteAt];
  const active = lit ?? (pitch ? hardwarePitch(pitch) : -1);
  function hotspot(id: string, points: number[], name: string, isKey = false, activeKey = false) {
    return (
      <polygon
        key={id}
        data-voice={id}
        tabIndex={0}
        role="button"
        aria-label={name}
        points={points.join(' ')}
        className={(activeKey ? 'touched ' : '') + (isKey ? 'tone-key' : 'control-hotspot')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger.current(id);
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) trigger.current(id);
        }}
      >
        <title>{name}</title>
      </polygon>
    );
  }
  return (
    <>
      <div className="instrument" ref={keys}>
        <div className="hardware">
          <div className="unit">
            <img src={asset('art/chiproom-cover.webp')} alt="" draggable="false" />
            <svg
              className="playboard"
              viewBox="0 0 1600 900"
              aria-label={t('芯音室合成器，可弹奏的琴键', 'Playable Chiproom synthesiser')}
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={(e) => release(e)}
              onPointerCancel={(e) => release(e, true)}
              onLostPointerCapture={(e) => {
                if (e.currentTarget === e.target) release(e, true);
              }}
            >
              {notes.map(([i, points]) =>
                hotspot(
                  'key' + i,
                  points,
                  pitchName(60 + i) + ' (' + shortcuts[i].toUpperCase() + ')',
                  true,
                  active === i
                )
              )}
              {Object.entries(buttons).map(([id, points]) =>
                hotspot(
                  id,
                  points,
                  synthLabels[id],
                  false,
                  (id === 'play' && playing) || (id === 'pattern' && slot === 1)
                )
              )}
              {synth.leds.map((points, i) => (
                <polygon
                  key={i}
                  className={
                    'reading-light ' +
                    ((playing && i === Math.floor(positionInPhrase / 2)) || (!playing && i === step)
                      ? 'on'
                      : '')
                  }
                  points={points.join(' ')}
                />
              ))}
            </svg>
          </div>
        </div>
        <div className="synth-console">
          <div className="synth-info">
            <span>CHIPROOM</span>
            <output className="mono">
              {lit === undefined ? (pitch ? pitchName(pitch) : '8-BIT') : pitchName(60 + lit)}
            </output>
          </div>
          <button className="play-phrase" aria-pressed={playing} onClick={play}>
            <Icon name={playing ? 'pause' : 'play'} size={20} />
            {playing ? t('停止播放', 'Stop') : t('播放编排', 'Play arrangement')}
            <span className="mono">{((2 * 32 * 60) / tempo / 4).toFixed(1)}s</span>
          </button>
          <label className="speed-control">
            <span>{t('速度', 'Tempo')}</span>
            <span className="mono">{tempo} BPM</span>
            <input
              type="range"
              min={knobMin}
              max={knobMax}
              step="1"
              value={tempo}
              style={
                { '--pct': ((tempo - knobMin) / (knobMax - knobMin)) * 100 + '%' } as CSSProperties
              }
              className="dial"
              onChange={(e) => speed(e.target.valueAsNumber)}
            />
          </label>
          <div className="voice-controls" role="group" aria-label={t('音色', 'Timbre')}>
            {voices.map((idx, i) => (
              <button
                key={idx}
                aria-pressed={i === tone}
                onClick={() => {
                  voice(i);
                  const track = { ...project.tracks[0], preset: PRESETS[idx] };
                  void synthEngine()
                    .preview(track, 69, 0.23)
                    .catch(() => report(true));
                }}
              >
                {lang === 'zh' ? PRESETS[idx].name : names[i]}
              </button>
            ))}
          </div>
          <button className="toggle-solo" aria-pressed={solo} onClick={() => isolate(!solo)}>
            <i />
            {t('只听旋律', 'Solo the melody')}
          </button>
        </div>
        <div className="composer">
          <div className="phrase-heading">
            <div className="phrase-switch">
              {[0, 1].map((i) => (
                <button
                  key={i}
                  aria-pressed={slot === i}
                  className={playing && bar === i ? 'performing' : ''}
                  onClick={() => pick(i)}
                >
                  {i + 1}
                  <span>{!i || !split ? 'A' : 'B'}</span>
                </button>
              ))}
            </div>
            <button
              className="fork"
              aria-pressed={split}
              onClick={() => {
                if (!split) {
                  if (!second) setSecond([...first]);
                  pick(1);
                }
                link(!split);
              }}
            >
              {split
                ? t('重新共享 A', 'Link to A')
                : second
                  ? t('恢复 B', 'Restore B')
                  : t('第二遍复制为 B', 'Fork B')}{' '}
              <Icon name={split ? 'replay' : 'structure'} size={15} />
            </button>
            <div className="write-modes">
              <button aria-pressed={!write} onClick={() => record(false)}>
                {t('试听', 'Listen')}
              </button>
              <button className="write-record" aria-pressed={write} onClick={() => record(true)}>
                <i />
                {t('写入', 'Write')}
              </button>
            </div>
          </div>
          <div className="step-keys">
            {pattern.map((p, i) => {
              const on = playing && noteAt === i && (!split || slot === bar);
              return (
                <button
                  key={i}
                  onClick={() => {
                    select(i);
                    performKey(p, false);
                  }}
                  aria-pressed={step === i}
                  aria-label={i + 1 + ' · ' + (p ? pitchName(p) : t('休止', 'Rest'))}
                  className={on ? 'step-playing' : ''}
                >
                  <i style={{ height: (p ? clamp((p - 60) * 1.8 + 13, 8, 44) : 2) + '%' }} />
                  <span>{pitchName(p)}</span>
                </button>
              );
            })}
          </div>
          <div className="phrase-more">
            <p>
              {write
                ? t(
                    '点选格子，再弹一个音。写入后会向后移一格。',
                    'Pick a cell, then play a key. Writing advances by one cell.'
                  )
                : t(
                    '点琴键试听，或使用 A W S E D F T G Y H U J K。两遍默认共享同一乐句。',
                    'Play a key or use A W S E D F T G Y H U J K. Both passes initially share a phrase.'
                  )}
            </p>
            <button onClick={() => writeCell(0)}>{t('写入休止', 'Insert rest')}</button>
            <button
              onClick={() => {
                halt();
                setFirst(leadLine(template));
                setSecond(null);
                link(false);
                select(0);
                record(false);
                isolate(false);
                pick(0);
                speed(120);
                voice(0);
              }}
            >
              <Icon name="replay" size={14} />
              {t('还原', 'Reset')}
            </button>
          </div>
        </div>
      </div>
      <div className="demo-foot sound-export">
        <p>
          {t(
            '基于《第一场遭遇》。在混音台里导入工程，可以继续编辑四条音轨。',
            'Based on First Encounter. Import the project in the full studio to edit all four tracks.'
          )}
        </p>
        <div>
          {(['wav', 'midi', 'project'] as const).map((kind) => (
            <button
              key={kind}
              disabled={kind === 'wav' && rendering}
              onClick={() => download(kind)}
            >
              {kind === 'project'
                ? t('工程', 'Project')
                : kind === 'wav' && rendering
                  ? t('渲染中', 'Rendering')
                  : kind.toUpperCase()}
              <Icon name="download" size={15} />
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p className="sound-error" role="status">
          {t(
            '音频未能启动。可下载 MIDI 文件或用播放器听原曲。',
            'Audio could not start. Download MIDI or listen to the original phrase.'
          )}
          <audio controls src={asset('media/phrase.wav')} />
        </p>
      )}
    </>
  );
}
