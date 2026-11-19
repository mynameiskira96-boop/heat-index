# r2.3.10 "Drawn cues" (2026-11-19)

Owner, testing r2.3.9 on the iPhone: a lab turn ended on "That turn didn't come out right" with no reason; the ChatGPT mood stickers (angry, shy…) float away from the sprite and look worse than the drawn cues.

- **Mood cues:** the drawn cues are back on the sprite; the rendered sticker path is removed, with the fx atlas (`art/ui-atlas-fx.webp` off the live page and the archive, `art-maps/ui-atlas-fx.*`, `art-src/icons/ui-fx-*`, manifest entries).
- **Refused turn card:** says why in plain words (up to three reasons, the safety check named as such). "Try again" now passes those reasons to the writer (before, a third attempt went out with no note and usually failed the same way).
- **Airi's lab voice:** the childish word for his cock is out of her canon list in the lab prompt (no youth language for adults; it could also make the safety reader answer Q3 yes).
- The exact reason of the owner's failed turn is unknown (the card did not say); with this release the card shows it.

Tests: H36-UI1. Mutants M682, M683. Rollback check H27-A5b: r2.3.9. Gate: one run, Node 22 (owner rule: one gate run per release), `--workers 1`.

Codex r2.3.9 report (NO-GO: SL-01…SL-04) is next, as the owner asked.
