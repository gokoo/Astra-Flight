import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link, useSite, asset } from '../core/nav';
import { Icon, Magnet } from '../core/icon';
import { approach, clamp, smooth, Spring } from '../core/animation';
import { Migration } from './Migration';
import { proofStrip } from '../content/practice';
import { numbers } from '../content/numbers';
import { products, cover } from '../content/screens';
import type { Pose } from './motion';

const quickWorks = ['ihr', 'agent', 'chiproom', 'danlu'].map((id) => ({
  id,
  name: products[id].name,
  thumb: cover(id),
}));

function Sun() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current!,
      g = node.getContext('2d');
    if (!g) return;
    const w = 1360;
    node.width = w;
    node.height = w;
    g.clearRect(0, 0, w, w);
    g.beginPath();
    g.arc(w / 2, w / 2, w * 0.5, 0, Math.PI * 2);
    g.clip();
    const ink = g.createLinearGradient(0, 0, 0, w);
    ink.addColorStop(0, '#ff5628');
    ink.addColorStop(0.55, '#ff4015');
    ink.addColorStop(1, '#ea3214');
    g.fillStyle = ink;
    g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = 'destination-out';
    const pitch = 8;
    // Use a rotated dot screen with progressively less ink toward the lower edge.
    g.beginPath();
    for (let j = 0; j < 250; j++)
      for (let k = 0; k < 250; k++) {
        const x = (k - 125) * pitch * 0.94 - (j - 125) * pitch * 0.342 + w / 2;
        const y = (j - 125) * pitch * 0.94 + (k - 125) * pitch * 0.342 + w / 2;
        if (x < -8 || x > w + 8 || y < w * 0.41 || y > w + 8) continue;
        const fade = smooth(0.42, 1.046, y / w);
        const radius = pitch * (0.042 + 0.628 * Math.pow(fade, 1.82));
        g.moveTo(x + radius, y);
        g.arc(x, y, radius, 0, Math.PI * 2);
      }
    g.fill();
  }, []);
  return (
    <div className="solar-print" aria-hidden="true">
      <canvas ref={canvas} />
      <div className="solar-guides" />
    </div>
  );
}

type Grip = {
  pointer: number;
  startX: number;
  startY: number;
  lastX: number;
  lastT: number;
  speed: number;
  drag: boolean;
};
let unfolded = false;
let seenFlight = false;
const rest: Pose = {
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
};
function Aviary({ opened, toggle }: { opened: boolean; toggle: () => void }) {
  const { t, lang, tick, motion, media } = useSite();
  const sheet = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    photo = useRef<HTMLImageElement>(null);
  const activeGrip = useRef<Grip | null>(null);
  const wanted = useRef({
    x: 0,
    y: 0,
    dragX: 0,
    dragY: 0,
    scroll: 0,
    opened,
    inside: false,
    blocked: !!media,
    kick: 0,
  });
  const [ready, showCanvas] = useState(false);
  const [previews, warmPreviews] = useState(opened);
  useEffect(() => {
    if (opened) warmPreviews(true);
  }, [opened]);
  const animate = useRef<() => void>(() => {});
  useEffect(() => {
    wanted.current.blocked = !!media;
    if (!media) animate.current();
  }, [media]);
  useEffect(() => {
    wanted.current.opened = opened;
    wanted.current.kick += 0.69;
  }, [opened]);
  useEffect(() => {
    const node = sheet.current!,
      target = wanted.current;
    let active = false,
      raf = 0,
      last = 0,
      idleTime = 0,
      attempted = false;
    const firstPass = !seenFlight;
    const host = canvas.current!,
      still = photo.current!;
    let rig: Awaited<ReturnType<(typeof import('./flight'))['createFlight']>>;
    const pose = { ...rest },
      x = new Spring(0, 116, 18),
      y = new Spring(0, 126, 18);
    const roll = new Spring(0, 152, 19),
      lift = new Spring(0, 158, 19),
      explode = new Spring(0, 122, 19),
      pulse = new Spring(0, 94, 10.8);
    const abort = new AbortController();
    function paint(now: number) {
      raf = 0;
      if (!active || document.hidden || target.blocked || !motion) return;
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
      if (
        dt >= 0.031 ||
        target.scroll !== pose.scroll ||
        target.kick ||
        (dt >= 0.01 &&
          (target.inside ||
            Math.abs(roll.velocity) > 0.005 ||
            Math.abs(explode.target - explode.value) > 0.0002 ||
            idleTime < 1.5))
      ) {
        last = now;
        x.target = target.x;
        y.target = target.y;
        roll.target = target.dragX;
        lift.target = target.dragY;
        explode.target = target.opened ? 1 : 0;
        pulse.velocity += target.kick * 4;
        target.kick = 0;
        pose.x = x.update(dt);
        pose.y = y.update(dt);
        pose.dragX = roll.update(dt);
        pose.dragY = lift.update(dt);
        pose.open = explode.update(dt);
        pose.scroll = target.scroll;
        pose.glow = approach(pose.glow, target.inside ? 1 : 0, dt, 0.2);
        pose.beat = pulse.update(dt);
        if (rig) idleTime += dt;
        pose.enter = firstPass ? Math.sin(idleTime * 5.8) * Math.exp(-3.7 * idleTime) * 1.02 : 0;
        pose.time = idleTime;
        pose.breath = Math.sin(idleTime * 1.16);
        pose.sweep = pose.x * 4.8 + Math.sin(idleTime * 0.87) * 0.32;
        node.style.setProperty('--pan', String(pose.x));
        node.style.setProperty('--rise', String(pose.y));
        node.style.setProperty('--spin', String(pose.dragX));
        rig?.draw(pose);
      }
      raf = requestAnimationFrame(paint);
    }
    function wake() {
      if (!active || document.hidden || raf || !motion || target.blocked) return;
      last = performance.now() - 35;
      raf = requestAnimationFrame(paint);
    }
    animate.current = wake;
    function observeScroll() {
      if (!active) return;
      const hero = node.closest('.hero')!;
      target.scroll = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.clientHeight));
      if (motion) {
        node.style.setProperty('--depart', String(smooth(0.05, 0.89, target.scroll)));
        node.style.setProperty('--slip', String(smooth(0.03, 0.64, target.scroll)));
      }
    }
    function point(e: PointerEvent) {
      if (!active || e.pointerType === 'touch' || target.blocked || activeGrip.current) return;
      target.x = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      target.y = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    }
    function leave() {
      target.x = target.y = 0;
      target.inside = false;
    }
    function lose(e: Event) {
      e.preventDefault();
      showCanvas(false);
      attempted = false;
      rig?.teardown();
      rig = undefined;
    }
    function load() {
      if (!active || attempted || !motion || abort.signal.aborted) return;
      attempted = true;
      import('./flight')
        .then(({ createFlight }) =>
          abort.signal.aborted ? undefined : createFlight(host, still, abort.signal)
        )
        .then((result) => {
          if (!result) return;
          if (abort.signal.aborted) {
            result.teardown();
            return;
          }
          rig = result;
          rig.draw(pose);
          seenFlight = true;
          showCanvas(true);
          wake();
        })
        .catch(() => {
          if (!abort.signal.aborted) showCanvas(false);
        });
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        if (active) {
          observeScroll();
          load();
          wake();
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: '60px' }
    );
    observer.observe(node);
    if (motion) {
      window.addEventListener('pointermove', point, { passive: true });
      window.addEventListener('scroll', observeScroll, { passive: true });
      window.addEventListener('resize', observeScroll);
      document.addEventListener('visibilitychange', wake);
      document.documentElement.addEventListener('pointerleave', leave);
      host.addEventListener('webglcontextlost', lose);
      host.addEventListener('webglcontextrestored', load);
    } else {
      showCanvas(false);
      for (const prop of ['--pan', '--rise', '--spin', '--depart', '--slip'])
        node.style.removeProperty(prop);
    }
    return () => {
      observer.disconnect();
      abort.abort();
      cancelAnimationFrame(raf);
      rig?.teardown();
      window.removeEventListener('pointermove', point);
      window.removeEventListener('scroll', observeScroll);
      window.removeEventListener('resize', observeScroll);
      document.removeEventListener('visibilitychange', wake);
      document.documentElement.removeEventListener('pointerleave', leave);
      host.removeEventListener('webglcontextlost', lose);
      host.removeEventListener('webglcontextrestored', load);
      animate.current = () => {};
    };
  }, [motion]);
  function start(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    activeGrip.current = {
      pointer: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: e.timeStamp,
      speed: 0,
      drag: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.grip = 'on';
    wanted.current.inside = true;
  }
  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const grip = activeGrip.current;
    if (!grip || grip.pointer !== e.pointerId) return;
    const dx = e.clientX - grip.startX,
      dy = e.clientY - grip.startY;
    if (!grip.drag && Math.hypot(dx, dy) < 6) return;
    grip.drag = true;
    grip.speed = (e.clientX - grip.lastX) / Math.max(1, e.timeStamp - grip.lastT);
    grip.lastX = e.clientX;
    grip.lastT = e.timeStamp;
    wanted.current.dragX = Math.tanh(dx / (e.currentTarget.offsetWidth * 0.23)) * 1.28;
    wanted.current.dragY = Math.tanh(dy / (e.currentTarget.offsetHeight * 0.35));
    wanted.current.x = clamp((2 * e.clientX) / innerWidth - 1, -1, 1);
  }
  function release(e: ReactPointerEvent<HTMLButtonElement>, cancelled = false) {
    const g = activeGrip.current;
    if (!g || g.pointer !== e.pointerId) return;
    activeGrip.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    delete e.currentTarget.dataset.grip;
    const a = wanted.current;
    if (g.drag) {
      a.kick = clamp(0.25 + Math.abs(g.speed) * 0.4, 0.35, 1.3);
      if (!cancelled) tick('lift');
    } else if (!cancelled) toggle();
    a.dragX = 0;
    a.dragY = 0;
    if (e.pointerType !== 'mouse') a.inside = false;
  }
  return (
    <div
      className={'aviary ' + (opened ? 'dissected ' : '') + (ready ? 'three-ready' : '')}
      ref={sheet}
    >
      <Sun />
      <div className="swift-body">
        <img
          ref={photo}
          className="swift-photo"
          src={asset('flight/swift.webp')}
          srcSet={
            asset('flight/swift-compact.webp') + ' 1375w, ' + asset('flight/swift.webp') + ' 2480w'
          }
          sizes="(max-width: 800px) 100vw, 66vw"
          fetchPriority="high"
          alt=""
          draggable="false"
        />
        <canvas className="flight-3d" ref={canvas} aria-hidden="true" />
      </div>
      <button
        className="bird-hit"
        aria-label={
          motion && ready
            ? t(
                '转动机械飞鸟，点按展开四件作品',
                'Turn the mechanical bird. Press to reveal four works'
              )
            : t('点按展开四件作品', 'Reveal four works')
        }
        aria-pressed={opened}
        onFocus={() => warmPreviews(true)}
        onPointerEnter={() => {
          wanted.current.inside = true;
          warmPreviews(true);
        }}
        onPointerLeave={() => {
          if (!activeGrip.current) wanted.current.inside = false;
        }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={(e) => release(e)}
        onPointerCancel={(e) => release(e, true)}
        onLostPointerCapture={(e) => release(e, true)}
        onClick={(e) => {
          if (e.detail === 0) toggle();
        }}
      />
      <div className="bird-pins" aria-hidden={!opened} inert={!opened}>
        {quickWorks.map(({ id, name, thumb }, i) => (
          <Link
            key={id}
            id={'air-' + id}
            work={id}
            className={'bird-pin pin-' + i}
            onPointerEnter={() => tick('touch')}
          >
            <span className="pin-line" />
            {thumb && (
              <span className="pin-photo">
                {(previews || opened) && (
                  <img
                    src={asset(thumb)}
                    alt=""
                    draggable="false"
                    fetchPriority={opened ? 'auto' : 'low'}
                  />
                )}
              </span>
            )}
            <span className="pin-title">
              {name[lang]}
              <Icon name="upRight" size={13} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function ProjectNumbers() {
  const { t } = useSite();
  return (
    <div className="hero-numbers" role="group" aria-label={t('实际业务规模与项目概况', 'Production scale and portfolio')}>
      <p className="hero-totals">
        <span>
          <strong>{numbers.reviews}</strong> {t('场评聘', 'panel reviews')}
        </span>
        <span>
          <strong>{numbers.dossiers}+</strong> {t('份评审材料', 'review dossiers')}
        </span>
        <span>
          <strong>{numbers.trainees.toLocaleString('en-US')}</strong> {t('人次 AI 培训', 'AI trainees')}
        </span>
      </p>
      <ul className="hero-breakdown">
        <li>{numbers.projects} {t('个项目', 'projects')}</li>
        <li>{numbers.systems} {t('套大型系统', 'large systems')}</li>
        <li>{numbers.tools} {t('款工具', 'tools')}</li>
        <li>{numbers.games} {t('款游戏', 'games')}</li>
        <li>{numbers.apps} {t('款 App', 'app')}</li>
      </ul>
    </div>
  );
}

export function Hero() {
  const { t, lang, tick, openMedia, motion } = useSite();
  const [opened, setOpened] = useState(unfolded);
  useEffect(() => {
    unfolded = opened;
  }, [opened]);
  function toggle() {
    setOpened((v) => !v);
    tick(opened ? 'paper' : 'lift');
  }
  useEffect(() => {
    if (!opened) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpened(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [opened]);
  return (
    <div className="flight-opening">
      <section id="intro" className={'hero ' + (opened ? 'hero-open' : '')}>
        <div className="hero-field frame">
          <div className="hero-copy">
            <h1 className="hero-name" tabIndex={-1}>
              {lang === 'zh' ? (
                <>
                  <span>张</span>
                  <span>翼</span>
                  <span>飞</span>
                </>
              ) : (
                <>
                  Yifei <br />
                  Zhang
                </>
              )}
            </h1>
            <p className="hero-lead">
              {lang === 'zh' ? (
                <>
                  独立产品与 AI 系统构建者，
                  <br />
                  把业务规则写成软件，把 AI 落进团队。
                </>
              ) : (
                <>
                  Independent product engineer &amp; AI builder — turning complex organisational
                  rules into verifiable software.
                </>
              )}
            </p>
            <ProjectNumbers />
            <div className="hero-links">
              <Link className="quiet-link hero-primary" section="works">
                {t('浏览核心作品', 'Selected work')}
                <Icon name="down" size={17} />
              </Link>
              <button
                className="reel-trigger"
                aria-haspopup="dialog"
                onClick={() => openMedia({ product: 'ihr', index: 0 })}
              >
                <Icon name="screen" size={17} />
                {t('翻看系统实拍', 'View screens')}
              </button>
            </div>
          </div>
          <Aviary opened={opened} toggle={toggle} />
          <div className="hero-controls">
            <span className="flight-instruction">
              {motion && (
                <>
                  <Icon name="drag" size={17} />
                  {t('拖动飞鸟', 'Drag to rotate')}
                </>
              )}
            </span>
            <Link note="flight" id="flight-study" className="lab-access">
              <Magnet amt={3}>
                {t('拆解飞鸟 3D', 'Inspect 3D bird')}
                <Icon name="upRight" size={14} />
              </Magnet>
            </Link>
            <button className="explode" aria-pressed={opened} onClick={toggle}>
              <Magnet amt={3}>
                <Icon name={opened ? 'close' : 'structure'} size={18} />
                {opened ? t('收起', 'Hide works') : t('展开代表作', 'Show works')}
              </Magnet>
            </button>
          </div>
        </div>
        <ul className="proof-strip frame" aria-label={t('可验证交付', 'Verifiable proof')}>
          {proofStrip.map((item) => {
            const inner = (
              <>
                <span className="proof-tag mono">{item.tag[lang]}</span>
                <strong className="proof-label">{item.label[lang]}</strong>
                <Icon name={'film' in item ? 'play' : 'url' in item ? 'upRight' : 'expand'} size={14} />
              </>
            );
            return (
              <li key={item.id}>
                {'url' in item ? (
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {inner}
                  </a>
                ) : 'film' in item ? (
                  <button type="button" onClick={() => openMedia({ film: item.film })}>{inner}</button>
                ) : (
                  <button type="button" id={item.id} onClick={() => openMedia({ product: item.report, index: 0 })}>
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <Migration open={opened} />
    </div>
  );
}
