let ctx, master, tune, on = true, music = true;
export const state = { get sound() { return on; }, get music() { return music; } };
export function unlock() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); }
  ctx.resume?.();
}
function note(f, at, len, type = "triangle", vol = 0.2, slide) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(master); o.start(at); o.stop(at + len + 0.02);
}
function noise(at, len, vol, freq) {
  const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(master); s.start(at);
}
const FX = {
  drum: (n) => { for (let i = 0; i < 30; i++) note(i % 2 ? 98 : 110, n + i * 0.085, 0.09, "square", 0.03 + i * 0.004); }, turn: (n) => [440, 587].forEach((f, i) => note(f, n + i * 0.12, 0.2)), trap: (n) => { note(700, n, 0.9, "sine", 0.25, 90); noise(n + 0.85, 0.3, 0.7, 500); },
  night: (n) => [330, 247, 196].forEach((f, i) => note(f, n + i * 0.45, 1.1, "sine", 0.2)), morning: (n) => [392, 523, 659, 784].forEach((f, i) => note(f, n + i * 0.18, 0.5, "sine", 0.2)),
  join: (n) => [523, 659, 784].forEach((f, i) => note(f, n + i * 0.07, 0.18)), tap: (n) => note(660, n, 0.08, "square", 0.06), lock: (n) => { note(392, n, 0.1); note(587, n + 0.08, 0.2); },
  gavel: (n) => [0, 0.32].forEach((d) => { noise(n + d, 0.12, 0.9, 1400); note(190, n + d, 0.16, "square", 0.22, 90); }),
  beat: (n) => { note(70, n, 0.12, "sine", 0.6, 45); note(60, n + 0.18, 0.14, "sine", 0.5, 40); },
  tick: (n) => note(1100, n, 0.05, "square", 0.08), horn: (n) => [220, 277, 330].forEach((f) => note(f, n, 0.8, "sawtooth", 0.07)),
  coin: (n) => [988, 1319, 1568, 2093].forEach((f, i) => note(f, n + i * 0.06, 0.25, "triangle", 0.16)), split: (n) => [784, 988].forEach((f, i) => note(f, n + i * 0.1, 0.25)),
  crash: (n) => { noise(n, 0.5, 0.7, 900); note(180, n, 0.5, "sawtooth", 0.15, 50); }, boom: (n) => { noise(n, 0.8, 1, 500); note(110, n, 0.6, "sine", 0.6, 35); },
  curse: (n) => [330, 311, 294, 220].forEach((f, i) => note(f, n + i * 0.16, 0.35, "sawtooth", 0.1)), block: (n) => { note(1400, n, 0.3, "square", 0.1, 700); noise(n, 0.15, 0.4, 5000); },
  fuse: (n) => noise(n, 0.05, 0.25, 3500), throw: (n) => note(300, n, 0.35, "sine", 0.25, 900), nope: (n) => [196, 156].forEach((f, i) => note(f, n + i * 0.16, 0.25, "square", 0.1)),
  win: (n) => [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => note(f, n + i * 0.16, 0.4, "triangle", 0.22)),
};
export const sfx = (k) => { if (ctx && on) FX[k](ctx.currentTime + 0.01); };
// An original 6/8 jig in D minor: melody and bass, one entry per eighth note.
const M = "D4 F4 A4 D5 - A4 C5 A4 F4 G4 - - E4 G4 C5 E5 - C5 D5 A4 F4 A4 - - D4 F4 A4 D5 - E5 F5 E5 D5 C5 - A4 G4 A4 G4 F4 E4 C4 D4 - - D4 - -".split(" ");
const B = ["D3", "F3", "C3", "D3", "D3", "A2", "C3", "D3"], S = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (s) => 440 * 2 ** ((S[s[0]] + (+s[1] + 1) * 12 - 69) / 12);
const TUNES = {
  // Original masked-ball waltz in A minor for El Farsante.
  farsante: { m: "A4 - C5 E5 - C5 B4 - G4 E4 - - A4 - C5 F5 - E5 D5 - - B4 - - G4 - B4 D5 - B4 C5 - A4 E4 - - F4 - A4 G#4 - B4 A4 - - - - -".replace("G#4", "E4").split(" "), b: ["A2", "E2", "A2", "D3", "G2", "A2", "D3", "A2"], bar: 6, step: 0.17 },
  // Original slow lullaby-like loop for the Grand Heist puzzles.
  calm: { m: "C4 - - - E4 - - - G4 - - - E4 - - - A4 - - - G4 - - - E4 - - - - - - -".split(" "), b: ["C3", "E3", "F3", "C3"], bar: 8, step: 0.24 },
  // Original calypso hop in F for Last One Standing.
  last: { m: "F4 - A4 C5 - A4 C5 - D5 - C5 A4 - G4 F4 - G4 - B4 D5 - B4 D5 - E5 - D5 C5 - G4 E4 -".split(" "), b: ["F2", "F2", "D3", "D3", "G2", "G2", "C3", "C3"], bar: 4, step: 0.14 },
  // Original tiptoe in A minor for Heist Crew.
  heist: { m: "A3 - - C4 - - E4 - D4 - C4 - B3 - - - A3 - - C4 - - F4 - E4 - D4 - E4 - - -".split(" "), b: ["A2", "A2", "D3", "E3", "A2", "F2", "D3", "E3"], bar: 4, step: 0.14 },
  // Original lounge shuffle in C for Same Brain.
  brain: { m: "E4 - G4 - A4 - G4 E4 - - C5 - A4 - - - D4 - F4 - A4 - F4 D4 - - B4 - G4 - - -".split(" "), b: ["C3", "A2", "C3", "A2", "D3", "D3", "G2", "G2"], bar: 4, step: 0.18 },
  pirates: { m: M, b: B, bar: 6, step: 0.165 },
  // Original two-beat bounce in A minor for Hot Potato.
  // Original sneaky music-hall strut in D minor for Tall Tales.
  tale: { m: "D4 - F4 - A4 - G4 F4 E4 - - G4 - - - - C4 - E4 - G4 - F4 E4 F4 - - D4 - - - -".split(" "), b: ["D3", "A2", "C3", "E3", "C3", "G2", "D3", "A2"], bar: 4, step: 0.17 },
  // Original easygoing cumbia in A minor for Norte y Sur.
  debt: { m: "A3 - C4 E4 - C4 E4 - A4 - G4 E4 - - D4 - F4 A4 - F4 D4 - E4 - D4 C4 - B3 - - - -".split(" "), b: ["A2", "E2", "A2", "E2", "D3", "A2", "E2", "E3"], bar: 4, step: 0.17 },
  // Original pondering walk in D minor for The Court Case.
  court: { m: "D4 - - F4 - - A4 - G4 - F4 - E4 - - - D4 - - A4 - - G4 - F4 - E4 - D4 - - -".split(" "), b: ["D3", "A2", "C3", "A2", "D3", "F2", "A2", "D3"], bar: 4, step: 0.23 },
  // Original game-show mambo in C for 100 Latinos Said.
  said: { m: "C5 - G4 C5 - E5 - C5 D5 - B4 D5 - F5 - - E5 - C5 E5 - G5 - E5 D5 - B4 G4 C5 - - -".split(" "), b: ["C3", "G2", "D3", "G2", "C3", "E3", "G2", "C3"], bar: 4, step: 0.15 },
  // Original tiptoeing son in A minor for Apagón.
  apagon: { m: "A3 - - E4 - - C4 - B3 - - E4 - - - - A3 - - F4 - - D4 - C4 - B3 - A3 - - -".split(" "), b: ["A2", "E3", "A2", "E3", "D3", "F2", "E3", "A2"], bar: 4, step: 0.17 },
  // Original swaggering guajira in G minor for Garage Wars.
  garage: { m: "D4 - G4 - B4 - G4 A4 - - F4 - D4 - - - C4 - F4 - A4 - F4 G4 - - D4 - B3 - - -".split(" "), b: ["G2", "D3", "F2", "C3", "F2", "C3", "G2", "D3"], bar: 4, step: 0.16 },
  // Original slow creep for Carnage.
  carnage: { m: "E4 - - - F4 - - - E4 - B3 - C4 - - - E4 - - - G4 - F4 - E4 - - - - - - -".split(" "), b: ["E2", "F2", "A2", "B2"], bar: 8, step: 0.26 },
  potato: { m: "A4 - C5 A4 E5 - C5 - B4 - D5 B4 F5 - D5 - A4 C5 E5 A5 G5 E5 C5 - B4 D5 G4 B4 A4 - A4 -".split(" "), b: ["A2", "A2", "D3", "D3", "A2", "C3", "G2", "A2"], bar: 4, step: 0.15 },
};
let current = "pirates";
export function playMusic(yes) {
  if (TUNES[yes]) current = yes; const T = TUNES[current], len = T.m.length;
  clearInterval(tune); tune = null; if (!yes || !ctx || !music || !on) return;
  let i = 0, at = ctx.currentTime + 0.1;
  tune = setInterval(() => { if (at < ctx.currentTime) at = ctx.currentTime + 0.05;
    while (at < ctx.currentTime + 0.4) {
      const m = T.m[i % len], b = hz(T.b[Math.floor((i % len) / T.bar)]); if (m !== "-") note(hz(m), at, 0.22, "square", 0.022);
      if (i % T.bar === 0) note(b, at, 0.35, "triangle", 0.12); if (i % T.bar === T.bar / 2) note(b * 1.5, at, 0.25, "triangle", 0.08); at += T.step; i++;
    } }, 120);
}
export function toggle(k) { if (k === "sound") on = !on; else music = !music; }
