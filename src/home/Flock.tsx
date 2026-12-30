import { useRef, useEffect } from 'react';
import { useSite } from '../core/nav';

type Point = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  r: number;
  seed: number;
  wind: number;
  phase: number;
};
const tau = 2 * Math.PI;
const ink = '#191916';

/** Re-sample the real type after its font has loaded, keeping a dot's home
 * independent of both the local spring and the wave travelling across the line. */
function trace(width: number, height: number, narrow: boolean) {
  const buffer = document.createElement('canvas');
  const scale = 2;
  buffer.width = width * scale;
  buffer.height = height * scale;
  const g = buffer.getContext('2d', { willReadFrequently: true });
  if (!g) return { dots: [], gap: 3 };
  g.scale(scale, scale);
  const lines = narrow ? ['Yifei', 'Zhang'] : ['Yifei Zhang'];
  const size = 228;
  g.font = '700 ' + size + 'px "DM Sans", Arial, sans-serif';
  const kern: Record<string, number> = {
    Y: 0.038,
    i: 0.046,
    f: 0.065,
    e: 0.053,
    Z: 0.059,
    h: 0.052,
    a: 0.062,
    n: 0.052,
  };
  const track = (l: string) => -size * (kern[l] || 0.037);
  const advance = (line: string) =>
    Array.from(line).reduce((w, l) => w + g.measureText(l).width + track(l), -track(line.at(-1)!));
  const max = Math.max(...lines.map(advance));
  const scaleX = (width * 0.979) / max;
  const fullHeight = lines.length === 1 ? size * 0.96 : size * 1.745;
  const scaleY = Math.min(scaleX * 1.015, (height * 0.916) / fullHeight);
  g.translate(width / 2, (height - fullHeight * scaleY) * 0.5);
  g.scale(scaleX, scaleY);
  lines.forEach((line, i) => {
    let left = -advance(line) / 2;
    for (const glyph of line) {
      const box = g.measureText(glyph);
      g.fillText(glyph, left, size * (0.712 + i * 0.782));
      left += box.width + track(glyph);
    }
  });
  const alpha = g.getImageData(0, 0, buffer.width, buffer.height).data;
  const dots: Point[] = [];
  const gap = narrow ? Math.max(2.55, width / 166) : Math.max(2.4, width / 352);
  let hash = 761;
  const random = () => {
    hash = (hash * 16807) % 2147483647;
    return hash / 2147483647;
  };
  for (let row = 1; row < height / (gap * 0.871); row++) {
    const y = row * gap * 0.871;
    for (let col = 1; col < width / gap; col++) {
      const x = gap * (col + (row % 2) * 0.5);
      const opacity = alpha[(Math.round(y * scale) * buffer.width + Math.round(x * scale)) * 4 + 3];
      if (opacity < 34) continue;
      const frac = y / height;
      const r = gap * (0.499 - 0.151 * Math.pow(frac, 2.4)) * Math.min(1, 0.54 + opacity * 0.0022);
      dots.push({
        x,
        y,
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        r,
        seed: random(),
        phase: random() * tau,
        wind: random() - 0.35,
      });
    }
  }
  return { dots, gap };
}
export function Flock() {
  const { t, tick, motion } = useSite();
  const sheet = useRef<HTMLCanvasElement>(null);
  const release = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    const canvas = sheet.current!;
    const g = canvas.getContext('2d');
    if (!g) return;
    let width = 1,
      height = 1,
      ratio = 1,
      gap = 3,
      dots: Point[] = [];
    let pointerX = 0,
      pointerY = 0,
      active = false,
      visible = false,
      prev = 0,
      raf = 0,
      dead = false;
    let lastMove = -1e4,
      started = -1e4,
      atRest = true;
    function draw(now: number) {
      raf = 0;
      if (document.hidden || !visible) return;
      const dt = Math.max(0.005, Math.min(0.033, (now - prev) * 0.001));
      prev = now;
      const elapsed = (now - started) * 0.001;
      let moving = false;
      const work = motion && (active || now - lastMove < 1400 || !atRest || elapsed < 3.4);
      const radius = Math.min(112, Math.max(44, width * 0.081));
      const damp = Math.exp(-dt * 10);
      g!.setTransform(ratio, 0, 0, ratio, 0, 0);
      g!.clearRect(0, 0, width, height);
      g!.fillStyle = ink;
      g!.beginPath();
      for (const d of dots) {
        const phase = (elapsed - (d.x / width) * 0.92 - d.seed * 0.33) / 1.69;
        const gust = motion && phase >= 0 && phase < 1 ? Math.sin(phase * Math.PI) ** 1.38 : 0;
        let px = d.x,
          py = d.y,
          swing = 0;
        if (work) {
          const dx = d.x - pointerX,
            dy = d.y - pointerY,
            len2 = dx * dx + dy * dy;
          let tx = 0,
            ty = 0;
          if (active && len2 < radius * radius) {
            const distance = Math.sqrt(len2) || 1;
            const push = (1 - distance / radius) ** 1.6 * radius * (1.35 + d.seed * 0.6);
            tx = (dx / distance + 0.35) * push;
            ty = (dy / distance - 0.5) * push;
          }
          d.vx = (d.vx + (tx - d.dx) * 105 * dt) * damp;
          d.vy = (d.vy + (ty - d.dy) * 105 * dt) * damp;
          d.dx += d.vx * dt;
          d.dy += d.vy * dt;
          const energy = Math.abs(d.dx) + Math.abs(d.dy) + 0.1 * (Math.abs(d.vx) + Math.abs(d.vy));
          if (energy < 0.024) {
            d.dx = d.dy = d.vx = d.vy = 0;
          } else if (!active || now - lastMove < 1400) moving = true;
          px += d.dx;
          py += d.dy;
          swing = Math.min(1, energy * 0.038);
          if (gust > 0) {
            const cross = Math.sin((17 * d.x) / width + (14 * d.y) / height + 5 * phase);
            px += gust * (d.wind * width * 0.217 + (phase - 0.31) * width * 0.074);
            py +=
              gust *
              (-d.seed * 0.57 + 0.16 * cross + Math.sin(d.phase + phase * 7) * 0.22 + 0.185) *
              height;
            swing = Math.max(swing, gust);
          }
        }
        const border = swing
          ? Math.min(1, Math.min(px, width - px, py, height - py) / (9 * gap))
          : 1;
        if (border <= 0.01) continue;
        const r = d.r * (1 - swing * 0.33) * border;
        if (swing > 0.16 && d.seed > 0.911) {
          const wing = gap * (0.62 + 2.2 * swing) * border;
          const beat = (0.49 + 0.55 * Math.sin(d.phase + now * 0.014)) * wing;
          g!.moveTo(px - wing, py - beat);
          g!.quadraticCurveTo(px - wing * 0.4, py - beat * 0.74 - r * 0.66, px, py - r * 0.42);
          g!.quadraticCurveTo(
            px + wing * 0.4,
            py - beat * 0.91 - r * 0.83,
            px + wing,
            py - beat - r
          );
          g!.lineTo(px, py + r);
          g!.closePath();
        } else {
          g!.moveTo(px + r, py);
          g!.arc(px, py, r, 0, tau);
        }
      }
      g!.fill();
      atRest = !moving;
      if (motion && (moving || elapsed < 3.08 || now - lastMove < 1320)) wake();
    }
    function wake() {
      if (visible && !dead && !document.hidden && !raf) raf = requestAnimationFrame(draw);
    }
    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      ratio = Math.min(2.6, Math.max(1.65, devicePixelRatio));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ({ dots, gap } = trace(width, height, width / height < 3));
      wake();
    }
    function point(e: PointerEvent) {
      if (!motion || e.pointerType === 'touch') return;
      const b = canvas.getBoundingClientRect();
      pointerX = e.clientX - b.left;
      pointerY = e.clientY - b.top;
      active = true;
      lastMove = performance.now();
      wake();
    }
    function leave() {
      active = false;
      lastMove = performance.now();
      wake();
    }
    release.current = () => {
      if (!motion) return;
      started = performance.now();
      wake();
    };
    const size = new ResizeObserver(resize),
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        wake();
      });
    size.observe(canvas);
    observer.observe(canvas);
    void document.fonts
      .load('700 228px "DM Sans"', 'Yifei Zhang')
      .then(() => {
        if (!dead) resize();
      })
      .catch(() => {});
    document.addEventListener('visibilitychange', wake);
    canvas.addEventListener('pointermove', point);
    canvas.addEventListener('pointerleave', leave);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [motion]);
  return (
    <button
      disabled={!motion}
      className="flock"
      aria-label={t('Yifei Zhang，点一下让签名起飞', 'Yifei Zhang. Tap to scatter the signature')}
      onClick={() => {
        release.current?.();
        tick('lift');
      }}
    >
      <canvas ref={sheet}>Yifei Zhang</canvas>
    </button>
  );
}
