# Background Sound Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (single agent, ADR-0009: no subagents). Steps use checkbox (`- [ ]`) syntax.

**Goal:** An original synthwave loop, generated in the browser, that plays behind the page when the visitor presses a "Sound" button.

**Architecture:** `src/audio/score.ts` is plain data (one 8-bar loop as timed note events). `src/audio/engine.ts` turns those events into Web Audio nodes with a look-ahead scheduler and a master gain for fades. `src/hooks/useSound.ts` owns the button state and the pause rules; the engine chunk is loaded on the first click.

**Tech Stack:** existing stack; Web Audio API only. No new dependency, no audio file.

**Spec:** [background-music design](../../superpowers/specs/2026-12-06-background-music-design.md), approved by the owner on 2026-12-06.

## Global Constraints
- No audio file, no third-party request, no new dependency. CSP stays as it is (`media-src 'none'` does not affect Web Audio).
- The sound is off on every visit and never starts without a click. No stored preference.
- Initial JS stays ≤ 135 KB gzip (130.44 today): the engine is a dynamic import.
- The page works unchanged where `AudioContext` is missing (the button is not rendered).
- "Reduce effects" does not change the sound.
- Never write the private site's address in a tracked file or commit message.
- Playwright: `--workers=1`, one project at a time. Claude commits on `background-sound`; the owner pushes and merges.

## Review Focus
1. Click, click again quickly: no second context, no stuck sound (test in Task 3).
2. Trailer opened while sound is on: silent, and back on after closing; trailer opened while sound is off: stays off (Task 3).
3. Tab hidden then shown: same rule (Task 3).
4. Safari/iOS: the context is created and resumed inside the click handler, before the dynamic import (Task 3).
5. 320 px wide bar: three buttons and the wordmark do not overflow (Task 3, `layout.spec`).

---

### Task 1: The score
**Files:** Create `src/audio/score.ts`; test `tests/unit/score.test.ts`.

**Interfaces:**
- Produces: `type Voice = 'pad' | 'bass' | 'arp' | 'kick' | 'snare' | 'hat'`; `interface NoteEvent { voice: Voice; beat: number; length: number; freq: number; gain: number }` (`beat` counted from the loop start); `const BPM = 90`; `const LOOP_BEATS = 32`; `const SCORE: readonly NoteEvent[]` sorted by `beat`.

- [ ] Write `tests/unit/score.test.ts` first: loop is 32 beats at 90 BPM (21.33 s); every event has `0 <= beat < 32`, `length > 0`, `gain` in (0, 1], finite `freq` (drums use 0); `SCORE` is sorted; the first pad chord is A minor (220, 261.63, 329.63 Hz, ±0.1); the pad changes chord every 8 beats in the order Am, F, C, G; each bar has a kick on beat 1 and a snare on beat 3.5 of the bar's pair... exact: kick on every bar's beat 0 and 2, snare on beats 1 and 3, hat on every half beat.
- [ ] Run `npx vitest run tests/unit/score.test.ts`: FAIL (module missing).
- [ ] Implement `SCORE` in `src/audio/score.ts` from a small `midiToHz(note: number): number` and per-chord tables (pad = triad whole 8 beats; bass = root two octaves down in eighth notes; arp = chord tones in a repeating sparse eighth-note pattern, one octave up). Original material, no quotation of any existing song.
- [ ] Run the test: PASS. Commit `feat: the score of the background loop`.

### Task 2: The engine
**Files:** Create `src/audio/engine.ts`; test `tests/unit/engine.test.ts` (with a recording fake `AudioContext`).

**Interfaces:**
- Consumes: `SCORE`, `BPM`, `LOOP_BEATS` from Task 1.
- Produces: `interface Engine { setAudible(audible: boolean): void; close(): void }`; `function createEngine(context: AudioContext): Engine`.

- [ ] Tests: `setAudible(true)` ramps the master gain to its level (≤ 0.4) in about 1 s and starts scheduling notes ahead of `currentTime`; `setAudible(false)` ramps to 0 and, after the fade, calls `context.suspend()`; `setAudible(true)` again calls `context.resume()`; no event is scheduled in the past; the schedule wraps from beat 31 to the next loop without a gap; `close()` stops the timer and calls `context.close()`; calls after `close()` do nothing.
- [ ] Run: FAIL. Implement: master gain → low-pass filter → destination; a feedback delay for the arp; voices built from oscillators (pad: two detuned saws through a low-pass; bass: saw; arp: square; kick: sine with a pitch drop; snare and hat: filtered noise from one shared buffer). A `setInterval` of 250 ms schedules every event whose time falls in the next 1 s, using a running loop counter. Fades use `setTargetAtTime`/linear ramps on the master gain only.
- [ ] Run: PASS. Commit `feat: Web Audio engine for the loop`.

### Task 3: The button and the pause rules
**Files:** Create `src/hooks/useSound.ts`, `src/audio/trailer-hold.ts`; modify `src/components/Nav.tsx`, `src/components/TrailerPlayer.tsx`, `src/styles/base.css`; tests `tests/integration/sound.test.tsx`, `tests/e2e/sound.spec.ts`.

**Interfaces:**
- Consumes: `createEngine` (dynamic import, Task 2).
- Produces: `useSound(): { supported: boolean; on: boolean; toggle: () => void }`; `announceTrailer(open: boolean): void` and `onTrailer(listener: (open: boolean) => void): () => void` (a `window` CustomEvent `vc:trailer`).

- [ ] Integration tests (fake `AudioContext` on `window`): no `AudioContext` → no Sound button and the nav tests still pass; with it, nothing is constructed before the click; click → one context, `aria-pressed="true"`, `resume()` called synchronously in the handler; second click → silent and pressed false, still one context; trailer open while on → silent, closed → audible; trailer open while off → stays off; `visibilitychange` hidden then visible follows the same rule; unmount closes the context.
- [ ] Run: FAIL. Implement the hook (audible = on && tab visible && trailer closed; the engine is created after `await import('../audio/engine.ts')`; the context is created and resumed before it). `TrailerPlayer` calls `announceTrailer(open)` from an effect on `open`. `Nav` renders `<button className="site-nav__button" aria-pressed={on}>Sound</button>` before "Reduce effects" only when `supported`. CSS: keep the bar from overflowing at 320 px (reduce the buttons' inline padding in the compact layout if needed).
- [ ] e2e `sound.spec.ts` (desktop and mobile): an init script wraps `AudioContext` and records constructions; none before the click, one after; `aria-pressed` toggles; `watchProblems` stays empty; no request for an audio file.
- [ ] Run unit and integration (`npm test`), then `npx playwright test tests/e2e/sound.spec.ts tests/e2e/layout.spec.ts tests/e2e/keyboard.spec.ts tests/e2e/accessibility.spec.ts --project=desktop --workers=1` and the same on `--project=mobile`: PASS. Commit `feat: Sound button with trailer and tab pause`.

### Task 4: Evidence and records
**Files:** Modify `docs/decisions/DECISION_LOG.md`, `docs/decisions/ADRS.md` (ADR-0020), `docs/architecture/ARCHITECTURE.md`, `docs/performance/PERFORMANCE_PLAN.md`, `docs/testing/QA_CHECKLIST.md`, `CLAUDE.md` status line.

- [ ] `npm run check` passes; `MEDIA_SET=placeholder npm run budgets` and `npm run lhci` pass (initial JS ≤ 135 KB; report the figures).
- [ ] Record the decision (ADR-0020), the figures, and what is not verified: how it sounds on real speakers, Safari/iOS playback, a real iPhone. Add a "Sound" line to the QA checklist for the owner.
- [ ] Commit `docs: record the background sound`.
