# Background music: design

Status: approved by the owner on 2026-12-06; implemented on `background-sound`.

## Intent
A night-in-Vice-City mood while the visitor scrolls: an original synthwave loop, turned on with a Sound button.

**Goals:** original composition, generated in the browser; off until the visitor asks; never competes with the trailer.
**Non-goals:** volume slider, per-scene music, remembering the choice between visits, studio-quality production.
**Anti-goals:** imitating any existing song; audio files or third-party services; sound that starts by itself.

## Approaches
| Approach | Trade-off | Choice |
|----------|-----------|--------|
| Synthesised with the Web Audio API | No files, no licence, no CSP change; simple sound | **Picked by the owner** |
| A licensed track supplied by the owner | Better sound; a file to license, attribute and host | Not picked |
| No background music (trailer only) | Nothing to build | Not picked |

## Design
- **Music:** slow minor-key loop (about 90 BPM, 8 bars): detuned saw pad through a low-pass filter, a pulsing bass, a sparse arpeggio with echo, soft drums made from noise and sine. Written for this project.
- **Button:** "Sound" in the top bar beside "Reduce effects", with `aria-pressed`. Off on every visit. Hidden if the browser has no Web Audio.
- **Behaviour:** fades in and out. Silent while the trailer dialog is open or the tab is hidden, and returns afterwards if it was on. "Reduce effects" does not change it (that setting is about motion).
- **Code:** `src/audio/` holds the composition (plain data) and the player. It is loaded on the first click, so initial JS barely grows (130.44 of 135 KB today).
- **Checks:** unit tests for the note schedule; integration tests for the button and the pause rules; e2e that no audio context exists before a click; budgets, axe and the narrow-screen nav layout.
- **Records:** DECISION_LOG entry and ADR-0020. The rule "never host trailer video or music" stays as it is.

## Left to the builder
Exact chords, timbres, levels and fade times. The owner judges the sound by ear before the merge.
