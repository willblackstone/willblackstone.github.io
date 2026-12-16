/* Shared by the trumpet trainers and the Practice Routine: keeps the iPad's audio steady.
   Load it in <head>, before any script that makes an AudioContext or opens the mic.

   Why: on iPad/iPhone Safari the audio session switches between "playback" and
   "play-and-record" whenever the mic opens or closes, or a page's AudioContext starts or
   stops. Each switch can change the output route and the system volume (iOS keeps a
   separate, usually lower, volume for record mode), which is heard as sudden dips.
   In the Routine several trainers open in turn, each with its own mic and AudioContext,
   so this happened a lot.

   What it does:
   1. Pins the session to play-and-record (Safari 16.4+, navigator.audioSession), so it
      stays in one mode and one volume for the whole session. Add data-playback to the
      script tag on a page that never uses the mic and is opened on its own.
   2. When the page is left (pagehide: closing it, or the Routine moving to the next
      trainer), stops every mic stream it opened and closes every AudioContext it made,
      so nothing keeps the old trainer's mic or audio alive behind the next one. */
(function(){
"use strict";
const tag = document.currentScript;
const framed = (() => { try { return window.parent !== window; } catch (e) { return true; } })();
const playbackOnly = tag && tag.hasAttribute("data-playback") && !framed;
try {
  if (navigator.audioSession) navigator.audioSession.type = playbackOnly ? "playback" : "play-and-record";
} catch (e) {}

const contexts = [], streams = [];
["AudioContext", "webkitAudioContext"].forEach(name => {
  const Orig = window[name];
  if (typeof Orig !== "function") return;
  try {
    const Tracked = class extends Orig { constructor(...a){ super(...a); contexts.push(this); } };
    window[name] = Tracked;
  } catch (e) {}
});
const md = navigator.mediaDevices;
if (md && md.getUserMedia) {
  const gum = md.getUserMedia.bind(md);
  md.getUserMedia = c => gum(c).then(s => { streams.push(s); return s; });
}
function release(){
  streams.splice(0).forEach(s => { try { s.getTracks().forEach(t => t.stop()); } catch (e) {} });
  contexts.splice(0).forEach(c => { try { if (c.state !== "closed") c.close(); } catch (e) {} });
}
window.addEventListener("pagehide", release);
// Coming back to a page from the back/forward cache: its audio was released, so start it fresh.
window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
window.TrainerAudio = { release };
})();
