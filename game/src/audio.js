// Synthesized WebAudio sounds: shuttle clicks, thread plucks and a
// small loom-thump for combos. No audio files, nothing over the network.

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  play() { tone(520, 0.09, 'triangle'); tone(780, 0.07, 'triangle', 0.08, 0.05); },
  counter() { tone(880, 0.12, 'square', 0.06); tone(1174, 0.16, 'square', 0.06, 0.08); },
  combo() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.11, i * 0.07)); },
  hurt() { tone(160, 0.2, 'sawtooth', 0.08); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.11, i * 0.14)); },
  click() { tone(660, 0.05, 'triangle', 0.07); },
};
