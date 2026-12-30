import { saveCanvas } from '../core/io';
import type { View } from '../home/motion';

export const angles = (yaw: number) => Math.round((((yaw * 180) / Math.PI) % 360) + 360) % 360;
const partNames = ['All parts', 'Flight feathers', 'Wing joints', 'Optics', 'Tail fan', 'Fuselage'];
const printNames = ['Alloy', 'Radiograph', 'Wireframe'];

export function printFlight(bird: HTMLCanvasElement, view: View, amount: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 2000;
  canvas.height = 2500;
  const g = canvas.getContext('2d')!;
  const bg = '#141517',
    ivory = '#f6f5ef',
    orange = '#fd542a';
  g.fillStyle = bg;
  g.fillRect(0, 0, 2000, 2500);
  g.save();
  g.translate(116, 116);
  g.scale(3.54, 3.54);
  g.fillStyle = orange;
  g.fill(new Path2D('M1 1h13l13 18-7 8L1 1Zm17 0h12l5 7-6 8-11-15Zm20 1h11L21 39H7L28 16 38 2Z'));
  g.restore();
  g.fillStyle = ivory;
  g.textAlign = 'right';
  g.font = '500 43px Plex, monospace';
  g.fillText('YIFEI ZHANG', 1880, 160);
  g.fillText('2026', 1880, 219);
  g.textAlign = 'left';
  g.strokeStyle = '#646769';
  g.lineWidth = 2;
  g.beginPath();
  for (let x = 120; x <= 1881; x += 1760) {
    for (let y = 356; y <= 2052; y += 1696) {
      g.moveTo(x - 26, y);
      g.lineTo(x + 26, y);
      g.moveTo(x, y - 26);
      g.lineTo(x, y + 26);
    }
  }
  g.stroke();
  g.save();
  g.translate(1000, 1194);
  g.beginPath();
  for (let i = 0; i < 144; i++) {
    g.moveTo(0, -852);
    g.lineTo(0, i % 12 === 0 ? -816 : -838);
    g.rotate((Math.PI * 2) / 144);
  }
  g.stroke();
  g.restore();
  const glow = g.createRadialGradient(1000, 1186, 78, 1000, 1186, 900);
  glow.addColorStop(0, '#282e3450');
  glow.addColorStop(1, '#262c3000');
  g.fillStyle = glow;
  g.fillRect(0, 230, 2000, 1840);
  g.drawImage(bird, 0, 394, 2000, 1600);
  const n = String(angles(view.yaw)).padStart(3, '0');
  g.fillStyle = ivory;
  g.font = '700 142px "DM Sans", sans-serif';
  g.fillText('In Flight', 110, 2260);
  g.font = '500 42px "DM Sans", sans-serif';
  g.fillText(partNames[view.part] + '   /   ' + printNames[view.mode], 121, 2360);
  g.textAlign = 'right';
  g.font = '400 40px Plex, monospace';
  g.fillStyle = orange;
  g.fillText('YAW   ' + n + '°', 1876, 2218);
  g.fillStyle = ivory;
  g.fillText('PITCH ' + Math.round((view.tilt * 180) / Math.PI) + '°', 1876, 2283);
  g.fillText('SPLIT ' + amount + '%', 1876, 2348);
  return saveCanvas(canvas, 'Yifei-Flight-' + n + '-' + printNames[view.mode] + '.png');
}
