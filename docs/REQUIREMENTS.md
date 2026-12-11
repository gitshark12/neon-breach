# Neon Breach requirements v1.1

| Area | Acceptance criteria |
| --- | --- |
| Technology | Vanilla JavaScript modules, HTML/CSS, Canvas 2D and Web Audio. No runtime dependencies, backend, database or API keys. Relative browser source paths, static deployment and an offline standalone HTML build. |
| Performance | requestAnimationFrame rendering, a frame-rate-independent fixed simulation step, and a 60 FPS desktop target. |
| Visuals | Original 32-bit-era cyberpunk pixel art with crisp scaling, dark metallic laboratory, neon lighting, parallax backgrounds, animated machinery and environmental effects. Idle, running, jumping, firing, melee, damage and death poses for each pilot. |
| Pilots | Volt (balanced), Ronin (melee), Titan (heavy), Ghost (fast) and Nova (ranged). Each has a distinct suit, weapon, speed, HP, ranged damage and melee damage. Each can clear the level. |
| Movement and combat | Run, jump, scroll, collide with platforms, use projectiles and melee, and receive damage, knockback and brief immunity. Provide hazards, health pickups and score. |
| Level | One moderate-difficulty, 3–5 minute underground laboratory level. Entrance tutorial, containment platforming, research encounters and reactor. At least one checkpoint. |
| Enemies | Sentinel patrol and ranged fire, Stalker pursuit and melee, Wraith flight and downward fire, and Overseer X-01 with two telegraphed phases and a boss health bar. |
| Interface | Title/version, pilot stats, keyboard help, player health, score, progress, boss HP, pause, game over, victory, restart and audio toggle. |
| Audio | Original retro soundtrack and jump, shot, melee, damage, destruction and victory effects. Unlock audio after interaction. |
| Release | v0.1.0 with VERSION, consistent title version, README, changelog, requirements, architecture, test plan, roadmap, QA results, standalone HTML and a GitHub-ready ZIP. |
| CI/CD | Validate file presence, version and JavaScript syntax, then run tests on PRs to main and main pushes. Deploy only src/ after successful main validation, expose status and URL, document setup and rollback. |

The POC scope is one single-player level. GitHub repository creation and publication require separate authorization.
