# Neon City V2 progress

## Milestone 1 · Recovery and foundation

Completed

- Recovered the existing `feature/neon-city` working tree without resetting or deleting files.
- Preserved V1 at `5bbd6d0` and the local `v1-neon-city-baseline` tag.
- Recovered the procedural city renderer, title, movement, four destination previews, deterministic decisions, results, challenge links and share cards.
- Kept Classic Mode isolated at `?mode=classic` and retained the existing wallet code and contract.
- Recorded the unresolved wallet warning in [V2_IMPLEMENTATION.md](V2_IMPLEMENTATION.md). Investigation and transactions remain paused.

Tests

- TypeScript and Vite production build passed with Node 24.22.3.
- Local dependencies and lockfile are present. No Node process or listener on port 5173 was found during recovery.

Blockers

- Gameplay, visual review, mobile, offline, and regression tests still need V2-specific verification.

Next task

- Exercise the Arcade and Classic loops, challenge validation, card downloads and offline reload in bounded browser tests. Capture local screenshots and review them.
