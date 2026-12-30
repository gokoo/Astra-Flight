import { useEffect, useRef } from 'react';
import { useSite } from '../core/nav';
import { smooth, clamp } from '../core/animation';

// The flock is a function of the scroll position alone. Reverse scrolling returns
// every wing to precisely the same location. No scroll event is cancelled.
const tau = Math.PI * 2;
let state = 437;
const sample = () => {
  state = (state * 48271) % 2147483647;
  return state / 2147483647;
};
const formation = Array.from({ length: 680 }, (_, i) => ({
  lag: i < 72 ? i / 72 : sample() * 0.84 + sample() * 0.16,
  angle: sample() * tau,
  radius: Math.pow(sample(), 1.55),
  size:
    i < 72
      ? 0.54 + sample() ** 2 * 1.56
      : i < 255
        ? 0.26 + sample() * 0.32
        : 0.16 + sample() * 0.25,
  feather: i < 255,
  ink: i % 13 === 2 && i < 210,
}));
function bezier(t: number, a: number, b: number, c: number, d: number) {
  const q = 1 - t;
  return a * q * q * q + 3 * b * t * q * q + 3 * c * t * t * q + d * t * t * t;
}

export function Migration({ open }: { open: boolean }) {
  const { motion } = useSite(),
    paint = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!motion || open) return;
    const sheet = paint.current!,
      hero = sheet.parentElement!,
      sun = hero.querySelector<HTMLElement>('.solar-print')!;
    // The flock settles on the orange stop beside the next heading below the hero.
    const track = document.querySelector<HTMLElement>(
      '.exhibition .arrival, .practice-section .arrival, .capabilities .arrival'
    )!;
    const pen = sheet.getContext('2d');
    if (!pen || !track) return;
    let requested = 0,
      wasOn = false;
    const wide = matchMedia('(min-width: 961px) and (min-height: 625px)');
    function draw() {
      requested = 0;
      const distance = hero.offsetHeight;
      const delta = scrollY / distance;
      if (!wide.matches || delta < 0.07 || delta >= 1.006) {
        if (wasOn) pen!.clearRect(0, 0, sheet.width, sheet.height);
        wasOn = false;
        return;
      }
      const b = sheet.getBoundingClientRect(),
        w = b.width,
        h = b.height;
      if (!w || !h) return;
      const stop = track.getBoundingClientRect(),
        disk = sun.getBoundingClientRect();
      const factor = Math.min(devicePixelRatio, 1.65);
      if (sheet.width !== Math.round(w * factor) || sheet.height !== Math.round(h * factor)) {
        sheet.width = Math.round(w * factor);
        sheet.height = Math.round(h * factor);
      }
      const g = pen!;
      wasOn = true;
      g.setTransform(factor, 0, 0, factor, 0, 0);
      g.clearRect(0, 0, w, h);
      const speed = smooth(0.04, 0.993, delta);
      const firstX = disk.left + disk.width * 0.48 - b.left;
      const firstY = disk.top + disk.height * 0.88 - b.top;
      const lastX = stop.left - b.left + stop.width / 2;
      const lastY = stop.top - b.top + stop.height / 2;
      const ridge = lastY - h * 0.15;
      const join = lastX + W(0.052);
      const scale = clamp(w / 1440, 0.8, 1.49);
      const path = (a: number) => {
        if (a < 0.64) {
          const k = a / 0.64;
          return [
            bezier(k, firstX, W(0.594), join + W(0.017), join),
            bezier(k, firstY, firstY + 0.184 * h, ridge - 0.19 * h, ridge),
          ];
        }
        const k = (a - 0.64) / 0.36;
        return [
          bezier(k, join, join - W(0.01), lastX + W(0.024), lastX),
          bezier(k, ridge, ridge + 0.091 * h, lastY - 0.053 * h, lastY),
        ];
      };
      function W(x: number) {
        return w * x;
      }
      for (const point of formation) {
        const u = speed * 1.93 - point.lag * 0.93;
        if (u < 0 || u > 1) continue;
        const a = clamp(u);
        const [x, y] = path(a),
          [dx, dy] = path(a + 0.001);
        const height = scale * smooth(0.009, 0.135, a) * (1 - smooth(0.84, 1, a));
        const arc = point.angle + 3.55 * a + 0.68 * Math.sin(7 * a + point.lag * 4.5);
        const radius =
          point.radius *
          (13 + 47 * Math.sin(point.lag * Math.PI)) *
          height *
          (0.87 + 0.23 * Math.sin(a * 14));
        const px = x + radius * Math.cos(arc),
          py = y + radius * Math.sin(arc) * 0.8;
        const beat = Math.sin(a * 24 + point.angle);
        const r = point.size * height;
        g.fillStyle = point.ink ? '#201e19' : '#f94919';
        g.beginPath();
        if (point.feather) {
          g.save();
          g.translate(px, py);
          g.rotate(Math.atan2(dy - y, dx - x) - Math.PI / 2 + 0.27 * beat);
          const flap = 0.92 + 0.24 * beat;
          g.scale(r * flap, r);
          g.moveTo(-10, -3.9 + beat * 2);
          g.quadraticCurveTo(-5.4, -3.8, 0, 1.3);
          g.quadraticCurveTo(3, -3.26, 10, -4.1 - beat * 2);
          g.quadraticCurveTo(4.1, -0.4, 0.41, 5);
          g.lineTo(-0.4, 5);
          g.quadraticCurveTo(-4, -0.08, -10, -3.9 + beat * 2);
          g.fill();
          g.restore();
        } else {
          g.arc(px, py, Math.max(0.1, r * 3.8), 0, tau);
          g.fill();
        }
      }
    }
    function update() {
      if (!requested && wide.matches && (wasOn || window.scrollY <= hero.offsetHeight * 1.15))
        requested = requestAnimationFrame(draw);
    }
    function resize() {
      cancelAnimationFrame(requested);
      requested = requestAnimationFrame(draw);
    }
    const changes = new ResizeObserver(resize);
    changes.observe(hero);
    changes.observe(track);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(requested);
      changes.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', resize);
      pen.clearRect(0, 0, sheet.width, sheet.height);
    };
  }, [motion, open]);
  return motion && !open ? <canvas ref={paint} className="migration" aria-hidden="true" /> : null;
}
