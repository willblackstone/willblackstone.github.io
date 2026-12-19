/* Shared by the trumpet trainers (First Notes, Note Transitions):
   offline pitch tracking, pitch-preserved slow playback and the Gist log write. */
(function(){
"use strict";
/* ---------- offline pitch (YIN) ---------- */
function yin(x, sr){
  const ds = Math.max(1, Math.round(sr / 16000)), fs = sr / ds;
  const n = Math.floor(x.length / ds), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < ds; j++) s += x[i * ds + j]; y[i] = s / ds; }
  const Wn = Math.round(fs * 0.03), tMin = Math.floor(fs / 1000), tMax = Math.ceil(fs / 130), hop = Math.round(fs * 0.005);
  const d = new Float32Array(tMax + 1), out = [];
  let maxRms = 1e-6; const rmsArr = [];
  for (let s = 0; s + Wn + tMax < n; s += hop) {
    let e = 0; for (let j = 0; j < Wn; j++) e += y[s + j] * y[s + j];
    const rms = Math.sqrt(e / Wn); rmsArr.push(rms); if (rms > maxRms) maxRms = rms;
    d[0] = 1; let run = 0, best = -1;
    for (let tau = 1; tau <= tMax; tau++) {
      let sum = 0; for (let j = 0; j < Wn; j++) { const v = y[s + j] - y[s + j + tau]; sum += v * v; }
      run += sum; d[tau] = run ? sum * tau / run : 1;
    }
    for (let tau = tMin; tau <= tMax; tau++) {
      if (d[tau] < 0.15) { while (tau + 1 <= tMax && d[tau + 1] < d[tau]) tau++; best = tau; break; }
    }
    let m = null, conf = 0;
    if (best > 0) {
      conf = 1 - d[best];
      const a = d[best - 1], b = d[best], c = best + 1 <= tMax ? d[best + 1] : b;
      const den = a - 2 * b + c, shift = den ? 0.5 * (a - c) / den : 0;
      const f = fs / (best + shift);
      m = 69 + 12 * Math.log2(f / 440);
    }
    out.push({ t: (s + Wn / 2) / fs, m, conf });
  }
  out.forEach((f, i) => { if (rmsArr[i] < maxRms * 0.08) f.m = null; });
  return out;
}

/* ---------- pitch-preserved slow-down (WSOLA) ---------- */
function wsola(x, speed, sr){
  const N = Math.round(sr * 0.04) & ~1, Hs = N / 2, tol = Math.round(sr * 0.006);
  const outLen = Math.ceil(x.length / speed) + N, out = new Float32Array(outLen), win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  let prev = 0;
  for (let k = 0; k * Hs + N < outLen; k++) {
    const nominal = Math.round(k * Hs * speed);
    let pos = nominal;
    if (k > 0) {
      const ref = prev + Hs; let bestC = -Infinity;
      for (let dlt = -tol; dlt <= tol; dlt += 2) {
        const p = nominal + dlt; if (p < 0 || p + N >= x.length) continue;
        let c = 0; for (let j = 0; j < Hs; j += 4) c += x[p + j] * (x[ref + j] || 0);
        if (c > bestC) { bestC = c; pos = p; }
      }
    }
    if (pos + N >= x.length) break;
    const o = k * Hs; for (let j = 0; j < N; j++) out[o + j] += x[pos + j] * win[j];
    prev = pos;
  }
  return out.subarray(0, Math.ceil(x.length / speed));
}

/* ---------- Gist log ----------
   Uses the token and Gist set up in Trumpet Practice (same site, same localStorage).
   Each trainer writes its own file into that Gist, so nothing else in it is touched. */
async function gistWrite(filename, payload){
  const token = localStorage.getItem("github_token"), id = localStorage.getItem("gist_id");
  if (!token || !id) return { ok: false, reason: "not-set-up" };
  try {
    const res = await fetch("https://api.github.com/gists/" + id, {
      method: "PATCH",
      headers: { "Authorization": "token " + token, "Accept": "application/vnd.github.v3+json", "Content-Type": "application/json" },
      body: JSON.stringify({ files: { [filename]: { content: JSON.stringify(payload, null, 1) } } })
    });
    return { ok: res.ok, reason: res.ok ? "" : "HTTP " + res.status };
  } catch (e) { return { ok: false, reason: e.message }; }
}
const gistReady = () => !!(localStorage.getItem("github_token") && localStorage.getItem("gist_id"));

/* ---------- raw PCM recorder ----------
   Records the mic as plain samples (AudioWorklet), stamped with the AudioContext frame,
   so takes need no decoding (Safari often can't decode its own MediaRecorder MP4s)
   and line up exactly with clicks scheduled on the same clock. */
const WORKLET = `class TR extends AudioWorkletProcessor{constructor(){super();this.on=false;this.b=new Float32Array(2048);this.n=0;this.f=0;
this.port.onmessage=e=>{this.on=e.data;if(!this.on&&this.n){this.port.postMessage({f:this.f,d:this.b.slice(0,this.n)});this.n=0;}this.port.postMessage({flushed:!this.on});}}
process(i){const c=i[0]&&i[0][0];if(this.on&&c){if(this.n===0)this.f=currentFrame;this.b.set(c,this.n);this.n+=c.length;
if(this.n>=2048-128){this.port.postMessage({f:this.f,d:this.b.slice(0,this.n)});this.n=0;}}return true}}
registerProcessor('tr-rec',TR);`;
const modules = new WeakMap();
// opts.level: gain on the mic before it's recorded (the Mic level setting, used when Auto level is off); setLevel() changes it.
async function pcmRecorder(ac, stream, opts = {}){
  let chunks = [], on = false, flushWait = null, node, setOn;
  const src = ac.createMediaStreamSource(stream);
  const sink = ac.createGain(); sink.gain.value = 0; sink.connect(ac.destination);
  try {
    if (!modules.has(ac)) modules.set(ac, ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }))));
    await modules.get(ac);
    node = new AudioWorkletNode(ac, "tr-rec");
    node.port.onmessage = e => {
      if (e.data.d) chunks.push(e.data);
      else if (e.data.flushed && flushWait) { flushWait(); flushWait = null; }
    };
    setOn = v => node.port.postMessage(v);
  } catch (e) {
    node = ac.createScriptProcessor(2048, 1, 1);
    node.onaudioprocess = ev => { if (on) chunks.push({ f: Math.round(ac.currentTime * ac.sampleRate) - 2048, d: ev.inputBuffer.getChannelData(0).slice(0) }); };
    setOn = () => {};
  }
  const lv = ac.createGain(); lv.gain.value = opts.level || 1;
  src.connect(lv); lv.connect(node); node.connect(sink);
  const assemble = () => {
    if (!chunks.length) return null;
    const f0 = chunks[0].f, last = chunks[chunks.length - 1];
    const data = new Float32Array(last.f + last.d.length - f0);
    for (const c of chunks) { const o = c.f - f0; if (o >= 0 && o + c.d.length <= data.length) data.set(c.d, o); }
    return { data, f0, sr: ac.sampleRate };
  };
  return {
    get on(){ return on; },
    setLevel(v){ lv.gain.value = v || 1; },
    start(){ chunks = []; on = true; setOn(true); },
    stop(){
      on = false;
      return new Promise(res => {
        const done = () => res(assemble());
        flushWait = done; setOn(false);
        setTimeout(() => { if (flushWait === done) { flushWait = null; done(); } }, 300); // fallback path never replies
      });
    },
    close(){ try { src.disconnect(); lv.disconnect(); node.disconnect(); sink.disconnect(); } catch (e) {} }
  };
}
// Output + input latency, in seconds, from what the browser reports.
function latency(ac, stream){
  let l = ac.outputLatency || ac.baseLatency || 0;
  try { const s = stream.getAudioTracks()[0].getSettings(); if (s.latency) l += s.latency; } catch (e) {}
  return l;
}

/* ---------- measured latency from captured clicks ----------
   The mic hears the metronome. Find where the scheduled clicks actually landed in the take,
   so grids and beat lines sit where the clicks were captured, not where the browser says they'd be.
   take = { data, f0, sr } on the AudioContext clock; clickTimes = scheduled AudioContext times.
   Returns { delay (s), n (clicks matched) } or null if the clicks can't be heard (e.g. headphones). */
function measureClickDelay(take, clickTimes, maxLat = 0.4){
  const { data, f0, sr } = take, len = data.length;
  const start = f0 / sr, end = (f0 + len) / sr;
  const times = clickTimes.filter(t => t - 0.06 >= start && t + 0.02 < end).sort((a, b) => a - b);
  if (!times.length) return null;
  const sm = Math.max(1, Math.round(sr * 0.001));
  // high-frequency energy: squared first difference averaged over 1 ms (clicks are bright; averaging steadies the noise floor)
  const env = (a, b) => {
    const n = Math.max(0, b - a), e = new Float32Array(n);
    let s = 0;
    const sq = k => (k > 0 && k < len) ? (data[k] - data[k - 1]) ** 2 : 0;
    for (let j = 0; j < sm; j++) s += sq(a + j);
    for (let i = 0; i < n; i++) { e[i] = s / sm; s += sq(a + i + sm) - sq(a + i); }
    return e;
  };
  const pct = (arr, q) => { const c = Array.from(arr).sort((x, y) => x - y); return c[Math.floor(q * (c.length - 1))] || 0; };
  const idx = t => Math.round(t * sr) - f0;
  // 1) the first click: preceded by silence, so the first strong onset after it is unambiguous
  const t1 = times[0], i1 = idx(t1);
  const noise = pct(env(i1 - Math.round(0.05 * sr), i1), 0.9) + 1e-7;
  const back = Math.round(0.005 * sr);
  const w = env(i1 - back, Math.min(len, i1 + Math.round(maxLat * sr)));
  // first clear rise above the noise (not the loudest thing, which could be the trumpet's entry)
  let hit = 0; while (hit < w.length && w[hit] < noise * 6) hit++;
  if (hit >= w.length) return null;
  let peak = 0; for (let j = hit; j < Math.min(w.length, hit + Math.round(0.004 * sr)); j++) if (w[j] > peak) peak = w[j];
  const thr = Math.max(noise * 4, peak * 0.1);
  let k = hit; while (k > 0 && w[k - 1] >= thr) k--;
  const L = (i1 - back + k + f0) / sr - t1;
  // 2) refine with the other clicks, each looked for only near where L says it should be
  const ds = [L];
  for (const t of times.slice(1)) {
    const c = idx(t + L), r = Math.round(0.008 * sr);
    if (c - r < 1 || c + r >= len) continue;
    const e = env(c - r, c + r); let pk = 0; for (const v of e) if (v > pk) pk = v;
    const nz = pct(env(c - r - Math.round(0.03 * sr), c - r), 0.9) + 1e-7;
    if (pk < nz * 6) continue; // masked (e.g. by the trumpet)
    const th = Math.max(nz * 4, pk * 0.1); let j = 0; while (j < e.length && e[j] < th) j++;
    ds.push((c - r + j + f0) / sr - t);
  }
  ds.sort((a, b) => a - b);
  return { delay: ds[Math.floor(ds.length / 2)], n: ds.length };
}

window.TrainerReview = { yin, wsola, gistWrite, gistReady, pcmRecorder, latency, measureClickDelay };
})();
