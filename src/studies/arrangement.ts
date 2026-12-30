import { PRESETS, noteName, newProject, type Project } from '../original/chiproom/model';
export const voices = [0, 5, 2, 8];
export const initialStudy = () => {
  const data = newProject(true);
  data.name = 'Flight · First Encounter';
  return data;
};
export const leadLine = (song: Project) => song.tracks[0].patterns[0].notes.map((n) => n.pitch);
export type Sequence = {
  a: number[];
  b: number[] | null;
  split: boolean;
  bpm: number;
  tone: number;
  solo: boolean;
};
export function arrange(source: Project, settings: Sequence): Project {
  const out = structuredClone(source);
  out.bpm = settings.bpm;
  out.tracks.forEach((track, i) => {
    const a = track.patterns[0];
    const independent = settings.split && settings.b !== null;
    const b = structuredClone(a);
    b.id = a.id + '-b';
    b.name = 'B';
    b.notes = b.notes.map((n) => ({ ...n, id: n.id + '-b' }));
    if (i === 0) {
      for (const [pat, pitches] of [
        [a, settings.a],
        [b, settings.b ?? settings.a],
      ] as const) {
        pat.notes = pat.notes
          .map((v, k) => ({ ...v, pitch: pitches[k] }))
          .filter((n) => n.pitch > 0);
      }
      track.solo = settings.solo;
      track.preset = structuredClone(PRESETS[voices[settings.tone]]);
    }
    if (independent) track.patterns.push(b);
    track.slots[1] = independent && i === 0 ? b.id : a.id;
  });
  return out;
}
export function pitchName(n: number) {
  return !n ? '—' : noteName(n).replace('#', '♯');
}
export function hardwarePitch(n: number) {
  return n === 72 ? 12 : n % 12;
}
