# Note Transitions Trainer spec

Dec 15, 2026 @Minketh

## Purpose and teaching principle

The Note Transitions Trainer trains the player to listen closely to the exact moment one note changes to the next. It is a single-file HTML app in the trumpet practice suite, alongside First Notes, the Long Tone focus trainer and Ball and Shoot, and it should reuse their shared code (count-in, metronome, mic recording, latency compensation, musical parameters, log sync) rather than reimplementing it.

Lip slurs are the first use, but the target is any legato change: lip slurs, fingered slurs and tongued legato. The skill being trained is attention, not result. The player is not trying to make the change sound good. They are trying to stay with the sound through the change and hear exactly what happened there.

There is no "hear it first" reference playback in this trainer. The player hears only their own playing.

## Core session flow

One rep is a short phrase of two or more held notes with one or more transitions. The default rep is two semibreves in 4/4 with one transition between them.

1. The player picks a level, transition type, tempo and note values (or accepts the level's defaults).
2. The app shows the phrase: the notes in notation, with the transition points marked, and the valve combination for lip slurs.
3. A count-in leads into the first note, with its downbeat silent (see Metronome).
4. The player plays the phrase. The mic records the whole phrase, and the app marks each transition's capture window.
5. Immediately after the phrase, the app opens playback of the first transition's window. For multi-transition phrases, each window appears as a strip the player can step through.
6. The player listens back as many times as they like, then answers the self-review.
7. The result is logged and the next rep is offered. The player chooses whether to stay on the level or change it.

Entry should take one tap from the suite's routine mode, and a rep should start from a single large Start button, usable on an iPhone held in one hand or on a music stand.

## Metronome and silent change points

Every moment a note begins is left silent, so the player places the note into a gap and nothing in the click masks it. This copies the First Notes count-in and extends it to every transition.

- **Count-in:** the same as First Notes, "1, 2, 3, 4 &", then silence on the downbeat where the first note starts. Reuse the First Notes count-in code and its subdivision options.
- **During a held note:** the click plays the remaining beats of the note (for a semibreve, beats 2, 3 and 4), so the player keeps time.
- **Lead-in to each change:** the last beat before a change gets its subdivision, "4 &", with the "&" voiced distinctly, as in First Notes.
- **Change point:** the downbeat where the new note starts is always silent.
- **Click density setting:** "Full" (as above), "Lead-ins only" (silence while notes are held, click only on "4 &" before each change) and "Off after count-in".
- **Settings:** tempo (default 60 bpm, range 40–120), time signature (4/4 default), note value per note (semibreve default; minim and crotchet available), and lead-in subdivision (quaver default; triplet and semiquaver as in First Notes).

The click should be scheduled with the Web Audio clock, not timers, so its timing is sample-accurate and lines up with the recording.

## Capture window

The mic records the whole phrase, but playback zooms in on each transition: by default, from the start of the last beat of the outgoing note to the end of the first beat of the incoming note. For two semibreves at 60 bpm, that is beat 4 of bar 1 through to the end of beat 1 of bar 2, a 2-second window centred on the change.

- **Window is defined in beats, not seconds:** "before" beats (default 1) and "after" beats (default 1), each adjustable in half-beat steps from 0.5 to 2. The window scales with tempo and works for any note value.
- **Fixed to the grid:** the window is placed by the metronome's timeline, as First Notes does for attacks, so it captures where the change was meant to be, including a late or early change.
- **Latency compensation:** reuse First Notes' input-latency correction so the window lines up with what was actually played. If First Notes has a calibration step, use the same stored value.
- **Padding:** keep a short extra margin (around 150 ms either side) in the stored audio so a badly mistimed change is not cut off; show the margin dimmed in the display.
- **Multiple transitions:** each change in a phrase gets its own window, numbered in order.
- **Storage:** keep the whole rep's audio in memory for the session so the player can widen the window after the fact. Only the windows and review results go to the log.

## Playback and pitch trace

Playback should make the moment of change easy to hear over and over, and the display should show its shape. It opens on the first window automatically, like First Notes' instant attack playback.

- **Loop:** the window plays on loop by default, with a short gap (around 0.5 s) between repeats; one tap toggles loop off.
- **Speed:** 1×, 0.75× and 0.5×, pitch-preserved. Reuse the time-stretch approach from the existing recording loop app.
- **Display:** waveform (loudness envelope) across the window, with a pitch trace drawn over it. Mark the beat grid and the intended change point with a vertical line. A playhead moves across in sync with the audio.
- **What the trace should make visible:** a clean step, a scoop or smear between pitches, a crack or split (a brief jump to the wrong partial), a dip or gap in volume where the air faltered, and an early or late change against the grid line.
- **Pitch labels:** show the target pitches as horizontal guide lines (written pitch for B-flat trumpet by default, with a concert-pitch toggle), so the trace can be read against them.
- **Navigation:** for multi-transition phrases, swipe or tap arrows to move between windows; show "Change 2 of 4".
- **Widen:** a control to temporarily widen the window by a beat either side, for context.

Pitch detection runs offline on the recorded buffer after the rep, not live, so it can use a heavier, more accurate method (for example YIN or McLeod pitch method) without affecting the click. Frames with low confidence are drawn as gaps, not guesses.

## Self-review and logging

After listening back, the player rates their attention, not the sound, in the same spirit as the Long Tone trainer's 0–100% review.

- **Main question (slider, 0–100%):** "How much of the change was I actually listening to?"
- **Quick tags (optional, multi-select) for what they heard:** Clean, Gap, Scoop, Crack, Early, Late, Wobble after. Tags describe what happened; they are not scored.
- **Log entry per rep:** date and time, trainer name, level, transition type, notes and valve combination, tempo, note values, attention rating, and tags per transition.
- **Sync:** write to the same GitHub Gist practice log the other trainers use, with the same data shape, so the suite can show one combined history.
- **Session summary:** at the end, show reps done, average attention rating, and the most frequent tags, so the player can see patterns such as "cracks mostly going up".

## Levels and transition types

Levels widen range and contrast step by step, as in First Notes. Transition type is a separate toggle available at every level, so the player can vary how they move between notes (differential learning) without changing the notes themselves. All pitches are written pitch for B-flat trumpet.

| Level | Notes and intervals | Note values | Transitions per rep |
| --- | --- | --- | --- |
| 1 | Adjacent partials, open valves: C4–G4 and G4–C5, ascending only | Semibreves | 1 |
| 2 | Same partials, ascending and descending | Semibreves | 1 |
| 3 | Adjacent partials on all seven valve combinations (0, 2, 1, 1+2, 2+3, 1+3, 1+2+3) | Semibreves | 1 |
| 4 | Up to the 5th partial (E5 open), adjacent partials | Semibreves or minims | 2 |
| 5 | Skipping a partial (e.g. C4–C5) | Minims | 2–3 |
| 6 | Up to the 6th partial (G5 open), mixed directions | Minims or crotchets | 3–4 |
| 7 | Random partials and valve combinations within the player's chosen range | Crotchets | 4 |

**Transition types (toggle, any level):**

- **Lip slur:** same valves, change of partial. Uses the level's notes as written.
- **Fingered slur:** valve change, no tongue. The app swaps in a fingered interval of the same size where one exists.
- **Tongued legato:** a soft "du" articulation at the change, keeping the air continuous.
- **Mixed:** the app picks the type for each transition at random.

The range ceiling should be a setting so players can cap the top partial. Keep the level data in a config object so new levels and other brass instruments can be added later, as planned for First Notes.

## Technical notes and build phases

Build it as a single HTML file in the same repository as the other trainers. Before writing new code, read First Notes and the Long Tone trainer and reuse their modules.

- **Reuse first:** count-in and metronome scheduler, mic capture and latency compensation, the musical parameters code, notation rendering, the Gist sync and log format, and the visual style. If any of these are currently duplicated inside each trainer, pull them into a shared module as part of this work.
- **Target devices:** iPhone Safari first (portrait and landscape), then desktop Chrome. Handle the iOS audio unlock on the first tap and the Safari MediaRecorder quirks already solved in the Lick Scrapbook.
- **Audio:** Web Audio API throughout; record raw PCM (AudioWorklet) rather than compressed MediaRecorder output, so window extraction and pitch analysis are exact.
- **Mic settings:** turn off echo cancellation, noise suppression and auto gain, or they will distort the transitions being studied.
- **No reference playback:** there is no "hear it first" step in this trainer.

**Build phases:**

1. Count-in and metronome with silent change points, mic recording, capture windows, and looped playback at 1× with a waveform. Self-review slider and logging.
2. Pitch-preserved slow playback, the multi-transition strip, and the widen control.
3. Offline pitch trace over the waveform, with target-pitch guide lines.
4. Levels, transition-type toggle and session summary.
5. Later, optional: automatic flags from the pitch trace (likely crack, gap or late change) shown as suggestions beside the player's own tags, never replacing them.
