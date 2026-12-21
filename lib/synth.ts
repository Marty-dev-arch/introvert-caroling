/**
 * A small Web Audio "choir": no audio files, every sound is synthesized.
 *
 * - lead    : always on, a soft triangle "music box" voice with a little vibrato
 * - soprano : sparkly bell an octave up
 * - alto    : a warm sine doubling the melody, slightly detuned for chorus
 * - tenor   : a soft filtered square an octave down
 * - bass    : a plucked note on each bar's downbeat
 * - bells   : sleigh-bell ticks on the beat for the faster carols
 * - band    : the instruments the carolers carry (lib/band.ts): tambourine on
 *             the backbeat, a tin-can drum on the downbeat, maracas on every
 *             half beat, jingle bells on the beat
 *
 * Notes are scheduled a little ahead of time (lookahead scheduler), so timing
 * stays tight even if the main thread is busy. Start playback from a user
 * gesture or once the browser has allowed the audio context to run.
 */
import type { Carol } from "./carols";
import { bandHits, type Instrument } from "./band";
import type { VoicePart } from "./characters";
import { midiToFrequency } from "./music";
import { buildTimeline, type TimedNote, type Timeline } from "./timeline";

let sharedContext: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedContext) {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedContext = new Ctx();
    // iOS: keep playing even when the ringer switch is on silent.
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";
  }
  return sharedContext;
}

const noiseBuffers = new WeakMap<AudioContext, AudioBuffer>();

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.25), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buffer);
  }
  return buffer;
}

type VoiceOptions = {
  type: OscillatorType;
  gain: number;
  /** Bell-like: fast attack, natural decay, ignores note length. */
  pluck?: boolean;
  detune?: number;
  vibrato?: boolean;
  lowpass?: number;
};

export type PlayerOptions = {
  /** The choir's voice parts; duplicates are fine. */
  parts: readonly VoicePart[];
  /** Stop after this beat (for previews). Defaults to the whole carol. */
  toBeat?: number;
  /** Seconds between start() and the first beat. */
  delay?: number;
  /** The instruments the carolers carry; each plays along softly. */
  band?: readonly Instrument[];
  /** Master volume, 0–1. Defaults to 1. */
  volume?: number;
  onEnd?: () => void;
};

const LOOKAHEAD = 0.2;
const LOOKAHEAD_HIDDEN = 1.5;

export class CarolPlayer {
  readonly timeline: Timeline;
  private readonly parts: Set<VoicePart>;
  private readonly band: Set<Instrument>;
  private readonly endBeat: number;
  private readonly spb: number;
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private bus: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private startAt = 0;
  private melodyIndex = 0;
  private bassIndex = 0;
  private bellBeat = 0;
  private bandStep = 0;
  private timer: number | undefined;
  private muted = false;
  private done = false;

  constructor(
    carol: Carol,
    private readonly options: PlayerOptions,
  ) {
    this.timeline = buildTimeline(carol);
    this.parts = new Set(options.parts);
    this.band = new Set(options.band ?? []);
    this.endBeat = Math.min(options.toBeat ?? this.timeline.total, this.timeline.total);
    this.spb = 60 / carol.bpm;
  }

  private get volume() {
    return Math.min(1, Math.max(0, this.options.volume ?? 1));
  }

  /** Seconds per beat. */
  get beatSeconds() {
    return this.spb;
  }

  /** Current position in beats (negative during the start delay). */
  beatNow(): number {
    if (!this.ctx) return -Infinity;
    return (this.ctx.currentTime - this.startAt) / this.spb;
  }

  start() {
    const ctx = getAudioContext();
    void ctx.resume();
    this.ctx = ctx;

    // out → compressor → speakers; bus → out (dry) + bus → echo → out (wet)
    const out = ctx.createGain();
    out.gain.value = this.muted ? 0 : this.volume;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    out.connect(comp).connect(ctx.destination);

    const bus = ctx.createGain();
    bus.gain.value = 0.9;
    bus.connect(out);

    const echo = ctx.createDelay(1);
    echo.delayTime.value = 0.19;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2600;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    bus.connect(echo);
    echo.connect(tone).connect(feedback).connect(echo);
    tone.connect(wet).connect(out);

    this.out = out;
    this.bus = bus;
    this.nodes = [out, comp, bus, echo, feedback, tone, wet];
    this.startAt = ctx.currentTime + (this.options.delay ?? 0.15);

    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.out) this.out.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
  }

  stop() {
    if (this.done) return;
    this.done = true;
    window.clearInterval(this.timer);
    const { ctx, out, nodes } = this;
    if (ctx && out) {
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      window.setTimeout(() => nodes.forEach((n) => n.disconnect()), 400);
    }
  }

  private time(beat: number) {
    return this.startAt + beat * this.spb;
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || this.done) return;
    const horizon = ctx.currentTime + (document.hidden ? LOOKAHEAD_HIDDEN : LOOKAHEAD);
    const { notes, bass } = this.timeline;

    while (this.melodyIndex < notes.length) {
      const n = notes[this.melodyIndex];
      if (n.start >= this.endBeat - 1e-6 || this.time(n.start) > horizon) break;
      this.playMelody(n);
      this.melodyIndex++;
    }

    if (this.parts.has("bass")) {
      while (this.bassIndex < bass.length) {
        const n = bass[this.bassIndex];
        if (n.start >= this.endBeat - 1e-6 || this.time(n.start) > horizon) break;
        this.voice(n, n.midi, { type: "triangle", gain: 0.28, pluck: true });
        this.bassIndex++;
      }
    }

    if (this.band.size) {
      // Half-beat steps from the first beat to the end.
      while (this.bandStep / 2 < this.endBeat - 1e-6 && this.time(this.bandStep / 2) <= horizon) {
        this.playBand(this.bandStep);
        this.bandStep += 1;
      }
    }

    // Sleigh bells for the faster carols, unless a caroler already has jingle bells.
    if (this.timeline.bpm >= 130 && !this.band.has("bells")) {
      while (this.bellBeat < this.endBeat - 1e-6 && this.time(this.bellBeat) <= horizon) {
        const strong = this.bellBeat % this.timeline.meter === 0;
        this.bells(this.time(this.bellBeat), strong ? 0.07 : 0.035);
        this.bellBeat += 1;
      }
    }

    if (ctx.currentTime > this.time(this.endBeat) + 0.8) {
      this.stop();
      this.options.onEnd?.();
    }
  }

  private playMelody(n: TimedNote) {
    this.voice(n, n.midi, { type: "triangle", gain: 0.2, vibrato: true });
    if (this.parts.has("soprano")) this.voice(n, n.midi + 12, { type: "sine", gain: 0.09, pluck: true });
    if (this.parts.has("alto")) this.voice(n, n.midi, { type: "sine", gain: 0.11, detune: 9 });
    if (this.parts.has("tenor")) this.voice(n, n.midi - 12, { type: "square", gain: 0.04, lowpass: 1300 });
  }

  private voice(note: TimedNote, midi: number, o: VoiceOptions) {
    const ctx = this.ctx!;
    const t = Math.max(this.time(note.start), ctx.currentTime);
    const beats = Math.min(note.beats, this.endBeat - note.start);
    const dur = Math.max(0.08, beats * this.spb);

    const osc = ctx.createOscillator();
    osc.type = o.type;
    osc.frequency.value = midiToFrequency(midi);
    if (o.detune) osc.detune.value = o.detune;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    let end: number;
    if (o.pluck) {
      env.gain.linearRampToValueAtTime(o.gain, t + 0.006);
      end = t + Math.min(Math.max(dur + 0.25, 0.35), 1.8);
      env.gain.exponentialRampToValueAtTime(0.0001, end);
    } else {
      env.gain.linearRampToValueAtTime(o.gain, t + 0.02);
      env.gain.setTargetAtTime(o.gain * 0.65, t + 0.02, 0.1);
      const release = t + Math.max(dur - 0.04, 0.03);
      env.gain.setTargetAtTime(0, release, 0.05);
      end = release + 0.35;
    }

    let head: AudioNode = osc;
    if (o.lowpass) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = o.lowpass;
      head.connect(filter);
      head = filter;
    }
    head.connect(env).connect(this.bus!);

    if (o.vibrato && dur > 0.35) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.4;
      const depth = ctx.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(7, t + Math.min(0.35, dur)); // cents, eases in
      lfo.connect(depth).connect(osc.detune);
      lfo.start(t);
      lfo.stop(end);
    }

    osc.start(t);
    osc.stop(end);
    osc.onended = () => env.disconnect();
  }

  /** One half-beat of the carolers' band (see bandHits). */
  private playBand(step: number) {
    const t = this.time(step / 2);
    for (const hit of bandHits(step, this.timeline, this.band)) {
      if (hit.sound === "thump") this.thump(t, hit.gain);
      else if (hit.sound === "jingle") this.jingle(t, hit.gain);
      else if (hit.sound === "shaker") this.shaker(t, hit.gain);
      else this.bells(t, hit.gain);
    }
  }

  /** A tin-can drum: a low sine that drops in pitch. */
  private thump(t: number, gain: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.16);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(env).connect(this.bus!);
    osc.start(t);
    osc.stop(t + 0.25);
    osc.onended = () => env.disconnect();
  }

  /** Filtered noise: the body of the tambourine and maracas sounds. */
  private noise(t: number, gain: number, type: BiquadFilterType, frequency: number, length: number, q = 1) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    src.connect(filter).connect(env).connect(this.bus!);
    src.start(t);
    src.stop(t + length + 0.02);
    src.onended = () => env.disconnect();
  }

  /** Tambourine: a bright rattle of jingles. */
  private jingle(t: number, gain: number) {
    this.noise(t, gain, "bandpass", 9000, 0.16, 1.5);
    this.noise(t + 0.018, gain * 0.6, "highpass", 6500, 0.1);
  }

  /** Maracas: a short dry shake. */
  private shaker(t: number, gain: number) {
    this.noise(t, gain, "bandpass", 5200, 0.07, 0.9);
  }

  private bells(t: number, gain: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    src.connect(hp).connect(env).connect(this.bus!);
    src.start(t);
    src.stop(t + 0.15);
    src.onended = () => env.disconnect();
  }
}
