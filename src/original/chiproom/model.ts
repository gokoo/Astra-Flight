export const STEPS = 32;
export const SLOTS = 4;
export const MAX_SLOTS = 64;
export const MAX_PATTERNS = 64;
export const uid = () => crypto.randomUUID();
export const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));
export type Kind = "lead" | "bass" | "drums" | "chord";
export type Wave =
  | "pulse"
  | "square"
  | "triangle"
  | "sawtooth"
  | "sine"
  | "piano"
  | "musicbox"
  | "sample";
export interface Note {
  id: string;
  pitch: number;
  step: number;
  length: number;
  velocity: number;
  // Derived during arrangement for monophonic portamento; never required in files.
  slideFrom?: number;
}
export interface Pattern {
  id: string;
  name: string;
  notes: Note[];
}
export interface SampleZone {
  root: number;
  sample: string;
  loopStart?: number;
  loopEnd?: number;
}
export interface Preset {
  id: string;
  name: string;
  description: string;
  wave: Wave;
  brightness: number;
  release: number;
  bite: number;
  sample?: string;
  root?: number;
  loopStart?: number;
  loopEnd?: number;
  zones?: SampleZone[];
  gainDb?: number;
  reverb?: number;
  tuning?: number;
  glide?: number;
}
export interface Track {
  id: string;
  name: string;
  kind: Kind;
  preset: Preset;
  volume: number;
  pan: number;
  mute: boolean;
  solo: boolean;
  patterns: Pattern[];
  slots: (string | null)[];
}
export interface Project {
  format: "chiproom";
  version: 1;
  name: string;
  bpm: number;
  tracks: Track[];
  presets: Preset[];
}
export const COLORS: Record<Kind, string> = {
  lead: "#c3ee81",
  bass: "#b7a5ed",
  drums: "#eaaa79",
  chord: "#85c9d1",
};
export const ROLES: Record<Kind, string> = {
  lead: "主旋律",
  bass: "低音",
  drums: "鼓点",
  chord: "伴奏",
};
export const PRESETS: Preset[] = [
  {
    id: "pulse-01",
    name: "像素脉冲",
    description: "清脆、有棱角的主角声。",
    wave: "pulse",
    brightness: 72,
    release: 16,
    bite: 18,
  },
  {
    id: "square-01",
    name: "街机方波",
    description: "直接、有冲劲，适合短促旋律。",
    wave: "square",
    brightness: 60,
    release: 12,
    bite: 24,
  },
  {
    id: "saw-01",
    name: "霓虹锯齿",
    description: "明亮、饱满，适合战斗的高光时刻。",
    wave: "sawtooth",
    brightness: 58,
    release: 26,
    bite: 32,
  },
  {
    id: "bass-01",
    name: "三角低音",
    description: "扎实而温暖，托住整段节奏。",
    wave: "triangle",
    brightness: 32,
    release: 12,
    bite: 30,
  },
  {
    id: "bass-02",
    name: "咬劲贝斯",
    description: "带颗粒感的低音，短音更有力量。",
    wave: "square",
    brightness: 27,
    release: 9,
    bite: 53,
  },
  {
    id: "bell-01",
    name: "玻璃铃音",
    description: "干净的正弦声，为旋律留一点空气。",
    wave: "sine",
    brightness: 90,
    release: 65,
    bite: 0,
  },
  {
    id: "chord-01",
    name: "柔光和弦",
    description: "柔和的三角波，适合叠加几个音。",
    wave: "triangle",
    brightness: 47,
    release: 53,
    bite: 5,
  },
  {
    id: "drum-01",
    name: "像素鼓组",
    description: "底鼓、军鼓、踩镲、拍手与通鼓。",
    wave: "triangle",
    brightness: 70,
    release: 20,
    bite: 15,
  },
  {
    id: "piano-01",
    name: "温柔钢琴",
    description: "柔和的琴槌起音与逐渐散开的弦音，适合旋律和分解和弦。",
    wave: "piano",
    brightness: 62,
    release: 67,
    bite: 28,
    reverb: 28,
    tuning: 0,
  },
  {
    id: "piano-02",
    name: "旧房间钢琴",
    description: "稍暗、轻微失谐的琴弦，带一点旧录音的温度。",
    wave: "piano",
    brightness: 46,
    release: 78,
    bite: 46,
    reverb: 42,
    tuning: -12,
  },
  {
    id: "musicbox-01",
    name: "回忆音乐盒",
    description: "清脆的金属起音与缓缓消退的高音，不需要导入采样。",
    wave: "musicbox",
    brightness: 76,
    release: 82,
    bite: 28,
    reverb: 38,
    tuning: 0,
  },
  {
    id: "musicbox-02",
    name: "柔光钟琴",
    description: "更圆润的钟声，适合叠在钢琴旋律上。",
    wave: "musicbox",
    brightness: 52,
    release: 94,
    bite: 12,
    reverb: 46,
    tuning: 0,
  },
  {
    id: "bass-03",
    name: "滑音低音",
    description: "相连的单音平滑过渡，适合温暖的低音铺底。",
    wave: "sawtooth",
    brightness: 8,
    release: 6,
    bite: 85,
    reverb: 8,
    glide: 70,
  },
];
export function patternLabel(index: number) {
  return index < 26 ? String.fromCharCode(65 + index) : String(index + 1);
}
export const DRUMS = [
  { pitch: 42, name: "踩镲", hint: "细碎的节奏" },
  { pitch: 39, name: "拍手", hint: "加一点亮色" },
  { pitch: 38, name: "军鼓", hint: "清脆的重拍" },
  { pitch: 45, name: "通鼓", hint: "过渡与加花" },
  { pitch: 36, name: "底鼓", hint: "低沉的心跳" },
];
export function noteName(p: number) {
  return (
    ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"][p % 12] +
    (Math.floor(p / 12) - 1)
  );
}
export function pitches(kind: Kind, chromatic = false, notes: Note[] = []) {
  if (kind === "drums") return DRUMS.map((d) => d.pitch);
  const base = kind === "bass" ? 33 : 57;
  const lo = notes.length ? Math.min(...notes.map(n => n.pitch)) : base;
  const hi = notes.length ? Math.max(...notes.map(n => n.pitch)) : base + 24;
  const center = (lo + hi) / 2;
  const root = clamp(base + Math.round((center - base - 12) / 12) * 12, 0, 103);
  const first = Math.min(root, lo), last = Math.max(root + 24, hi);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
    .filter(
      (p) => chromatic || [0, 2, 3, 5, 7, 8, 10].includes(((p - base) % 12 + 12) % 12),
    )
    .reverse();
}
export function newProject(demo = false): Project {
  const kinds: Kind[] = ["lead", "bass", "drums", "chord"];
  const tracks = kinds.map((kind, i): Track => {
    const pat = { id: uid(), name: "片段 A", notes: [] };
    return {
      id: uid(),
      name: ROLES[kind],
      kind,
      preset: structuredClone(PRESETS[[0, 3, 7, 6][i]]),
      volume: [72, 75, 75, 48][i],
      pan: 0,
      mute: false,
      solo: false,
      patterns: [pat],
      slots: [pat.id, null, null, null],
    };
  });
  if (demo) {
    const add = (
      t: number,
      pitch: number,
      step: number,
      length = 1,
      velocity = 0.78,
    ) =>
      tracks[t].patterns[0].notes.push({
        id: uid(),
        pitch,
        step,
        length,
        velocity,
      });
    [
      [69, 0, 2],
      [72, 3, 1],
      [76, 4, 2],
      [74, 7, 1],
      [72, 8, 2],
      [69, 11, 1],
      [67, 12, 2],
      [64, 14, 2],
      [69, 16, 2],
      [72, 19, 1],
      [77, 20, 2],
      [76, 23, 1],
      [74, 24, 2],
      [72, 27, 1],
      [71, 28, 2],
      [69, 30, 2],
    ].forEach(([p, s, l]) => add(0, p, s, l));
    [0, 4, 8, 12, 16, 20, 24, 28].forEach((s, i) => {
      add(1, [45, 45, 41, 41, 48, 48, 43, 40][i], s, 2, 0.85);
      add(1, [57, 57, 53, 53, 60, 60, 55, 52][i], s + 3, 1, 0.55);
    });
    for (let s = 0; s < 32; s += 2) add(2, 42, s, 1, s % 4 === 0 ? 0.48 : 0.3);
    [0, 8, 16, 22, 24, 30].forEach((s) => add(2, 36, s, 1, 0.9));
    [4, 12, 20, 28].forEach((s) => add(2, 38, s, 1, 0.7));
    [
      [57, 60, 64],
      [53, 57, 60],
      [60, 64, 67],
      [55, 59, 62],
    ].forEach((c, i) => c.forEach((p) => add(3, p, i * 8, 6, 0.4)));
  }
  return {
    format: "chiproom",
    version: 1,
    name: demo ? "练习曲 · 第一场遭遇" : "我的第一段旋律",
    bpm: 144,
    tracks,
    presets: [],
  };
}
export function activeTracks(project: Project) {
  const solo = project.tracks.some((t) => t.solo);
  return project.tracks.filter((t) => !t.mute && (!solo || t.solo));
}
export function arrangeNotes(
  project: Project,
  mode: "pattern" | "song",
  patternIndex = 0,
) {
  const arranged = activeTracks(project).flatMap((track) => {
    if (mode === "pattern")
      return (track.patterns[patternIndex]?.notes ?? []).map((note) => ({
        track,
        note,
      }));
    return track.slots.flatMap((id, slot) =>
      (track.patterns.find((p) => p.id === id)?.notes ?? []).map((n) => ({
        track,
        note: { ...n, step: n.step + slot * STEPS },
      })),
    );
  });
  for (const track of activeTracks(project)) {
    if (!(track.preset.glide ?? 0)) continue;
    const events = arranged.filter((e) => e.track.id === track.id).sort((a, b) => a.note.step - b.note.step);
    events.forEach((event, i) => {
      const previous = events[i - 1]?.note;
      if (previous && previous.step + previous.length >= event.note.step && previous.pitch !== event.note.pitch)
        event.note = { ...event.note, slideFrom: previous.pitch };
    });
  }
  return arranged;
}
export function songSteps(project: Project) {
  return (
    Math.max(
      1,
      ...project.tracks.flatMap((t) => t.slots.map((p, i) => (p ? i + 1 : 0))),
    ) * STEPS
  );
}
export function editNote(
  notes: Note[],
  id: string,
  patch: Partial<Note>,
): Note[] {
  return notes.map((n) =>
    n.id === id
      ? {
          ...n,
          ...patch,
          step: clamp(Math.round(patch.step ?? n.step), 0, 31),
          length: clamp(
            Math.round(patch.length ?? n.length),
            1,
            32 - clamp(Math.round(patch.step ?? n.step), 0, 31),
          ),
        }
      : n,
  );
}
function obj(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("文件结构不正确");
  return value as Record<string, unknown>;
}
function str(v: unknown, max = 100) {
  if (typeof v !== "string" || v.length > max)
    throw Error("文件中的名称或标识无效");
  return v;
}
function num(v: unknown, lo: number, hi: number) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi)
    throw Error("文件包含超出范围的数值");
  return v;
}
function integer(v: unknown, lo: number, hi: number) {
  const n = num(v, lo, hi);
  if (!Number.isInteger(n)) throw Error("音符位置必须是整数");
  return n;
}
function list(v: unknown, max: number) {
  if (!Array.isArray(v) || v.length > max)
    throw Error("文件内容过大或格式不正确");
  return v;
}
function unique(items: { id: string }[]) {
  if (new Set(items.map((i) => i.id)).size !== items.length)
    throw Error("文件包含重复标识");
}
export function validatePreset(value: unknown): Preset {
  const v = obj(value);
  const wave = str(v.wave) as Wave;
  if (
    ![
      "pulse",
      "square",
      "triangle",
      "sawtooth",
      "sine",
      "sample",
      "piano",
      "musicbox",
    ].includes(wave)
  )
    throw Error("不支持这种音源类型");
  const preset: Preset = {
    id: str(v.id),
    name: str(v.name, 50),
    description:
      typeof v.description === "string"
        ? v.description.slice(0, 150)
        : "自定义音色",
    wave,
    brightness: num(v.brightness, 0, 100),
    release: num(v.release, 0, 100),
    bite: num(v.bite, 0, 100),
  };
  if (v.gainDb !== undefined) preset.gainDb = num(v.gainDb, -24, 24);
  if (v.reverb !== undefined) preset.reverb = num(v.reverb, 0, 100);
  if (v.tuning !== undefined) preset.tuning = num(v.tuning, -100, 100);
  if (v.glide !== undefined) preset.glide = num(v.glide, 0, 100);
  if (wave === "sample") {
    const validateZone = (z: Record<string, unknown>): SampleZone => {
      const sample = str(z.sample, 4_000_000);
      if (!/^data:audio\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/.test(sample))
        throw Error("采样必须是内嵌的音频数据");
      const result: SampleZone = { sample, root: integer(z.root, 12, 108) };
      if (z.loopStart !== undefined || z.loopEnd !== undefined) {
        result.loopStart = num(z.loopStart, 0, 12);
        result.loopEnd = num(z.loopEnd, 0, 12);
        if (result.loopEnd <= result.loopStart)
          throw Error("采样循环终点必须晚于起点");
      }
      return result;
    };
    if (v.zones !== undefined) {
      preset.zones = list(v.zones, 32).map((z) => validateZone(obj(z)));
      if (!preset.zones.length) throw Error("多重采样音色至少需要一个采样");
      if (new Set(preset.zones.map((z) => z.root)).size !== preset.zones.length)
        throw Error("采样根音重复");
    } else Object.assign(preset, validateZone(v));
  }
  return preset;
}
export function parseProject(text: string): Project {
  if (text.length > 24_000_000) throw Error("工程文件超过 24 MB");
  const p = obj(JSON.parse(text));
  if (p.format !== "chiproom" || p.version !== 1)
    throw Error("请选择 CHIPROOM v1 工程文件");
  const tracks = list(p.tracks, 8).map((value) => {
    const t = obj(value);
    const kind = str(t.kind) as Kind;
    if (!["lead", "bass", "drums", "chord"].includes(kind))
      throw Error("不支持的音轨类型");
    const patterns = list(t.patterns, MAX_PATTERNS).map((value) => {
      const pat = obj(value);
      const notes = list(pat.notes, 512).map((value) => {
        const n = obj(value);
        const step = integer(n.step, 0, 31);
        return {
          id: str(n.id),
          pitch: integer(n.pitch, 0, 127),
          step,
          length: integer(n.length, 1, 32 - step),
          velocity: num(n.velocity, 0.01, 1),
        };
      });
      unique(notes);
      return { id: str(pat.id), name: str(pat.name, 50), notes };
    });
    if (!patterns.length) throw Error("每条轨道需要至少一个片段");
    unique(patterns);
    const slots = list(t.slots, MAX_SLOTS).map((v) =>
      v === null ? null : str(v),
    );
    if (
      slots.length < 1 ||
      slots.some((id) => id !== null && !patterns.some((p) => p.id === id))
    )
      throw Error("编排中有缺失的片段");
    if (typeof t.mute !== "boolean" || typeof t.solo !== "boolean")
      throw Error("音轨状态不正确");
    return {
      id: str(t.id),
      name: str(t.name, 50),
      kind,
      preset: validatePreset(t.preset),
      volume: num(t.volume, 0, 100),
      pan: num(t.pan, -1, 1),
      mute: t.mute,
      solo: t.solo,
      patterns,
      slots,
    };
  });
  if (tracks.length !== 4 || new Set(tracks.map((t) => t.kind)).size !== 4)
    throw Error("本版本工程需要旋律、低音、鼓点、伴奏四条音轨");
  unique(tracks);
  if (tracks.some((t) => t.patterns.length !== tracks[0].patterns.length))
    throw Error("不同音轨的片段组数量不一致");
  if (tracks.some((t) => t.slots.length !== tracks[0].slots.length))
    throw Error("不同音轨的编排长度不一致");
  const presets = list(p.presets, 32).map(validatePreset);
  unique(presets);
  return {
    format: "chiproom",
    version: 1,
    name: str(p.name, 80),
    bpm: integer(p.bpm, 60, 220),
    tracks,
    presets,
  };
}
export function parsePack(text: string): Preset[] {
  if (text.length > 12_000_000) throw Error("音色包超过 12 MB");
  const p = obj(JSON.parse(text));
  if (p.format !== "chiproom-pack" || p.version !== 1)
    throw Error("请选择 CHIPROOM v1 音色包");
  const presets = list(p.presets, 16).map(validatePreset);
  if (!presets.length) throw Error("音色包中没有音色");
  unique(presets);
  return presets;
}
export function download(data: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
