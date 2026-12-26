/* ============================================================
   المؤثرات الصوتية — WebAudio بدون ملفات صوتية
   ============================================================ */
const KEY = "neonArcade.sound";
function readEnabled() {
  try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; }
}
let enabled = readEnabled();
let adMuted = false; // صمت مؤقت أثناء عرض الإعلان (لا يتغيّر به اختيار اللاعب للصوت)
let ac = null;

/** كتم المؤثرات أثناء عرض الإعلان واستعادتها بعده */
export function muteForAd(value) { adMuted = !!value; }

function context() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
  }
  return ac;
}

function tone(freq, dur, type, vol, delay = 0) {
  if (!enabled || adMuted) return;
  const a = context();
  if (!a) return;
  try {
    if (a.state === "suspended") a.resume();
    const o = a.createOscillator(), g = a.createGain();
    const start = a.currentTime + delay;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(a.destination);
    o.start(start); o.stop(start + dur + 0.02);
  } catch (e) { /* الصوت اختياري */ }
}

export function isSoundOn() { return enabled; }
export function setSoundOn(value) {
  enabled = !!value;
  try { localStorage.setItem(KEY, enabled ? "1" : "0"); } catch (e) { /* ignore */ }
}

export const sfx = {
  tap: () => tone(880, 0.04, "square", 0.04),
  merge: () => tone(440, 0.09, "triangle", 0.05),
  hit: () => tone(220, 0.10, "sawtooth", 0.06),
  miss: () => { tone(200, 0.2, "sawtooth", 0.07); tone(140, 0.3, "sawtooth", 0.07, 0.14); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.06, i * 0.09)),
  perfect: (n) => tone(520 + Math.min(n, 12) * 60, 0.16, "triangle", 0.06),
  pop: () => tone(660, 0.06, "square", 0.04),
  flap: () => tone(740, 0.05, "square", 0.04),
};
