# Neon Breach v0.1.0 release QA

## Executed checks

| Check | Result |
| --- | --- |
| Release validation on Node.js 24.22.3 | Passed. Verified 20 JavaScript files, required release files, semantic version consistency and exact standalone rebuild. |
| Node test suite | 14 passed, 0 failed, 0 skipped. Covers roster, platform collision, projectile and melee damage, enemy patterns, health and immunity, checkpoint and restart, both boss phases, audio lifecycle with a simulated context, and five full clears. |
| Standalone UI smoke test | Passed in a simulated DOM and Canvas. Exercised title, controls, pilot selection, frame loop, pause, resume, retry and mute. |
| Pages-style HTTP preview | Passed. Fetched HTML, CSS and the full JavaScript import graph under `/neon-breach/` with correct MIME types. Documentation and tests returned 404. |
| Chrome and Edge | Four headless startup checks passed. Each browser rendered the interactive title markup from the offline file and from the local Pages-style URL. |
| ZIP release verification | Extracted to a clean folder and ran release validation and all 14 automated tests against the extracted copy. |

### Simulated completion times

The test starts each pilot at the entrance and drives the same movement and attack inputs used by the browser. All five runs reached the checkpoint and defeated both boss phases. Times measure game simulation time and exclude menus.

| Pilot | Seconds | Approximate time |
| --- | ---: | ---: |
| Volt | 217.1 | 3:37 |
| Ronin | 202.4 | 3:22 |
| Titan | 244.0 | 4:04 |
| Ghost | 183.8 | 3:04 |
| Nova | 227.9 | 3:48 |

## Remaining acceptance checks

Human playthrough timing and difficulty, measured desktop frame rates, subjective art and audio review, full interactive play in physical browsers, and Firefox/Safari checks remain open. The Chrome and Edge check covered startup and title rendering. The project has no live repository or Pages deployment. GitHub Actions execution, failure gating and live deployment remain unverified until publishing is authorized and configured.
