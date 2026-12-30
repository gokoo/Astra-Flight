import {
  activeTracks,
  arrangeNotes,
  songSteps,
  STEPS,
  type Note,
  type Project,
  type Track,
} from "./model";

type Context = AudioContext | OfflineAudioContext;
const frequency = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);
const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
const sampleCache = new Map<string, AudioBuffer>();
const roomCache = new WeakMap<
  AudioNode,
  { input: ConvolverNode; dispose: () => void }
>();
const roomImpulseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
function room(ctx: Context, output: AudioNode) {
  const cached = roomCache.get(output);
  if (cached) return cached.input;
  let impulse = roomImpulseCache.get(ctx);
  if (!impulse) {
    const size = Math.ceil(ctx.sampleRate * 2.4);
    impulse = ctx.createBuffer(2, size, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = new Float32Array(size);
      let seed = 83917 + channel * 6571,
        smooth = 0;
      const delay = Math.round(ctx.sampleRate * 0.018);
      for (let i = delay; i < size; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        smooth = smooth * 0.38 + ((seed / 4294967296) * 2 - 1) * 0.62;
        data[i] =
          smooth *
          Math.exp((-3.9 * i) / ctx.sampleRate) *
          Math.min(1, (i - delay) / 700);
      }
      impulse.copyToChannel(data, channel);
    }
    roomImpulseCache.set(ctx, impulse);
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  convolver.connect(output);
  roomCache.set(output, {
    input: convolver,
    dispose: () => convolver.disconnect(),
  });
  return convolver;
}
function releaseSeconds(track: Track) {
  if (track.kind === "drums") return 0.04;
  const acoustic =
    track.preset.wave === "piano" || track.preset.wave === "musicbox";
  return acoustic
    ? 0.05 + (track.preset.release / 100) * 2.8
    : 0.018 + (track.preset.release / 100) * 0.75;
}
export function renderTail(project: Project) {
  return Math.max(
    1,
    ...activeTracks(project).map(
      (t) => releaseSeconds(t) + ((t.preset.reverb ?? 0) > 0 ? 2.4 : 0),
    ),
  );
}
function noise(ctx: Context) {
  let b = noiseCache.get(ctx);
  if (b) return b;
  b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.5), ctx.sampleRate);
  const data = b.getChannelData(0);
  let seed = 72613;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 4294967296) * 2 - 1;
  }
  noiseCache.set(ctx, b);
  return b;
}
function master(ctx: Context, volume: number) {
  const input = ctx.createGain();
  input.gain.value = volume;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -8;
  limiter.knee.value = 8;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  input.connect(limiter).connect(ctx.destination);
  return {
    input,
    dispose: () => {
      roomCache.get(input)?.dispose();
      roomCache.delete(input);
      input.disconnect();
      limiter.disconnect();
    },
  };
}
export async function loadSample(ctx: Context, data: string) {
  let b = sampleCache.get(data);
  if (b) return b;
  const comma = data.indexOf(",");
  const bytes = Uint8Array.from(atob(data.slice(comma + 1)), (c) =>
    c.charCodeAt(0),
  );
  b = await ctx.decodeAudioData(bytes.buffer);
  if (b.duration > 12) throw Error("乐器采样请控制在 12 秒以内");
  sampleCache.set(data, b);
  return b;
}
export async function prepare(ctx: Context, project: Project) {
  await Promise.all(
    project.tracks
      .flatMap(
        (t) =>
          t.preset.zones?.map((z) => z.sample) ??
          (t.preset.sample ? [t.preset.sample] : []),
      )
      .map((sample) => loadSample(ctx, sample)),
  );
}

// The same voice graph is used for live playback, keyboard audition and WAV rendering.
export function voice(
  ctx: Context,
  output: AudioNode,
  track: Track,
  note: Note,
  at: number,
  duration: number,
) {
  if (track.volume === 0) return;
  const preset = track.preset;
  const amp = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const pan = ctx.createStereoPanner();
  pan.pan.value = track.pan;
  filter.type = "lowpass";
  filter.frequency.value = 300 + Math.pow(preset.brightness / 100, 1.5) * 14000;
  filter.Q.value = 0.65;
  const gain =
    note.velocity *
    10 ** ((preset.gainDb ?? 0) / 20) *
    (track.volume / 100) *
    (track.kind === "drums" ? 0.52 : track.kind === "chord" ? 0.17 : 0.24);
  const isDrum = track.kind === "drums";
  const release = releaseSeconds(track);
  const sources: AudioScheduledSourceNode[] = [];
  const nodes: AudioNode[] = [amp, filter, pan];
  let tail = duration + release;
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 0.006);
  amp.gain.setValueAtTime(gain * 0.8, at + Math.max(0.008, duration - 0.015));
  amp.gain.exponentialRampToValueAtTime(0.00001, at + tail);
  filter.connect(amp).connect(pan).connect(output);
  if ((preset.reverb ?? 0) > 0) {
    const send = ctx.createGain();
    send.gain.value = (preset.reverb! / 100) * 0.72;
    pan.connect(send).connect(room(ctx, output));
    nodes.push(send);
  }
  const tuning = 2 ** ((preset.tuning ?? 0) / 1200);
  const connectOsc = (wave: OscillatorType, freq: number, level = 1) => {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, at);
    if (!isDrum && note.slideFrom !== undefined && (preset.glide ?? 0) > 0) {
      osc.frequency.setValueAtTime(freq * 2 ** ((note.slideFrom - note.pitch) / 12), at);
      osc.frequency.exponentialRampToValueAtTime(freq, at + Math.min(duration, preset.glide! * 0.006));
    }
    const g = ctx.createGain();
    g.gain.value = level;
    osc.connect(g).connect(filter);
    nodes.push(g);
    sources.push(osc);
    return osc;
  };
  if (isDrum && preset.wave !== "sample") {
    amp.gain.cancelScheduledValues(at);
    amp.gain.setValueAtTime(0.00001, at);
    amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.00001), at + 0.003);
    if (note.pitch === 36 || note.pitch === 45) {
      tail = note.pitch === 36 ? 0.3 : 0.22;
      filter.frequency.value = 800 + (800 * preset.brightness) / 100;
      const osc = connectOsc("sine", note.pitch === 36 ? 155 : 240);
      osc.frequency.exponentialRampToValueAtTime(
        note.pitch === 36 ? 43 : 85,
        at + 0.13,
      );
    } else {
      tail = note.pitch === 42 ? 0.075 : note.pitch === 39 ? 0.15 : 0.19;
      const src = ctx.createBufferSource();
      src.buffer = noise(ctx);
      sources.push(src);
      src.connect(filter);
      filter.type = "highpass";
      filter.frequency.value =
        note.pitch === 42 ? 5500 : note.pitch === 39 ? 1100 : 650;
      if (note.pitch === 38) connectOsc("triangle", 170, 0.3);
    }
    tail *= 0.65 + preset.release / 100;
    amp.gain.exponentialRampToValueAtTime(0.00001, at + tail);
  } else if (preset.wave === "sample") {
    const zone =
      preset.zones?.reduce((best, z) =>
        Math.abs(z.root - note.pitch) < Math.abs(best.root - note.pitch)
          ? z
          : best,
      ) ?? preset;
    const b = zone.sample && sampleCache.get(zone.sample);
    if (!b) {
      nodes.forEach((n) => n.disconnect());
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = isDrum
      ? 1
      : tuning * 2 ** ((note.pitch - (zone.root ?? 60)) / 12);
    if (zone.loopStart !== undefined && zone.loopEnd !== undefined && !isDrum) {
      src.loop = true;
      src.loopStart = Math.min(zone.loopStart, b.duration);
      src.loopEnd = Math.min(zone.loopEnd, b.duration);
    }
    if (isDrum) {
      tail = b.duration;
      amp.gain.cancelScheduledValues(at);
      amp.gain.setValueAtTime(gain, at);
      amp.gain.setValueAtTime(gain, at + Math.max(0, tail - 0.006));
      amp.gain.linearRampToValueAtTime(0.00001, at + tail);
    }
    src.connect(filter);
    sources.push(src);
  } else if (preset.wave === "piano" || preset.wave === "musicbox") {
    const piano = preset.wave === "piano";
    const fundamental = frequency(note.pitch) * tuning;
    const hardness = preset.bite / 100;
    const ratios = piano
      ? [1, 2, 3, 4, 5, 6, 7, 8]
      : [1, 2, 3, 4.01, 5.43, 8.92];
    const levels = piano
      ? [0.9, 0.43, 0.24, 0.135, 0.082, 0.05, 0.03, 0.016]
      : [1, 0.18, 0.11, 0.07, 0.14, 0.038];
    const addPartial = (
      freq: number,
      level: number,
      decay: number,
      detune = 0,
    ) => {
      if (freq > ctx.sampleRate * 0.46) return;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, at);
      osc.detune.value = detune;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0.00001, at);
      envelope.gain.linearRampToValueAtTime(
        Math.max(0.00002, level),
        at + (piano ? 0.003 : 0.0015),
      );
      envelope.gain.exponentialRampToValueAtTime(
        Math.max(0.00001, level * 0.004),
        at + Math.max(0.02, decay),
      );
      osc.connect(envelope).connect(filter);
      nodes.push(envelope);
      sources.push(osc);
    };
    ratios.forEach((ratio, i) => {
      const stretch = piano ? Math.sqrt(1 + 0.00009 * ratio * ratio) : 1;
      const level =
        levels[i] * (i ? 0.65 + hardness * 0.65 + note.velocity * 0.25 : 1);
      const decay =
        ((piano ? 3.2 + preset.release / 50 : 2.8 + preset.release / 35) *
          (440 / fundamental) ** 0.22) /
        (1 + i * (piano ? 0.38 : 0.55));
      addPartial(
        fundamental * ratio * stretch,
        level * (piano && i < 3 ? 0.77 : 1),
        decay,
      );
      if (piano && i < 3)
        addPartial(
          fundamental * ratio * stretch,
          level * 0.23,
          decay * 0.92,
          (i % 2 ? -1 : 1) * (1 + hardness * 5),
        );
    });
    // The short hammer/tine attack is synthesized; no song audio or sample bank is used.
    const strike = ctx.createBufferSource();
    strike.buffer = noise(ctx);
    const strikeGain = ctx.createGain();
    strikeGain.gain.setValueAtTime(
      piano ? 0.016 + hardness * 0.026 : 0.006,
      at,
    );
    strikeGain.gain.exponentialRampToValueAtTime(0.00001, at + 0.025);
    strike.connect(strikeGain).connect(filter);
    nodes.push(strikeGain);
    sources.push(strike);
  } else {
    const osc = connectOsc(
      preset.wave === "pulse" ? "square" : preset.wave,
      frequency(note.pitch) * tuning,
    );
    if (preset.wave === "pulse") {
      const real = new Float32Array(65);
      const imag = new Float32Array(65);
      const width = 0.23;
      for (let n = 1; n < 65; n++) {
        real[n] = (2 * Math.sin(2 * Math.PI * n * width)) / (Math.PI * n);
        imag[n] = (2 * (1 - Math.cos(2 * Math.PI * n * width))) / (Math.PI * n);
      }
      osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));
    }
    if (preset.bite > 0) {
      const harmonic = connectOsc(
        "sine",
        frequency(note.pitch) * tuning * 2,
        (preset.bite / 100) * 0.28,
      );
      harmonic.detune.value = 3;
    }
  }
  let remaining = sources.length;
  sources.forEach((src) => {
    src.onended = () => {
      src.disconnect();
      if (--remaining === 0) nodes.forEach((n) => n.disconnect());
    };
    src.start(at);
    src.stop(at + tail + 0.015);
  });
}

export class AudioEngine {
  context: AudioContext | null = null;
  private bus: ReturnType<typeof master> | null = null;
  private previewBus: ReturnType<typeof master> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private nextStep = 0;
  private events: { time: number; step: number; duration: number }[] = [];
  private generation = 0;
  running = false;
  private level = 0.72;
  async ready() {
    if (!this.context)
      this.context = new AudioContext({ latencyHint: "interactive" });
    if (this.context.state === "suspended") await this.context.resume();
    return this.context;
  }
  setVolume(value: number) {
    this.level = value;
    for (const b of [this.bus, this.previewBus])
      if (b && this.context)
        b.input.gain.setTargetAtTime(value, this.context.currentTime, 0.015);
  }
  async preview(track: Track, pitch: number, duration = 0.25) {
    const ctx = await this.ready();
    const samples =
      track.preset.zones?.map((z) => z.sample) ??
      (track.preset.sample ? [track.preset.sample] : []);
    await Promise.all(samples.map((sample) => loadSample(ctx, sample)));
    if (!this.previewBus) this.previewBus = master(ctx, this.level);
    voice(
      ctx,
      this.previewBus.input,
      { ...track, mute: false },
      { id: "preview", pitch, step: 0, length: 1, velocity: 0.72 },
      ctx.currentTime + 0.005,
      duration,
    );
  }
  async start(
    get: () => {
      project: Project;
      mode: "pattern" | "song";
      index: number;
      loop: boolean;
    },
    onEnd: () => void,
  ) {
    this.stop();
    const generation = this.generation;
    const ctx = await this.ready();
    await prepare(ctx, get().project);
    if (generation !== this.generation) return;
    this.bus = master(ctx, this.level);
    this.running = true;
    this.nextStep = 0;
    this.nextTime = ctx.currentTime + 0.06;
    this.events = [];
    const tick = () => {
      if (!this.running || !this.bus) return;
      const { project, mode, index, loop } = get();
      const total = mode === "song" ? songSteps(project) : STEPS;
      const seconds = 60 / project.bpm / 4;
      // Avoid an audible burst of late notes when the browser returns from suspension.
      if (this.nextStep < total && this.nextTime < ctx.currentTime - 0.1)
        this.nextTime = ctx.currentTime + 0.025;
      while (this.nextTime < ctx.currentTime + 0.12) {
        if (this.nextStep >= total) {
          if (loop) this.nextStep = 0;
          else {
            if (ctx.currentTime >= this.nextTime + renderTail(project)) {
              this.stop();
              onEnd();
            }
            break;
          }
        }
        for (const { track, note } of arrangeNotes(project, mode, index)) {
          if (note.step !== this.nextStep) continue;
          voice(ctx, this.bus!.input, track, note, this.nextTime,
            note.length * seconds * ((track.preset.glide ?? 0) > 0 ? 1 : 0.93));
        }
        this.events.push({
          time: this.nextTime,
          step: this.nextStep,
          duration: seconds,
        });
        this.nextTime += seconds;
        this.nextStep++;
      }
      this.events = this.events.filter((e) => e.time > ctx.currentTime - 0.5);
    };
    tick();
    this.timer = setInterval(tick, 25);
  }
  position() {
    if (!this.running || !this.context) return -1;
    const time = this.context.currentTime;
    const e = [...this.events].reverse().find((e) => e.time <= time);
    return e ? e.step + Math.min(1, (time - e.time) / e.duration) : 0;
  }
  stop() {
    this.generation++;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.running = false;
    this.events = [];
    const b = this.bus;
    this.bus = null;
    if (b && this.context) {
      b.input.gain.cancelScheduledValues(this.context.currentTime);
      b.input.gain.setTargetAtTime(0, this.context.currentTime, 0.008);
      setTimeout(() => b.dispose(), 100);
    }
  }
  async render(
    project: Project,
    mode: "pattern" | "song",
    index: number,
    loop: boolean,
  ) {
    const sec = 60 / project.bpm / 4;
    const steps = mode === "song" ? songSteps(project) : STEPS;
    const duration = steps * sec;
    // Render two passes for a loop so the exported region includes the previous pass's tails.
    const rounds = loop
      ? Math.max(2, Math.ceil(renderTail(project) / duration) + 1)
      : 1;
    const ctx = new OfflineAudioContext(
      2,
      Math.ceil((duration * rounds + (loop ? 0 : renderTail(project))) * 44100),
      44100,
    );
    const out = master(ctx, 0.85);
    await prepare(ctx, project);
    const events = arrangeNotes(project, mode, index);
    for (let r = 0; r < rounds; r++)
      events.forEach(({ track, note }) =>
        voice(
          ctx,
          out.input,
          track,
          note,
          r * duration + note.step * sec,
          note.length * sec * ((track.preset.glide ?? 0) > 0 ? 1 : 0.93),
        ),
      );
    const buffer = await ctx.startRendering();
    out.dispose();
    return wav(buffer, loop ? Math.round((rounds - 1) * duration * 44100) : 0);
  }
}
export function wav(buffer: AudioBuffer, start = 0) {
  const length = buffer.length - start;
  const channels = buffer.numberOfChannels;
  const data = new ArrayBuffer(44 + length * channels * 2);
  const view = new DataView(data);
  const write = (at: number, text: string) =>
    [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + length * channels * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, length * channels * 2, true);
  const samples = Array.from({ length: channels }, (_, i) =>
    buffer.getChannelData(i),
  );
  let offset = 44;
  for (let i = start; i < buffer.length; i++)
    for (let c = 0; c < channels; c++) {
      const value = Math.max(-1, Math.min(1, samples[c][i]));
      view.setInt16(
        offset,
        Math.round(value * (value < 0 ? 32768 : 32767)),
        true,
      );
      offset += 2;
    }
  return data;
}
