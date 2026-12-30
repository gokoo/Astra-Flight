export const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export function smooth(a: number, b: number, t: number) {
  const n = clamp((t - a) / (b - a));
  return n * n * (3 - 2 * n);
}
export function approach(from: number, to: number, dt: number, tau = 0.125) {
  return to + (from - to) * Math.exp(-dt / tau);
}
export class Spring {
  value: number;
  velocity = 0;
  target: number;
  constructor(
    at = 0,
    readonly stiffness = 208,
    readonly drag = 25.2
  ) {
    this.value = this.target = at;
  }
  update(dt: number) {
    let time = Math.min(0.06, dt);
    while (time > 0) {
      const step = Math.min(1 / 120, time);
      this.velocity +=
        (this.stiffness * (this.target - this.value) - this.drag * this.velocity) * step;
      this.value += this.velocity * step;
      time -= step;
    }
    if (Math.abs(this.target - this.value) < 0.0001 && Math.abs(this.velocity) < 0.0005)
      this.set(this.target);
    return this.value;
  }
  set(n: number) {
    this.target = this.value = n;
    this.velocity = 0;
  }
}
