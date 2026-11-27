// Gobble Dash — all sound is synthesised with WebAudio: no audio files,
// no network, nothing to load. A tiny blip synth: jump, corn, feather,
// stumble, caught, escape fanfare. Created lazily on the first user
// gesture (browsers block audio before one); M toggles mute.
export function makeAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'square', 0.08, 560);
    },
    dash() {
      tone(180, 0.2, 'sawtooth', 0.06, 720);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.1, 1320);
    },
    feather() {
      tone(660, 0.12, 'sine', 0.1, 990);
      setTimeout(() => tone(990, 0.18, 'sine', 0.1, 1480), 90);
    },
    stumble() {
      tone(160, 0.25, 'sawtooth', 0.12, 70);
    },
    caught() {
      tone(220, 0.5, 'sawtooth', 0.12, 55);
      setTimeout(() => tone(110, 0.7, 'square', 0.1, 40), 120);
    },
    escape() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 130));
    },
  };
}
