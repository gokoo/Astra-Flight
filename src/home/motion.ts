export type View = { mode: number; part: number; yaw: number; tilt: number; zoom: number };
export interface Pose {
  viewer?: View;
  x: number;
  y: number;
  dragX: number;
  dragY: number;
  beat: number;
  open: number;
  scroll: number;
  glow: number;
  sweep: number;
  time: number;
  breath: number;
  enter: number;
}
