import {
  arrangeNotes,
  newProject,
  STEPS,
  SLOTS,
  MAX_SLOTS,
  patternLabel,
  uid,
  type Project,
} from "./model.ts";
const bytes = (s: string) => [...s].map((c) => c.charCodeAt(0));
const be = (n: number, count: number) =>
  Array.from({ length: count }, (_, i) => (n >> ((count - i - 1) * 8)) & 255);
function vlq(n: number) {
  const b = [n & 127];
  while ((n >>= 7)) b.unshift((n & 127) | 128);
  return b;
}
const chunk = (name: string, data: number[]) => [
  ...bytes(name),
  ...be(data.length, 4),
  ...data,
];
export function exportMidi(
  project: Project,
  mode: "pattern" | "song",
  index: number,
) {
  const ppq = 480;
  const tempo = Math.round(60000000 / project.bpm);
  const tracks = [
    chunk("MTrk", [
      0,
      255,
      81,
      3,
      ...be(tempo, 3),
      0,
      255,
      88,
      4,
      4,
      2,
      24,
      8,
      0,
      255,
      47,
      0,
    ]),
  ];
  project.tracks.forEach((t, i) => {
    const channel = t.kind === "drums" ? 9 : i;
    const events = arrangeNotes(project, mode, index)
      .filter((e) => e.track.id === t.id)
      .flatMap(({ note: n }) => [
        {
          time: (n.step * ppq) / 4,
          data: [0x90 | channel, n.pitch, Math.round(n.velocity * 127)],
        },
        {
          time: ((n.step + n.length) * ppq) / 4,
          data: [0x80 | channel, n.pitch, 0],
        },
      ]);
    events.sort((a, b) => a.time - b.time || a.data[0] - b.data[0]);
    const name = Array.from(new TextEncoder().encode(t.name));
    let last = 0;
    const data = [
      0,
      255,
      3,
      ...vlq(name.length),
      ...name,
      0,
      0xc0 | channel,
      [80, 38, 0, 89][i],
      0,
      0xb0 | channel,
      7,
      Math.round((t.volume / 100) * 127),
      0,
      0xb0 | channel,
      10,
      Math.round((t.pan + 1) * 63.5),
    ];
    events.forEach((e) => {
      data.push(...vlq(e.time - last), ...e.data);
      last = e.time;
    });
    data.push(0, 255, 47, 0);
    tracks.push(chunk("MTrk", data));
  });
  return new Uint8Array([
    ...chunk("MThd", [...be(1, 2), ...be(tracks.length, 2), ...be(ppq, 2)]),
    ...tracks.flat(),
  ]);
}
export function importMidi(buffer: ArrayBuffer): {
  project: Project;
  notice: string;
} {
  const data = new DataView(buffer);
  let pos = 0;
  const need = (n: number) => {
    if (pos + n > data.byteLength) throw Error("MIDI 文件不完整");
  };
  const read = () => {
    need(1);
    return data.getUint8(pos++);
  };
  const u16 = () => {
    need(2);
    const n = data.getUint16(pos);
    pos += 2;
    return n;
  };
  const u32 = () => {
    need(4);
    const n = data.getUint32(pos);
    pos += 4;
    return n;
  };
  const text = (n: number) =>
    Array.from({ length: n }, () => String.fromCharCode(read())).join("");
  const variable = () => {
    let v = 0;
    for (let i = 0; i < 4; i++) {
      const c = read();
      v = (v << 7) | (c & 127);
      if (!(c & 128)) return v;
    }
    throw Error("无效的 MIDI 时间编码");
  };
  if (text(4) !== "MThd") throw Error("不是标准 MIDI 文件");
  const header = u32();
  if (header < 6) throw Error("MIDI 头部无效");
  const format = u16();
  const count = u16();
  const ppq = u16();
  if (format > 1 || count > 128 || ppq & 0x8000 || !ppq)
    throw Error("支持标准 PPQ MIDI 格式 0 / 1");
  pos += header - 6;
  const result: {
    pitch: number;
    start: number;
    end: number;
    velocity: number;
    channel: number;
  }[] = [];
  let tempo = 500000;
  let tempoCount = 0;
  let unsupported = false;
  let meter = false;
  for (let t = 0; t < count; t++) {
    if (text(4) !== "MTrk") throw Error("MIDI 轨道无效");
    const size = u32();
    const end = pos + size;
    if (end > data.byteLength) throw Error("MIDI 轨道被截断");
    let time = 0,
      running = 0;
    const held = new Map<
      string,
      { pitch: number; start: number; velocity: number; channel: number }[]
    >();
    while (pos < end) {
      time += variable();
      let status = read();
      if (status < 128) {
        if (!running) throw Error("MIDI 状态无效");
        pos--;
        status = running;
      } else if (status < 240) running = status;
      if (status === 255) {
        const type = read();
        const len = variable();
        need(len);
        if (type === 81 && len === 3) {
          const value =
            (data.getUint8(pos) << 16) |
            (data.getUint8(pos + 1) << 8) |
            data.getUint8(pos + 2);
          if (tempoCount++ === 0) tempo = value;
        }
        if (
          type === 88 &&
          len >= 2 &&
          (data.getUint8(pos) !== 4 || data.getUint8(pos + 1) !== 2)
        )
          meter = true;
        pos += len;
        running = 0;
        continue;
      }
      if (status === 240 || status === 247) {
        const len = variable();
        need(len);
        pos += len;
        running = 0;
        unsupported = true;
        continue;
      }
      const type = status & 240,
        channel = status & 15;
      const a = read();
      const b = type === 192 || type === 208 ? 0 : read();
      if (a > 127 || b > 127) throw Error("MIDI 数据字节无效");
      const key = channel + ":" + a;
      if (type === 144 && b > 0) {
        const h = held.get(key) ?? [];
        h.push({ pitch: a, start: time, velocity: b / 127, channel });
        held.set(key, h);
      } else if (type === 128 || (type === 144 && b === 0)) {
        const h = held.get(key)?.shift();
        if (h) result.push({ ...h, end: time });
      } else if ([160, 176, 208, 224].includes(type)) unsupported = true;
      if (result.length > 200000) throw Error("MIDI 音符数量过多");
    }
    if (pos !== end) throw Error("MIDI 事件超出轨道边界");
  }
  const project = newProject();
  project.name = "导入的 MIDI";
  project.bpm = Math.max(60, Math.min(220, Math.round(60000000 / tempo)));
  const lastStep = result.reduce(
    (max, n) => Math.max(max, Math.round((n.end / ppq) * 4)),
    1,
  );
  const slotCount = Math.max(
    SLOTS,
    Math.min(MAX_SLOTS, Math.ceil(lastStep / STEPS)),
  );
  project.tracks.forEach((t) => {
    t.patterns = Array.from({ length: slotCount }, (_, i) => ({
      id: uid(),
      name: "片段 " + patternLabel(i),
      notes: [],
    }));
    t.slots = t.patterns.map((p) => p.id);
  });
  const melodicChannels = [
    ...new Set(result.filter((n) => n.channel !== 9).map((n) => n.channel)),
  ];
  let dropped = 0;
  result.forEach((n) => {
    const step = Math.round((n.start / ppq) * 4);
    if (step >= STEPS * slotCount) {
      dropped++;
      return;
    }
    const end = Math.max(step + 1, Math.round((n.end / ppq) * 4));
    const idx =
      n.channel === 9
        ? 2
        : n.pitch < 55
          ? 1
          : melodicChannels.indexOf(n.channel) > 0
            ? 3
            : 0;
    for (let cursor = step; cursor < Math.min(end, STEPS * slotCount); ) {
      const slot = Math.floor(cursor / STEPS),
        local = cursor % STEPS,
        len = Math.min(end - cursor, STEPS - local);
      const notes = project.tracks[idx].patterns[slot].notes;
      if (notes.length >= 512) {
        dropped++;
        break;
      }
      notes.push({
        id: uid(),
        pitch: n.pitch,
        step: local,
        length: len,
        velocity: n.velocity,
      });
      cursor += len;
    }
  });
  return {
    project,
    notice: `已导入 ${result.length - dropped} 个音符，按十六分音符网格整理到 4 条轨道。使用本站音色。${dropped ? "超出 128 小节或容量的音符未导入。" : ""}${tempoCount > 1 ? "速度变化使用首个速度。" : ""}${meter ? "拍号统一为 4/4。" : ""}${unsupported ? "踏板、弯音与其他控制器暂未还原。" : ""}`,
  };
}
