/* One full screen for the Practice Routine and the trainer playing inside it.
   Opened on its own, a trainer does its own full screen as before. Opened inside routine.html,
   a trainer's full screen button asks the routine instead: the routine takes the whole player
   (timer bar + trainer) full screen, then tells the trainer, which lays itself out to fill its frame.
   The routine also tells each trainer the current state as it loads, so it carries across trainers.

   RoutineFS.framed       true inside the routine
   RoutineFS.on           the routine is full screen now
   RoutineFS.toggle()     ask the routine to go in or out of full screen
   RoutineFS.onChange(f)  f(on) whenever that changes */
window.RoutineFS = (function(){
"use strict";
const framed = (() => { try { return window.parent !== window && /routine\.html$/.test(window.parent.location.pathname); } catch (e) { return false; } })();
let on = false; const subs = [];
if (framed) {
  document.documentElement.classList.add("in-routine"); // shared/suite-theme.css
  window.addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || typeof e.data.routineFs !== "boolean") return;
    on = e.data.routineFs; subs.forEach(f => { try { f(on); } catch (err) {} });
  });
  window.parent.postMessage({ routineFsAsk: true }, location.origin);
}
return {
  framed,
  get on(){ return on; },
  toggle(){ if (framed) window.parent.postMessage({ routineFsToggle: true }, location.origin); },
  onChange(f){ subs.push(f); }
};
})();
