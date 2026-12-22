/* Rhythm Only playback, shared by the trumpet trainers.
   Plays a recording as shaped white noise: an envelope follower on the take drives noise,
   so you hear attacks, lengths, releases and gaps with no pitch at all.

   RhythmOnly.makeRhythmOnlyBuffer(ac, input, { attackMs, releaseMs, gate }) -> AudioBuffer
     input: AudioBuffer (mixed to mono) or Float32Array (give opts.sampleRate if not ac's).
     gate: "off" | "low" | "med" | "high" or a number in dB below the envelope's peak.
     The result is cached per input and only rebuilt when the settings change. Its level is set so
     that, after the playback band-pass, it is about as loud as the original.
   RhythmOnly.source(ac, input, dest, { sampleRate, blend }) -> AudioBufferSourceNode
     A drop-in for createBufferSource: connects itself to dest, and start()/stop() also drive the
     band-passed noise copy. blend 0..100 (0 = original, 100 = rhythm only); default from the
     saved mode and Blend setting. The take is levelled first: whatever the mic level, it plays
     back peaking at LEVEL (about -10 dB), so a quiet take is as loud as a strong one, with room
     for the trainer's own volume boost before it clips. Pass level: false to play it as recorded
     (a trainer whose Mic level the player sets by hand).
   RhythmOnly.mountControls(container, { onChange, mode })
     Adds the Original | Rhythm only switch (unless mode: false) and a ⚙ button that opens
     Blend / Attack / Release / Gate. Settings are saved and shared by every trainer. */
(function(){
"use strict";
const KEY = "rhythmOnly.v1";
const GATES = { off: null, low: -48, med: -38, high: -28 };
const DEF = { mode: "original", blend: 100, attackMs: 2, releaseMs: 20, gate: "low" };
// Centred low and rolled off on top so the noise sounds like a soft "shh", not hiss:
// 2 kHz sits where the ear is most sensitive and was harsh on long takes.
const BP_FREQ = 800, BP_Q = 0.7, LP_FREQ = 2200, NOISE_TRIM = 0.7; // NOISE_TRIM: about -3 dB, noise reads louder than tone
let S = (() => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return Object.assign({}, DEF); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// Amplitude make-up for what the band-pass takes out of white noise (RBJ band-pass, 0 dB peak).
const compCache = {};
function bpComp(sr){
  if (compCache[sr]) return compCache[sr];
  const w0 = 2 * Math.PI * BP_FREQ / sr, al = Math.sin(w0) / (2 * BP_Q), c = Math.cos(w0);
  const b0 = al, b2 = -al, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al, N = 2048;
  let s = 0;
  for (let i = 0; i < N; i++) {
    const w = Math.PI * (i + 0.5) / N;
    const nr = b0 + b2 * Math.cos(2 * w), ni = -b2 * Math.sin(2 * w);
    const dr = a0 + a1 * Math.cos(w) + a2 * Math.cos(2 * w), di = -a1 * Math.sin(w) - a2 * Math.sin(2 * w);
    s += (nr * nr + ni * ni) / (dr * dr + di * di);
  }
  return (compCache[sr] = 1 / Math.sqrt(s / N));
}

function toMono(input){
  if (input instanceof Float32Array) return input;
  const n = input.numberOfChannels;
  if (n === 1) return input.getChannelData(0);
  const out = new Float32Array(input.length);
  for (let c = 0; c < n; c++) { const d = input.getChannelData(c); for (let i = 0; i < d.length; i++) out[i] += d[i] / n; }
  return out;
}

const cache = new WeakMap();
function makeRhythmOnlyBuffer(ac, input, opts = {}){
  const o = { attackMs: S.attackMs, releaseMs: S.releaseMs, gate: S.gate, ...opts };
  const sr = input.sampleRate || opts.sampleRate || ac.sampleRate;
  const key = [o.attackMs, o.releaseMs, o.gate, sr].join("|");
  const hit = cache.get(input);
  if (hit && hit.key === key) return hit.buf;

  const x = toMono(input), n = x.length;
  const a = Math.exp(-1 / (sr * o.attackMs / 1000)), r = Math.exp(-1 / (sr * o.releaseMs / 1000));
  // 1) envelope follower: rectify, then smooth with separate attack and release
  const env = new Float32Array(n);
  let e = 0, peak = 0, sumX = 0;
  for (let i = 0; i < n; i++) {
    const v = Math.abs(x[i]);
    e = v > e ? a * e + (1 - a) * v : r * e + (1 - r) * v;
    env[i] = e; if (e > peak) peak = e; sumX += x[i] * x[i];
  }
  // 2) envelope x white noise, with an optional gate (a little hysteresis so it doesn't chatter)
  const db = typeof o.gate === "number" ? o.gate : GATES[o.gate];
  const open = db == null ? 0 : peak * Math.pow(10, db / 20), close = open * 0.7;
  const buf = ac.createBuffer(1, Math.max(1, n), sr), y = buf.getChannelData(0);
  let on = db == null, sumY = 0;
  for (let i = 0; i < n; i++) {
    if (db != null) on = on ? env[i] >= close : env[i] > open;
    const v = on ? env[i] * (Math.random() * 2 - 1) : 0;
    y[i] = v; sumY += v * v;
  }
  // 3) normalise to the original's loudness (after the playback band-pass)
  if (sumY > 0) { const g = Math.sqrt(sumX / sumY) * bpComp(sr); for (let i = 0; i < n; i++) y[i] *= g; }
  cache.set(input, { key, buf });
  return buf;
}

const plain = new WeakMap();
function asBuffer(ac, input, sr){
  if (!(input instanceof Float32Array)) return input;
  let b = plain.get(input);
  if (!b || b.sampleRate !== sr) { b = ac.createBuffer(1, Math.max(1, input.length), sr); b.getChannelData(0).set(input); plain.set(input, b); }
  return b;
}

const LEVEL = 0.3, MAX_BOOST = 40, peaks = new WeakMap();
function levelGain(input){
  let g = peaks.get(input);
  if (g == null) {
    const x = toMono(input); let pk = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > pk) pk = v; }
    g = pk > 0 ? Math.min(MAX_BOOST, LEVEL / pk) : 1; peaks.set(input, g);
  }
  return g;
}
function currentBlend(){ return S.mode === "rhythm" ? S.blend : 0; }
function source(ac, input, dest, opts = {}){
  const sr = opts.sampleRate || input.sampleRate || ac.sampleRate;
  const b = Math.max(0, Math.min(100, opts.blend != null ? opts.blend : currentBlend())) / 100;
  const s = ac.createBufferSource(); s.buffer = asBuffer(ac, input, sr);
  const lv = ac.createGain(); lv.gain.value = opts.level === false ? 1 : levelGain(input); lv.connect(dest); dest = lv;
  const go = ac.createGain(); go.gain.value = b >= 1 ? 0 : Math.cos(b * Math.PI / 2);
  s.connect(go); go.connect(dest);
  if (b > 0) {
    const ns = ac.createBufferSource(); ns.buffer = makeRhythmOnlyBuffer(ac, input, { sampleRate: sr });
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = BP_FREQ; bp.Q.value = BP_Q;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = LP_FREQ; lp.Q.value = 0.5;
    const gn = ac.createGain(); gn.gain.value = Math.sin(b * Math.PI / 2) * NOISE_TRIM;
    ns.connect(bp); bp.connect(lp); lp.connect(gn); gn.connect(dest);
    const st = s.start.bind(s), sp = s.stop.bind(s);
    s.start = (...args) => { st(...args); ns.start(...args); };
    s.stop = (...args) => { try { ns.stop(...args); } catch (e) {} sp(...args); };
  }
  return s;
}

/* ---------- controls ---------- */
const CSS = `
.ro-panel{display:grid; gap:4px; padding:2px 4px 0; font-size:14px}
.ro-panel[hidden]{display:none}
.ro-row{display:flex; align-items:center; gap:10px; flex-wrap:wrap}
.ro-row label{flex:1; min-width:120px}
.ro-row small{display:block; color:var(--muted,#6d685f); font-size:12px}
.ro-row input[type=range]{width:150px; accent-color:var(--accent,#0f6b63)}
.ro-row output{min-width:54px; text-align:right; font-variant-numeric:tabular-nums}
.ro-row select{font:inherit; font-size:14px; padding:6px 8px; border:1px solid var(--line,#e3ddd1); border-radius:10px; background:var(--card,#fff); color:inherit}
.ro-gear{min-width:44px}`;
let cssDone = false, mounts = [];
function mountControls(container, { onChange = () => {}, mode = true } = {}){
  if (!cssDone) { const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); cssDone = true; }
  let seg = null;
  if (mode) {
    seg = document.createElement("div"); seg.className = "seg-ctl ro-mode";
    seg.innerHTML = `<button data-m="original">Original</button><button data-m="rhythm">Rhythm only</button>`;
    container.appendChild(seg);
    seg.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return;
      S.mode = b.dataset.m; save(); sync(); onChange("mode");
    });
  }
  const gear = document.createElement("button");
  gear.className = "tog ro-gear"; gear.type = "button"; gear.title = "Rhythm only settings"; gear.textContent = mode ? "⚙" : "⚙ Rhythm settings";
  container.appendChild(gear);
  const panel = document.createElement("div"); panel.className = "ro-panel"; panel.hidden = true;
  const range = (k, lab, hint, min, max, step, unit) =>
    `<div class="ro-row"><label>${lab}${hint ? `<small>${hint}</small>` : ""}</label><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}"><output data-o="${k}" data-u="${unit}"></output></div>`;
  panel.innerHTML =
    range("blend", "Blend", "0 = original, 100 = rhythm only", 0, 100, 5, "") +
    range("attackMs", "Attack", "", 0.5, 10, 0.5, " ms") +
    range("releaseMs", "Release", "Low shows tonguing precision, high shows phrase shape", 5, 100, 1, " ms") +
    `<div class="ro-row"><label>Gate<small>Silences breath and room noise in the gaps</small></label><select data-k="gate">
      <option value="off">Off</option><option value="low">Low</option><option value="med">Medium</option><option value="high">High</option></select></div>`;
  container.after(panel);
  gear.addEventListener("click", () => { panel.hidden = !panel.hidden; gear.classList.toggle("on", !panel.hidden); });
  panel.addEventListener("input", ev => {
    const k = ev.target.dataset.k; if (!k) return;
    S[k] = k === "gate" ? ev.target.value : Number(ev.target.value); save(); sync();
  });
  panel.addEventListener("change", ev => { if (ev.target.dataset.k) onChange(ev.target.dataset.k); });
  const m = { seg, panel };
  mounts.push(m); sync();
  return m;
}
function sync(){
  for (const { seg, panel } of mounts) {
    if (seg) seg.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.m === S.mode));
    panel.querySelectorAll("[data-k]").forEach(el => { el.value = S[el.dataset.k]; });
    panel.querySelectorAll("output").forEach(o => { o.textContent = S[o.dataset.o] + o.dataset.u; });
  }
}

window.RhythmOnly = {
  makeRhythmOnlyBuffer, source, mountControls,
  get settings(){ return { ...S }; },
  set(patch){ Object.assign(S, patch); save(); sync(); },
  BP_FREQ, BP_Q
};
})();
