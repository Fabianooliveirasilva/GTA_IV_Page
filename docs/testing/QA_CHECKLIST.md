# QA Checklist (run at every quality gate)

Record each run: date, commit, result and evidence links in DECISION_LOG.

## Visual
- [ ] Each scene matches SCROLL_EXPERIENCE_MAP purpose and composition
- [ ] One focal motion per scene; nothing competes with it
- [ ] Text over images passes contrast with the scrim (spot-check with DevTools picker)
- [ ] No generic tells: cards, rounded boxes, caps eyebrows, gradient washes
- [ ] Mobile layout is art-directed (portrait crops), not shrunk desktop

## Motion
- [ ] Down/up scroll at slow and fast speed: no jumps, no stuck states, no flicker at pin start/end
- [ ] Resize and orientation change mid-scene: pins recalc correctly
- [ ] Nav jump into the middle of a pinned scene renders the correct progress state
- [ ] Reduced-motion OS setting + in-page toggle both produce static layout
- [ ] Lenis (if enabled): anchors, keyboard (Space/PgDn/Home/End), and find-in-page work

## Technical
- [ ] Console: 0 errors/warnings from our code; 0 failed requests
- [ ] Network: no third-party request before trailer click
- [ ] All images have width/height, correct `sizes`, AVIF served
- [ ] ScrollTrigger count ≤ 20 (log `ScrollTrigger.getAll().length` in test mode)

## Sound (owner, by ear)
- [ ] Sound is off on load; the button starts the loop with a fade, a second press stops it
- [ ] Opening the trailer silences it, closing brings it back; a hidden tab is silent
- [ ] Volume, bass and tempo are comfortable next to the trailer's own audio (real speakers and headphones)
- [ ] Real iPhone (Safari): the button starts the sound; the bar fits at 320 px

## Accessibility
- [ ] Tab through entire page: visible focus everywhere, logical order
- [ ] Screen reader (Orca on Linux / VoiceOver if available): headings, names, alt, trailer button
- [ ] Zoom 200%: no loss of content
- [ ] axe suite green

## Performance
- [ ] Lighthouse median ≥ targets; JSON saved
- [ ] Performance panel at 4× CPU: no long frames > 50 ms while scrolling (except chunk mount)
- [ ] Heap round-trip check passed

## Security & legal
- [ ] `npm audit` 0 high/critical
- [ ] Headers/CSP present on preview deployment (`curl -I`)
- [ ] No `official/` media tracked in git; disclaimer + licence register complete
