# Architecture

The browser imports `src/js/main.js` from `src/index.html`. The entry point maps keyboard and menu input to game actions, drives requestAnimationFrame and advances the simulation in 1/60-second increments. Delta is capped at 100 ms after a long stall. Focus loss pauses active play and clears held inputs.

| Module | Responsibility |
| --- | --- |
| config, characters | Version, viewport, timing, gravity and pilot tuning |
| game | World lifecycle, projectile hits, health pickups, score, camera, security locks and checkpoint reset |
| physics, player | One-way ledges, ground collision, jump buffering, coyote time, attacks and damage response |
| level | Section boundaries, repeatable room layout, spawns and trigger positions |
| enemies, boss | Patrol, pursuit and airborne attacks, plus the Overseer's phase transition, warnings and arena attacks |
| render, assets/sprites, assets/backgrounds | Canvas renderer, original pixel glyphs, animated suits, particle effects, HUD and parallax lab |
| ui, style.css | Browser menus, keyboard focus, control hints and scaling |
| audio, assets/audio | Gesture-gated Web Audio, chiptune sequence and sound effects |

The simulation accepts input snapshots and a sound callback so it can run in Node. The browser owns physical input, audio scheduling, and presentation. The checkpoint stores an activation flag and score for that run. Retrying resets transient world state and places the pilot at full health at the checkpoint, or at the entrance if there is no checkpoint.

The build script visits the acyclic graph of named ES modules in dependency order, encloses each module in a scope, and embeds the result and CSS in the standalone HTML. The builder supports the import/export forms used by this project. Source deployment uses native modules and copies only `src/` to Pages.
