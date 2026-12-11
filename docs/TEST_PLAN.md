# Test plan

Run `node scripts/validate.mjs` and `node --test` from the project root. Release checks should pass with zero failed tests. Full simulated clears use only normal game inputs and assert victory, checkpoint, phase two and a 180–300 second finish for each pilot.

| Manual scenario | Expected |
| --- | --- |
| Open standalone with networking disabled in current Chrome, Edge, Firefox and Safari | Version, title, controls, pilot cards and game are available |
| Serve src/ under /neon-breach/ and then use the published Pages URL | JavaScript, CSS, and all asset modules load with no console errors |
| Use only the keyboard to select all five pilots over multiple runs | Selection works and each pilot shows matching stats, suit and weapon |
| Run, jump and fire on the ground and from ledges | Responsive input, correct collisions and readable poses |
| Fight patrols, melee enemies and flying drones and clear a lock | Attacks, score and lock release match the encounter |
| Take damage, collect health, activate checkpoint, die and retry | Immunity and knockback apply, pickup heals, checkpoint restores with saved score |
| Observe both reactor patterns, then defeat Overseer | Warnings precede attacks, health bar shows phase change and victory score appears |
| Use pause, switch windows, resume, retry and play again | State transitions work and held keys are cleared |
| Start with browser autoplay restrictions and toggle audio | Music and effects begin after interaction, mute silences the mix |
| Finish a fresh run and capture performance on a typical desktop | Assess 3–5 minute first-clear pacing, moderate difficulty and 60 FPS target |
| Push an intentional failure on a test branch and open a PR | Validation reports failure and production deploy does not run |
| Merge validated changes to main after Pages activation | Deploy job succeeds and the hosted title shows the expected version |

See [QA report](QA_REPORT.md) for what was executed.
