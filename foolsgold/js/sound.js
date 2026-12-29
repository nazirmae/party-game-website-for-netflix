// All sound is made in the browser. No files.
let ac, out, music, on = true, noiseB;
export function wake() { if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = on ? .55 : 0; out.connect(ac.destination); noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; band(); } catch { } }
export function mute(v) { on = !v; if (out) out.gain.value = on ? .55 : 0; }
function tone(f, t, l, v = .2, type = "sine", to = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(g).connect(to); o.start(t); o.stop(t + l + .05); return o; }
function noise(t, l, v, f, q = 1) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + l); }
let rub = 0;
export function sfx(n) {
  if (!ac || !on) return; const t = ac.currentTime;
  if (n === "bell") { tone(1760, t, .9, .14); tone(2637, t + .02, .7, .08); tone(1397, t + .16, 1, .12); }
  if (n === "cash") { for (const [i, f] of [1319, 1568, 2093].entries()) tone(f, t + i * .06, .3, .12, "triangle"); noise(t, .12, .12, 5000); }
  if (n === "click") tone(520, t, .07, .1, "triangle"); if (n === "step") noise(t, .07, .07, 260, .8);
  if (n === "hammer") { tone(1900, t, .28, .13, "triangle"); tone(3100, t, .16, .07); noise(t, .05, .25, 1500); }
  if (n === "rub" && t - rub > .09) { rub = t; noise(t, .08, .05, 3400); }
  if (n === "good") for (const [i, f] of [523, 659, 784, 1047].entries()) tone(f, t + i * .07, .4, .12, "triangle"); if (n === "ok") { tone(523, t, .25, .12, "triangle"); tone(659, t + .1, .3, .12, "triangle"); }
  if (n === "bad") { tone(220, t, .3, .15, "sawtooth"); tone(185, t + .14, .4, .13, "sawtooth"); } if (n === "door") noise(t, .16, .12, 420);
  if (n === "ring") for (const k of [0, .5]) for (let i = 0; i < 9; i++) { tone(950, t + k + i * .04, .05, .1, "square"); tone(1150, t + k + i * .04 + .02, .05, .08, "square"); }
  if (n === "alert") { tone(415, t, .16, .18, "square"); tone(311, t + .15, .3, .18, "square"); } if (n === "talk") tone(170 + Math.random() * 130, t, .05, .035, "triangle"); if (n === "clue") for (const [i, f] of [311, 466, 622, 740].entries()) tone(f, t + i * .13, 1.1, .1);
}
// A slow, quiet lounge tune.
function band() {
  music = ac.createGain(); music.gain.value = .3; const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; music.connect(lp).connect(out);
  const CH = [[50, 57, 60, 65, 69], [43, 53, 59, 62, 69], [48, 55, 59, 64, 67], [45, 55, 60, 64, 71], [46, 53, 57, 62, 65], [52, 55, 58, 62, 67], [45, 55, 61, 64, 70], [50, 57, 60, 64, 65]], hz = m => 440 * 2 ** ((m - 69) / 12); let bar = 0, at = ac.currentTime + .4;
  setInterval(() => { if (ac.state !== "running") { at = Math.max(at, ac.currentTime + .2); return; } if (at < ac.currentTime) at = ac.currentTime + .1; while (at < ac.currentTime + 1) { const c = CH[bar++ % 8], B = .78; tone(hz(c[0] - 12), at, 1.6, .3, "triangle", music); tone(hz(c[0] - 5), at + B * 2, 1.2, .2, "triangle", music); for (const n of c.slice(1)) { tone(hz(n), at + B * .02 * n % .06, 2.4, .1, "sine", music); if (bar % 2) tone(hz(n), at + B * 2.5, 1, .06, "sine", music); } if (Math.random() < .6) { let k = at + B * (Math.random() < .5 ? 1 : 1.5); for (let i = 0; i < 3; i++, k += B * .5) tone(hz(c[1 + Math.floor(Math.random() * 4)] + 12), k, .8, .07, "sine", music); } at += B * 4; } }, 300);
}
