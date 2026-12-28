// 16-bit / 32-bit FM & chiptune-inspired synthesized audio engine.

let audioCtx: AudioContext | null = null;
let muted = false;
let sfxVolume = 0.85;
let musicVolume = 0.5;
let bossMusicMode = false;
let sfxGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;
let musicStep = 0;

function ensureContext(ignoreMute = false): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ignoreMute && muted) return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
    sfxGain = audioCtx.createGain();
    sfxGain.gain.setValueAtTime(muted ? 0 : sfxVolume, audioCtx.currentTime);
    sfxGain.connect(audioCtx.destination);
    musicGain = audioCtx.createGain();
    musicGain.gain.setValueAtTime(muted ? 0 : musicVolume * 0.36, audioCtx.currentTime);
    musicGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getContext(): AudioContext | null {
  return ensureContext(false);
}

function getSfxDest(ctx: AudioContext): AudioNode {
  return sfxGain ?? ctx.destination;
}

function createNoiseBuffer(ctx: AudioContext, duration = 0.2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  // Stepped LFSR-style coarse noise for 16-bit crunch
  let held = 0;
  for (let i = 0; i < length; i++) {
    if (i % 4 === 0) held = Math.random() * 2 - 1;
    data[i] = held;
  }
  return buffer;
}

let musicReverb: ConvolverNode | null = null;
let musicDry: GainNode | null = null;
let musicWet: GainNode | null = null;

function createGorgeImpulse(ctx: AudioContext, duration = 2.4, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
    }
  }
  return impulse;
}

function getMusicBus(ctx: AudioContext): { dry: AudioNode; wet: AudioNode } {
  if (!musicGain) {
    return { dry: ctx.destination, wet: ctx.destination };
  }
  if (!musicDry || !musicWet || !musicReverb) {
    musicDry = ctx.createGain();
    musicDry.gain.setValueAtTime(0.72, ctx.currentTime);
    musicDry.connect(musicGain);

    musicReverb = ctx.createConvolver();
    musicReverb.buffer = createGorgeImpulse(ctx, 2.3, 2.4);

    musicWet = ctx.createGain();
    musicWet.gain.setValueAtTime(0.55, ctx.currentTime);
    musicWet.connect(musicReverb);
    musicReverb.connect(musicGain);
  }
  return { dry: musicDry, wet: musicWet };
}

function syncGains(): void {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  if (sfxGain) {
    sfxGain.gain.cancelScheduledValues(now);
    sfxGain.gain.setTargetAtTime(muted ? 0 : sfxVolume, now, 0.05);
  }
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(now);
    const target = muted ? 0 : musicVolume * (bossMusicMode ? 0.56 : 0.44);
    musicGain.gain.setTargetAtTime(target, now, 0.14);
  }
}

export function setMuted(value: boolean): void {
  muted = value;
  syncGains();
}

export function setSfxVolume(value: number): void {
  sfxVolume = Math.max(0, Math.min(1, value));
  syncGains();
}

export function setMusicVolume(value: number): void {
  musicVolume = Math.max(0, Math.min(1, value));
  syncGains();
}

export function setBossMusicMode(isBoss: boolean): void {
  if (bossMusicMode === isBoss) return;
  bossMusicMode = isBoss;
  syncGains();
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = window.setInterval(scheduleDarkFantasyStep, bossMusicMode ? 260 : 390);
  }
}

export function isMuted(): boolean {
  return muted;
}

// Cinematic Dark Fantasy soundtrack in D Phrygian / Harmonic Minor
// Exploration: atmospheric kithara arpeggios, mournful solo flute/tagelharpa, warm choir pad & distant taiko
// Boss Fight: pounding double war drums, brassy tritone choir, urgent ostinato & distant bronze anvil clangs
const CALM_CHORDS = [
  [73.42, 110.0, 146.83, 174.61], // Dm
  [58.27, 87.31, 116.54, 146.83], // Bb
  [65.41, 98.0, 130.81, 164.81],  // C (actually Dorian/epic lift)
  [55.0, 82.41, 110.0, 138.59],   // A (harmonic tension back to Dm)
];

const BOSS_CHORDS = [
  [73.42, 103.83, 146.83, 174.61], // Dm(b5) dread
  [77.78, 116.54, 155.56, 185.0],  // Eb Phrygian clash
  [65.41, 98.0, 130.81, 155.56],   // Cm dark march
  [55.0, 82.41, 110.0, 138.59],    // A dominant tension
];

const KITHARA_CALM = [
  293.66, 349.23, 440.0, 349.23, 293.66, 220.0, 261.63, 220.0,
  233.08, 293.66, 349.23, 293.66, 233.08, 174.61, 220.0, 174.61,
  261.63, 329.63, 392.0, 329.63, 261.63, 196.0, 220.0, 261.63,
  220.0, 277.18, 329.63, 277.18, 220.0, 164.81, 196.0, 146.83,
];

const KITHARA_BOSS = [
  146.83, 146.83, 220.0, 155.56, 146.83, 146.83, 233.08, 220.0,
  155.56, 155.56, 233.08, 174.61, 155.56, 155.56, 220.0, 196.0,
  130.81, 130.81, 196.0, 155.56, 130.81, 130.81, 220.0, 196.0,
  110.0, 164.81, 220.0, 233.08, 220.0, 164.81, 155.56, 146.83,
];

const LEAD_CALM: (number | null)[] = [
  587.33, null, null, 523.25, 440.0, null, 349.23, null,
  392.0, null, 440.0, null, 349.23, null, null, null,
  466.16, null, null, 440.0, 392.0, null, 349.23, null,
  329.63, null, 293.66, null, 277.18, null, 293.66, null,
];

const LEAD_BOSS: (number | null)[] = [
  587.33, null, 622.25, null, 587.33, 523.25, 440.0, null,
  466.16, null, 523.25, null, 466.16, 440.0, 392.0, null,
  587.33, null, 698.46, null, 622.25, 587.33, 523.25, null,
  440.0, null, 554.37, null, 622.25, null, 440.0, null,
];

function scheduleDarkFantasyStep(): void {
  if (muted || musicVolume <= 0 || !audioCtx || !musicGain || audioCtx.state !== 'running') {
    return;
  }
  const now = audioCtx.currentTime;
  const bus = getMusicBus(audioCtx);
  const step = musicStep++;
  const stepDur = bossMusicMode ? 0.26 : 0.39;
  const barStep = step % 8;
  const barIdx = Math.floor(step / 8) % 4;
  const chords = bossMusicMode ? BOSS_CHORDS : CALM_CHORDS;
  const chord = chords[barIdx];

  // 1. Deep Bowed Cello + Atmospheric Dark Choir Pad (changes every 8 steps)
  if (barStep === 0) {
    const padDur = stepDur * 8.4;
    chord.forEach((freq, i) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const detuneOsc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const env = audioCtx.createGain();

      const isBass = i === 0;
      osc.type = isBass || bossMusicMode ? 'sawtooth' : 'triangle';
      detuneOsc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      detuneOsc.frequency.setValueAtTime(freq * (isBass ? 1.003 : 1.005), now);

      filter.type = isBass ? 'lowpass' : 'bandpass';
      if (isBass) {
        filter.frequency.setValueAtTime(bossMusicMode ? 240 : 175, now);
        filter.frequency.linearRampToValueAtTime(bossMusicMode ? 420 : 280, now + padDur * 0.45);
        filter.frequency.linearRampToValueAtTime(160, now + padDur);
      } else {
        // Choir formant resonance
        filter.Q.setValueAtTime(bossMusicMode ? 2.4 : 1.8, now);
        filter.frequency.setValueAtTime(bossMusicMode ? 520 : 420, now);
        filter.frequency.linearRampToValueAtTime(bossMusicMode ? 880 : 620, now + padDur * 0.5);
        filter.frequency.linearRampToValueAtTime(380, now + padDur);
      }

      const peak = isBass
        ? bossMusicMode ? 0.16 : 0.13
        : bossMusicMode ? 0.08 : 0.055;
      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(peak, now + padDur * 0.28);
      env.gain.exponentialRampToValueAtTime(0.0008, now + padDur);

      osc.connect(filter);
      detuneOsc.connect(filter);
      filter.connect(env);
      env.connect(bus.dry);
      env.connect(bus.wet);

      osc.start(now);
      detuneOsc.start(now);
      osc.stop(now + padDur + 0.08);
      detuneOsc.stop(now + padDur + 0.08);
    });
  }

  // 2. Ancient Kithara / Lute Plucked Arpeggio (gives warm rhythmic movement)
  const kithara = bossMusicMode ? KITHARA_BOSS : KITHARA_CALM;
  const playPluck = bossMusicMode ? true : step % 2 === 0 || step % 8 === 7;
  if (playPluck) {
    const freq = kithara[step % kithara.length];
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    osc.type = bossMusicMode ? 'sawtooth' : 'triangle';
    harmonic.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bossMusicMode ? 2100 : 1650, now);
    filter.frequency.exponentialRampToValueAtTime(bossMusicMode ? 360 : 280, now + 0.55);

    const pluckPeak = bossMusicMode ? 0.075 : 0.085;
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(pluckPeak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0008, now + (bossMusicMode ? 0.34 : 0.72));

    const hGain = audioCtx.createGain();
    hGain.gain.setValueAtTime(0.28, now);
    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(env);
    env.connect(bus.dry);
    env.connect(bus.wet);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.78);
    harmonic.stop(now + 0.78);
  }

  // 3. Expressive Haunting Lead Melody (bowed tagelharpa / ancient flute with gentle vibrato)
  const leadArr = bossMusicMode ? LEAD_BOSS : LEAD_CALM;
  const leadFreq = leadArr[step % leadArr.length];
  if (leadFreq) {
    const dur = bossMusicMode ? stepDur * 2.2 : stepDur * 3.1;
    const osc = audioCtx.createOscillator();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    const env = audioCtx.createGain();

    osc.type = bossMusicMode ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(leadFreq * 0.992, now);
    osc.frequency.linearRampToValueAtTime(leadFreq, now + 0.09);

    lfo.frequency.setValueAtTime(bossMusicMode ? 5.6 : 4.2, now);
    lfoGain.gain.setValueAtTime(leadFreq * 0.011, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bossMusicMode ? 1850 : 1250, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + dur);

    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(bossMusicMode ? 0.075 : 0.068, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(bus.wet);
    env.connect(bus.dry);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.06);
    lfo.stop(now + dur + 0.06);
  }

  // 4. Epic Taiko War Drums
  const drumAccent = bossMusicMode
    ? barStep === 0 || barStep === 2 || barStep === 4 || barStep === 6 || barStep === 7
    : barStep === 0 || barStep === 5;
  if (drumAccent) {
    const drum = audioCtx.createOscillator();
    const dEnv = audioCtx.createGain();
    const isStrong = barStep === 0;
    drum.type = 'sine';
    drum.frequency.setValueAtTime(
      bossMusicMode ? (isStrong ? 124 : 88) : isStrong ? 96 : 74,
      now
    );
    drum.frequency.exponentialRampToValueAtTime(30, now + 0.28);
    dEnv.gain.setValueAtTime(
      bossMusicMode ? (isStrong ? 0.28 : 0.16) : isStrong ? 0.2 : 0.11,
      now
    );
    dEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    drum.connect(dEnv);
    dEnv.connect(bus.dry);
    if (isStrong) dEnv.connect(bus.wet);
    drum.start(now);
    drum.stop(now + 0.36);
  }

  // 5. Distant Bronze Anvil / Shield Clang on Boss Downbeats
  if (bossMusicMode && (barStep === 0 || barStep === 4)) {
    const clang = audioCtx.createBufferSource();
    clang.buffer = createNoiseBuffer(audioCtx, 0.25);
    const cFilter = audioCtx.createBiquadFilter();
    cFilter.type = 'bandpass';
    cFilter.Q.setValueAtTime(7.5, now);
    cFilter.frequency.setValueAtTime(barStep === 0 ? 1180 : 1480, now);
    const cEnv = audioCtx.createGain();
    cEnv.gain.setValueAtTime(0.055, now);
    cEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    clang.connect(cFilter);
    cFilter.connect(cEnv);
    cEnv.connect(bus.wet);
    clang.start(now);
    clang.stop(now + 0.24);
  }
}

export function startDarkFantasyMusic(): void {
  const ctx = ensureContext(false);
  if (!ctx) return;
  syncGains();
  if (musicTimer === null) {
    scheduleDarkFantasyStep();
    musicTimer = window.setInterval(scheduleDarkFantasyStep, bossMusicMode ? 260 : 390);
  }
}

export function stopDarkFantasyMusic(): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

// Visceral formant-filtered enemy defeat grunt ("УГХ!" / "АГХ!")
export function playEnemyDeath(isBoss = false): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const isAgh = Math.random() < 0.5;
  const baseStart = isBoss ? 128 : isAgh ? 205 : 172;
  const baseEnd = isBoss ? 52 : isAgh ? 82 : 68;
  const dur = isBoss ? 0.56 : 0.32;

  // Throat vocal core (sawtooth routed through dual vocal formants)
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(baseStart, now);
  osc.frequency.exponentialRampToValueAtTime(baseStart * 0.86, now + dur * 0.25);
  osc.frequency.exponentialRampToValueAtTime(baseEnd, now + dur);

  // Subtle gritty vibrato/rasp
  const rasp = ctx.createOscillator();
  const raspGain = ctx.createGain();
  rasp.type = 'square';
  rasp.frequency.setValueAtTime(isBoss ? 22 : 31, now);
  raspGain.gain.setValueAtTime(14, now);
  rasp.connect(raspGain);
  raspGain.connect(osc.frequency);

  // Formant 1 ("У" ~ 380Hz vs "А" ~ 680Hz)
  const f1 = ctx.createBiquadFilter();
  f1.type = 'bandpass';
  f1.Q.setValueAtTime(4.2, now);
  f1.frequency.setValueAtTime(isAgh ? 690 : 390, now);
  f1.frequency.exponentialRampToValueAtTime(isAgh ? 340 : 250, now + dur);

  // Formant 2
  const f2 = ctx.createBiquadFilter();
  f2.type = 'bandpass';
  f2.Q.setValueAtTime(5.0, now);
  f2.frequency.setValueAtTime(isAgh ? 1220 : 840, now);
  f2.frequency.exponentialRampToValueAtTime(isAgh ? 680 : 520, now + dur);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(isBoss ? 0.26 : 0.2, now + 0.03);
  env.gain.exponentialRampToValueAtTime(0.001, now + dur);

  osc.connect(f1);
  osc.connect(f2);
  f1.connect(env);
  f2.connect(env);
  env.connect(getSfxDest(ctx));

  osc.start(now);
  rasp.start(now);
  osc.stop(now + dur + 0.03);
  rasp.stop(now + dur + 0.03);

  // Breathy exhale noise tail
  const breath = ctx.createBufferSource();
  breath.buffer = createNoiseBuffer(ctx, dur);
  const bFilter = ctx.createBiquadFilter();
  bFilter.type = 'bandpass';
  bFilter.frequency.setValueAtTime(isAgh ? 1100 : 650, now);
  bFilter.frequency.exponentialRampToValueAtTime(280, now + dur);
  const bGain = ctx.createGain();
  bGain.gain.setValueAtTime(isBoss ? 0.09 : 0.06, now);
  bGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  breath.connect(bFilter);
  bFilter.connect(bGain);
  bGain.connect(getSfxDest(ctx));
  breath.start(now);
  breath.stop(now + dur + 0.02);
}

export function playClick(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.setValueAtTime(340, now + 0.025);
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  osc.connect(gain);
  gain.connect(getSfxDest(ctx));
  osc.start(now);
  osc.stop(now + 0.065);
}

// Crisp shield push (outer crimson zone)
export function playPushHit(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(82, now + 0.14);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(320, now + 0.14);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(getSfxDest(ctx));
  osc.start(now);
  osc.stop(now + 0.16);

  // Brief metallic crunch
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.08);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.055, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
  noise.connect(nGain);
  nGain.connect(getSfxDest(ctx));
  noise.start(now);
  noise.stop(now + 0.08);
}

// Monumental "ЭТО СПАРТА!" golden-center strike (boom + bronze clang + 16-bit brass)
export function playThisIsSparta(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Sub kick boom
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(150, now);
  sub.frequency.exponentialRampToValueAtTime(38, now + 0.34);
  subGain.gain.setValueAtTime(0.22, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
  sub.connect(subGain);
  subGain.connect(getSfxDest(ctx));
  sub.start(now);
  sub.stop(now + 0.38);

  // Heavy noise impact
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.2);
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = 'bandpass';
  nFilter.frequency.setValueAtTime(950, now);
  nFilter.frequency.exponentialRampToValueAtTime(240, now + 0.18);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.11, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
  noise.connect(nFilter);
  nFilter.connect(nGain);
  nGain.connect(getSfxDest(ctx));
  noise.start(now);
  noise.stop(now + 0.2);

  // 16-bit Spartan brass fifth chord
  const notes = [146.83, 220.0, 293.66, 440.0];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.45);
    const start = now + idx * 0.03;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.055 / (idx * 0.25 + 1), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(getSfxDest(ctx));
    osc.start(start);
    osc.stop(start + 0.5);
  });
}

// Messenger slipping/falling off cliff on miss + cracked shield thud
export function playMissFall(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.36);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  osc.connect(gain);
  gain.connect(getSfxDest(ctx));
  osc.start(now);
  osc.stop(now + 0.4);

  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.28);
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = 'lowpass';
  nFilter.frequency.setValueAtTime(520, now);
  nFilter.frequency.exponentialRampToValueAtTime(140, now + 0.28);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.09, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  noise.connect(nFilter);
  nFilter.connect(nGain);
  nGain.connect(getSfxDest(ctx));
  noise.start(now);
  noise.stop(now + 0.32);
}

// Upgrade purchased bronze chime
export function playUpgrade(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const seq = [330, 440, 554.37];
  seq.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const start = now + idx * 0.045;
    osc.frequency.setValueAtTime(f, start);
    gain.gain.setValueAtTime(0.045, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
    osc.connect(gain);
    gain.connect(getSfxDest(ctx));
    osc.start(start);
    osc.stop(start + 0.15);
  });
}

// War Cry ability horn
export function playWarCry(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const chord = [110, 164.81, 220];
  chord.forEach((f) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, now);
    filter.frequency.linearRampToValueAtTime(1600, now + 0.25);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.72);
    osc.frequency.setValueAtTime(f, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.76);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(getSfxDest(ctx));
    osc.start(now);
    osc.stop(now + 0.78);
  });
}

// New rank / victory horn
export function playRankUp(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [293.66, 369.99, 440, 587.33];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const start = now + i * 0.07;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.048, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
    osc.connect(gain);
    gain.connect(getSfxDest(ctx));
    osc.start(start);
    osc.stop(start + 0.3);
  });
}
