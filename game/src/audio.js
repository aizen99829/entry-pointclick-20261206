// Sound with no audio files: a few WebAudio oscillator notes, made on the spot. The game
// stays silent until the first click (browsers demand a gesture), and M toggles it off.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        context = Ctor ? new Ctor() : null;
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') void context.resume();
    return context;
  }

  function note(frequency, start, length, type, gain) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(0, ctx.currentTime + start);
    amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      note(660, 0, 0.08, 'sine', 0.08);
    },
    pickup() {
      note(523, 0, 0.12, 'triangle', 0.1);
      note(784, 0.08, 0.16, 'triangle', 0.1);
    },
    success() {
      note(523, 0, 0.14, 'triangle', 0.1);
      note(659, 0.1, 0.14, 'triangle', 0.1);
      note(784, 0.2, 0.3, 'triangle', 0.12);
    },
    talk() {
      note(392, 0, 0.1, 'sine', 0.06);
      note(330, 0.09, 0.12, 'sine', 0.06);
    },
    ending() {
      note(523, 0, 0.2, 'triangle', 0.1);
      note(659, 0.16, 0.2, 'triangle', 0.1);
      note(784, 0.32, 0.24, 'triangle', 0.1);
      note(1047, 0.48, 0.5, 'triangle', 0.12);
    },
  };
}
