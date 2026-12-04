# Keyboard and screen reader pass (AC10)

## Tab order (checked by `tests/e2e/keyboard.spec.ts`)
1. Skip to content
2. "Vice City" wordmark (back to the start)
3. The eight scene links (desktop). On a phone: the "Scenes" menu button.
4. "Reduce effects" (skipped when the operating system already asks for reduced motion: the button is then disabled)
5. "Scroll to begin"
6. "Play trailer"
7. "Back to the start"
8. The three footer links (each announced as opening in a new tab)

At every stop the test requires the control to be on screen, not covered, fully opaque and outlined, in full and reduced motion, on desktop and Pixel 7. The compact menu opens with Enter and closes with Escape, returning focus to its button. The trailer dialog's keyboard behaviour is in `tests/e2e/trailer.spec.ts`. axe (WCAG 2.2 AA tags) reports no serious or critical violation at any scene in either mode (`accessibility.spec.ts`), except that Firefox is audited in reduced mode only: it crashes while axe walks the pinned scenes (DECISION_LOG, Sprint 6).

Not covered by a machine: what a screen reader actually says, 200% zoom, and the focus order inside the YouTube player.

## Screen reader checklist (owner, Orca on Linux: Super+Alt+S)
Run `npm run build && npm run preview`, open the address it prints, then tick:

- [ ] `H` steps through one level-1 heading ("Grand Theft Auto VI") and one heading per later scene, in order.
- [ ] `D` (landmarks) finds the "Scenes" navigation, the main content and the footer.
- [ ] Every picture that carries meaning is announced with a sensible description; the nightlife extra layers are silent.
- [ ] The play button is announced as "Play trailer: …"; the dialog has the video's name; Escape closes it and focus returns to the button.
- [ ] "Reduce effects" is announced as a toggle with its state.
- [ ] Scrolling far down and back, the hero heading is still reachable.
