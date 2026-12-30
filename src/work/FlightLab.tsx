import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useSite, asset, words as w } from '../core/nav';
import { Icon } from '../core/icon';
import { Spring, clamp } from '../core/animation';
import type { Pose, View } from '../home/motion';
import { angles, printFlight } from './printFlight';
import '../style/flight-lab.css';

const parts = [
  ['整体', 'All', 58],
  ['飞羽', 'Feathers', 45],
  ['肩轴', 'Joints', 3],
  ['头部', 'Head', 1],
  ['尾羽', 'Tail', 7],
  ['机身', 'Body', 2],
] as const;
const modes = [
  ['金属', 'Alloy'],
  ['透视', 'X-ray'],
  ['线框', 'Mesh'],
] as const;
const initial = { yaw: -0.147, tilt: 0.055 };
const deg = Math.PI / 180;

type Handle = {
  wake: () => void;
  shutter: () => void;
  point: (dx: number, dy: number) => void;
  reset: () => void;
};
type Grip = { id: number; x: number; y: number; speed: number; time: number };

export function FlightLab() {
  const { t, motion, media, tick, openMedia } = useSite();
  const [mode, changeMode] = useState(1),
    [part, select] = useState(0);
  const [playing, start] = useState(motion),
    [explode, separate] = useState(12);
  const [status, ready] = useState<'loading' | 'live' | 'fallback'>('loading');
  const [saved, mark] = useState<'ready' | 'saved' | 'failed'>('ready');
  const [magnify, zoom] = useState(100);
  const mount = useRef<HTMLCanvasElement>(null),
    photo = useRef<HTMLImageElement>(null),
    gauge = useRef<HTMLSpanElement>(null);
  const handle = useRef<Handle | undefined>(undefined),
    grip = useRef<Grip | null>(null);
  const sending = useRef(0);
  const current = useRef({ motion, mode, part, playing, explode, magnify, blocked: !!media });
  current.current = { motion, mode, part, playing, explode, magnify, blocked: !!media };
  useEffect(() => {
    handle.current?.wake();
  }, [mode, part, playing, explode, magnify, media, motion]);
  useEffect(() => {
    const canvas = mount.current!,
      still = photo.current!;
    const controller = new AbortController();
    const yaw = new Spring(initial.yaw, 184, 22),
      tilt = new Spring(initial.tilt, 182, 23);
    const gap = new Spring(0.12, 129, 20),
      mag = new Spring(1, 189, 23);
    let rig: Awaited<ReturnType<(typeof import('../home/flight'))['createFlight']>>;
    let raf = 0,
      visible = false,
      clock = 0,
      previous = 0,
      flightTime = 0;
    const view: View = { ...initial, mode: 1, part: 0, zoom: 1 };
    const pose: Pose = {
      x: 0,
      y: 0,
      dragX: 0,
      dragY: 0,
      scroll: 0,
      beat: 0,
      open: 0,
      glow: 0,
      sweep: 0,
      time: 0,
      breath: 0,
      enter: 0,
      viewer: view,
    };
    function wake() {
      if (
        raf ||
        !rig ||
        !visible ||
        document.hidden ||
        controller.signal.aborted ||
        current.current.blocked
      )
        return;
      if (performance.now() - previous > 100) previous = performance.now() - 16;
      raf = requestAnimationFrame(frame);
    }
    function frame(now: number) {
      raf = 0;
      const value = current.current;
      if (!visible || document.hidden || value.blocked || !rig) return;
      const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      if (value.playing && dt < 0.015) {
        wake();
        return;
      }
      previous = now;
      if (value.playing) flightTime += dt;
      const phase = flightTime * Math.PI * 0.8;
      const beat = Math.sin(phase * 2) * (0.62 + 0.35 * Math.sin(phase * 0.5));
      const flight = value.playing;
      gap.target = value.explode / 100;
      mag.target = value.magnify / 100;
      let settling = false;
      for (const s of [yaw, tilt, gap, mag]) {
        if (value.motion) s.update(dt);
        else s.set(s.target);
        if (s.value !== s.target || Math.abs(s.velocity) > 0.001) settling = true;
      }
      view.mode = value.mode;
      view.part = value.part;
      view.yaw = yaw.value + 0.056 * Math.sin(phase * 0.5);
      view.tilt = tilt.value;
      view.zoom = mag.value * (1.013 - gap.value * 0.172);
      pose.time = flightTime;
      pose.breath = Math.sin(phase);
      pose.beat = beat;
      pose.open = 1.98 * gap.value;
      pose.x = Math.sin(phase) * 0.24;
      pose.y = 0.21 * Math.sin(phase * 1.18);
      rig.draw(pose);
      const angle = String(angles(view.yaw)).padStart(3, '0') + '°';
      if (gauge.current && gauge.current.textContent !== angle) gauge.current.textContent = angle;
      if (flight || settling) wake();
    }
    handle.current = {
      point(dx, dy) {
        yaw.target += dx;
        tilt.target = clamp(tilt.target + dy, -1.34, 1.34);
        wake();
      },
      wake,
      reset() {
        const winding = Math.round((yaw.target - initial.yaw) / (2 * Math.PI));
        yaw.target = initial.yaw + winding * 2 * Math.PI;
        tilt.target = initial.tilt;
        flightTime = 0;
        wake();
      },
      shutter() {
        if (!rig) return;
        const snapshot = rig.snapshot(pose);
        const stamp = ++clock;
        void printFlight(snapshot, view, current.current.explode)
          .then(() => finish('saved'))
          .catch(() => finish('failed'));
        function finish(state: 'saved' | 'failed') {
          if (stamp !== clock || controller.signal.aborted) return;
          mark(state);
          clearTimeout(sending.current);
          sending.current = window.setTimeout(() => mark('ready'), 2300);
        }
      },
    };
    const active = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting;
      wake();
    });
    active.observe(canvas);
    const sizing = new ResizeObserver(wake);
    sizing.observe(canvas);
    function lost() {
      ready('fallback');
      rig?.teardown();
      rig = undefined;
    }
    canvas.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', wake);
    import('../home/flight')
      .then((lib) =>
        controller.signal.aborted
          ? undefined
          : lib.createFlight(canvas, still, controller.signal, true)
      )
      .then((result) => {
        if (controller.signal.aborted) {
          result?.teardown();
          return;
        }
        if (!result) {
          ready('fallback');
          return;
        }
        rig = result;
        ready('live');
        wake();
      })
      .catch(() => {
        if (!controller.signal.aborted) lost();
      });
    return () => {
      controller.abort();
      active.disconnect();
      sizing.disconnect();
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', wake);
      window.clearTimeout(sending.current);
      handle.current = undefined;
      rig?.teardown();
    };
  }, []);
  useEffect(() => {
    if (!motion) start(false);
  }, [motion]);
  function reset() {
    handle.current?.reset();
    separate(12);
    zoom(100);
    changeMode(1);
    select(0);
    tick('paper');
  }
  function down(e: PointerEvent) {
    if (e.button !== 0 || !e.isPrimary) return;
    grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, speed: 0, time: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    const v = grip.current;
    if (!v || e.pointerId !== v.id) return;
    const dx = ((e.clientX - v.x) / e.currentTarget.clientWidth) * 5.5;
    const dy = ((e.clientY - v.y) / e.currentTarget.clientHeight) * 2.66;
    v.speed = 0.64 * v.speed + (0.36 * dx) / Math.max(5, e.timeStamp - v.time);
    v.x = e.clientX;
    v.y = e.clientY;
    v.time = e.timeStamp;
    handle.current?.point(dx, dy);
  }
  function up(e: PointerEvent) {
    const v = grip.current;
    if (v && v.id === e.pointerId) {
      if (e.type === 'pointerup' && motion && e.timeStamp - v.time < 95)
        handle.current?.point(clamp(v.speed * 133, -0.91, 0.91), 0);
      grip.current = null;
    }
  }
  function key(e: KeyboardEvent) {
    const degrees = e.shiftKey ? 40 : 10;
    const step: Record<string, [number, number]> = {
      ArrowLeft: [-degrees, 0],
      ArrowRight: [degrees, 0],
      ArrowDown: [0, degrees],
      ArrowUp: [0, -degrees],
    };
    if (step[e.key]) {
      e.preventDefault();
      const [x, y] = step[e.key];
      handle.current?.point(x * deg, y * deg);
    }
    if (e.key === 'Home') {
      e.preventDefault();
      reset();
    }
    if (e.key === ' ' && !e.repeat) {
      e.preventDefault();
      start(!playing);
    }
  }
  const live = status === 'live';
  return (
    <article className="flight-lab">
      <section className={'negative ' + status}>
        <div className="frame light-table">
          <div className="lens-intro">
            <Link className="return-link" section="about">
              <Icon name="left" size={18} />
              {t('关于我', 'About me')}
            </Link>
            <h1 tabIndex={-1}>{t('机械飞鸟', 'In Flight')}</h1>
            <p>
              {t(
                '拖动旋转，拆开看它怎么飞。',
                'Drag to turn the bird. Pull it apart to see how it flies.'
              )}
            </p>
            <div className="lens-modes" aria-label={t('着色方式', 'Surface')} role="group">
              {modes.map(([cn, en], i) => (
                <button
                  key={en}
                  disabled={!live}
                  aria-pressed={i === mode}
                  onClick={() => {
                    changeMode(i);
                    tick('touch');
                  }}
                >
                  {t(cn, en)}
                </button>
              ))}
            </div>
          </div>
          <div className="specimen">
            <div className="arc-scale">
              <div className="needle-cross" />
              <small ref={gauge} className="mono">
                352°
              </small>
            </div>
            <img alt="" ref={photo} src={asset('flight/swift-compact.webp')} />
            <canvas
              ref={mount}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onLostPointerCapture={up}
              onKeyDown={key}
              role="group"
              aria-label={t(
                '机械鸟模型，方向键旋转，空格播放或暂停，Home 复位',
                'Mechanical bird. Rotate with arrow keys, Space to play or pause, Home to reset.'
              )}
              tabIndex={live ? 0 : -1}
            />
            <div className="optics">
              <button
                aria-label={t('缩小', 'Zoom out')}
                disabled={!live || magnify <= 70}
                onClick={() => zoom((v) => v - 15)}
              >
                <Icon name="minus" size={17} />
              </button>
              <button
                className="mono"
                aria-label={magnify + '% · ' + t('恢复原始倍率', 'Reset zoom')}
                disabled={!live}
                onClick={() => zoom(100)}
              >
                {magnify}%
              </button>
              <button
                aria-label={t('放大', 'Zoom in')}
                disabled={!live || magnify >= 160}
                onClick={() => zoom((v) => v + 15)}
              >
                <Icon name="plus" size={17} />
              </button>
            </div>
          </div>
          <div className="parts-list" role="group" aria-label={t('查看关节', 'Inspect joints')}>
            {parts.map(([zh, en, n], i) => (
              <button
                key={i}
                disabled={!live}
                aria-pressed={part === i}
                onClick={() => {
                  select(i === part ? 0 : i);
                  tick('touch');
                }}
              >
                <span>{t(zh, en)}</span>
                <small className="mono">{String(n).padStart(2, '0')}</small>
              </button>
            ))}
          </div>
          {status === 'fallback' ? (
            <div className="viewer-fallback">
              <p>
                {t(
                  '当前浏览器无法显示实时模型，可以放大查看飞鸟细节。',
                  'This browser can’t render the live model. Zoom in on the still images instead.'
                )}
              </p>
              <button
                aria-haspopup="dialog"
                onClick={() => openMedia({
                  gallery: [
                    {
                      src: 'flight/swift.webp',
                      title: w('机械飞鸟', 'Mechanical bird'),
                      caption: w('放大翅膀，看看羽片之间的铰链。', 'Zoom in on the wing to see the hinges between feathers.'),
                    },
                    {
                      src: 'flight/study.webp',
                      title: w('飞鸟结构图', 'Bird study'),
                      caption: w('从肩轴到喙尖，顺着线条看飞鸟的轮廓。', 'Follow the outline from the shoulder to the tip of the beak.'),
                    },
                  ],
                  index: 0,
                })}
              >
                <Icon name="expand" />
                {t('查看大图', 'View stills')}
              </button>
            </div>
          ) : (
            <div className="plate-controls">
              <button
                className="beat"
                disabled={!live}
                onClick={() => {
                  start(!playing);
                  tick('paper');
                }}
              >
                <Icon name={playing ? 'pause' : 'play'} size={16} />
                {playing ? t('暂停', 'Pause') : t('振翅', 'Flap wings')}
              </button>
              <label className="separate">
                <span>{t('拆解', 'Explode')}</span>
                <input
                  type="range"
                  disabled={!live}
                  min={0}
                  max={100}
                  value={explode}
                  onChange={(e) => separate(e.target.valueAsNumber)}
                />
                <output className="mono">{explode}%</output>
              </label>
              <button className="centre" disabled={!live} onClick={reset}>
                <Icon name="replay" size={18} />
                {t('复位', 'Reset')}
              </button>
              <button
                className="contact-print"
                disabled={!live}
                onClick={() => {
                  handle.current?.shutter();
                  tick('lift');
                }}
              >
                <Icon name={saved === 'saved' ? 'check' : 'download'} size={17} />
                <span role="status">
                  {saved === 'saved'
                    ? t('已保存', 'Saved')
                    : saved === 'failed'
                      ? t('重试', 'Try again')
                      : t('存成海报', 'Save poster')}
                </span>
              </button>
            </div>
          )}
        </div>
      </section>
      <div className="frame lab-making">
        <div>
          <h2 className="section-title">{t('一只鸟的结构', 'Inside the bird')}</h2>
          <p className="credit">Blender · Three.js · GLSL</p>
        </div>
        <div>
          <p>
            {t(
              '「翼飞」两个字给了这只鸟最初的形状。一侧靠近镜头，把一片羽毛拆到能看见铰链和铆钉。另一侧向后伸，留出从肩轴一路通到喙尖的轮廓。',
              'The bird began with two characters in my name. 翼 means wing, 飞 means flight. One wing comes close enough to see a row of rivets. The other reaches back, leaving a clear line from shoulder to beak.'
            )}
          </p>
          <p>
            {t(
              '在 Blender 中，822 个零件分成 58 组。机身有两组固定件，其余 56 组各有转轴，其中 45 组属于飞羽。把透视打开，转到正面，能看见两层羽片从不同的轴上展开。',
              'In Blender, 822 pieces form 58 assemblies. Two stay fixed to the body, and 56 have pivots of their own. The flight feathers account for 45 of them. Turn on the X-ray view and rotate to the front to watch the two layers of vanes open on separate axes.'
            )}
          </p>
          <p>
            {t(
              '首页用一张离线渲染的照片保留金属反射。飞鸟转动时，照片里被挡住的地方由着色器补光。这里则让每一层金属透过一点光，重叠越多，轮廓越亮。',
              'On the cover, a studio render preserves the reflections in the metal. A shader lights surfaces hidden in the original view. Here the radiograph lets light through every surface. Overlapping layers build up into bright edges.'
            )}
          </p>
        </div>
      </div>
      <nav className="case-bottom frame">
        <Link className="return-link" section="about">
          <Icon name="left" />
          {t('关于我', 'About me')}
        </Link>
        <Link className="next-work" work="paper">
          <span>
            <small>{t('继续看视觉实验', 'More visual experiments')}</small>
            <b>paperprint-fx</b>
          </span>
          <Icon name="right" size={24} />
        </Link>
      </nav>
    </article>
  );
}
