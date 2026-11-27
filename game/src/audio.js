const PATTERNS = {
  jump: [330, 470, 290],
  flap: [470, 620, 390],
  corn: [760, 920],
  feather: [880, 1100, 1320],
  pie: [520, 700, 880],
  cluck: [700, 950],
  hit: [130, 65],
  escape: [523, 659, 784, 1047],
  fanfare: [523, 659, 784, 1047],
  caught: [220, 165, 110],
  tick: [1100],
};

// WebAudio oscillator effects; the context is created only after first use.
export function synth() {
  let context;
  let muted = false;

  function getContext() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        return null;
      }
      context = new AudioContextClass();
    }
    return context;
  }

  function play(kind) {
    try {
      const audio = getContext();
      if (!audio) {
        return;
      }
      audio.resume();
      if (muted) {
        return;
      }
      playNotes(audio, kind);
    } catch {
      // Audio is an enhancement and must not interrupt the game loop.
    }
  }

  function toggle() {
    muted = !muted;
    return muted;
  }

  return {
    play,
    toggle,
    jump: () => play('jump'),
    flap: () => play('flap'),
    corn: () => play('corn'),
    feather: () => play('feather'),
    hit: () => play('hit'),
    escape: () => play('escape'),
    caught: () => play('caught'),
    tick: () => play('tick'),
  };
}

function playNotes(context, kind) {
  const notes = PATTERNS[kind] || PATTERNS.tick;
  const waveform = kind === 'hit' || kind === 'caught' ? 'triangle' : 'sine';
  notes.forEach((frequency, index) => {
    const start = context.currentTime + index * 0.08;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.7, start + 0.12);
    gain.gain.setValueAtTime(0.06, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.16);
  });
}

export function createTone(context, frequency, start, duration, waveform = 'sine') {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.06, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
  return oscillator;
}

export function getPattern(kind) {
  return [...(PATTERNS[kind] || PATTERNS.tick)];
}

export function supportedEffects() {
  return Object.keys(PATTERNS);
}

export function isAudioSupported() {
  return typeof window !== 'undefined'
    && Boolean(window.AudioContext || window.webkitAudioContext);
}

export function normalizeEffect(kind) {
  return Object.hasOwn(PATTERNS, kind) ? kind : 'tick';
}

export function getNoteSpacing() {
  return 0.08;
}

export function getNoteDuration() {
  return 0.16;
}

export function getWaveform(kind) {
  return kind === 'hit' || kind === 'caught' ? 'triangle' : 'sine';
}

export function getPatternLength(kind) {
  return (PATTERNS[kind] || PATTERNS.tick).length;
}
