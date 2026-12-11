# Neon Breach

Neon Breach is a desktop keyboard action-platformer set in an underground laboratory. Choose one of five pilots, breach four sectors, and shut down Overseer X-01. Version **v0.1.0** is the playable proof of concept.

## Play locally

Open `neon-breach-standalone.html` in a desktop browser to play offline. Choose a pilot to begin. Click inside the game or use the menu to activate audio.

For source development, use Node.js 24 and run these commands from the project root. The source build uses native browser modules and needs HTTP.

```sh
node scripts/serve.mjs
```

Open [the local game](http://127.0.0.1:4173/neon-breach/). Set `NEON_BREACH_PORT` to use a different port.

| Key | Action |
| --- | --- |
| A / D or ← / → | Run |
| Space | Jump |
| J | Fire the pilot's weapon |
| K | Swing a melee weapon |
| Esc | Pause or resume |
| R | Retry from the checkpoint or start a new run after victory |
| M | Toggle audio |

Security locks open after their assigned guards are defeated. Jump and shoot to hit Wraiths above your line of fire. The research wing checkpoint restores health on activation and preserves the score recorded at that point. Closing or reloading the tab starts a fresh session.

## Development and verification

The HTML/CSS shell and browser entry point live in `src/`. Canvas draws original pixel assets defined in JavaScript. Web Audio synthesizes a soundtrack and all effects at runtime. See [architecture](docs/ARCHITECTURE.md), [requirements](docs/REQUIREMENTS.md), [test plan](docs/TEST_PLAN.md), and the [release QA report](docs/QA_REPORT.md).

```sh
node scripts/build.mjs
node scripts/validate.mjs
node --test
```

Regenerate the standalone file after changing any browser source. Validation checks the JavaScript, required release files, versions, and exact equality of the committed standalone file to a fresh build.

### Publish on GitHub Pages

Once you authorize publishing, use a public repository named `neon-breach` with default branch `main` for GitHub Free hosting. Add the ZIP contents at the repository root, including `.github/workflows/deploy.yml` and `.gitignore`. In **Settings → Pages**, choose **GitHub Actions** as the source. In **Actions**, enable the actions used by the workflow if repository or organization policy restricts them. The deploy job requests `pages: write` and `id-token: write` and uses the `github-pages` environment.

The **Validate and deploy** workflow checks pull requests to `main`. A push to `main` runs validation and tests again, then uploads only `src/` and deploys it. Use the workflow run to see the result and site URL. If the first run predates Pages setup, run it manually from `main`. The expected URL is `https://YOUR-USERNAME.github.io/neon-breach/`. A public repo on GitHub Free with the default Pages address targets $0/month, subject to platform limits. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

### Version control and rollback

Create short-lived `feature/...` or `fix/...` branches and ask reviewers to check the pull request into `main`. Require the `validate` check in branch protection if available. Keep `VERSION`, `package.json`, `src/js/config.js`, the generated HTML, and `CHANGELOG.md` in sync. Use semantic versions and tag a validated release after merge, for example `git tag -a v0.1.0 -m "Neon Breach v0.1.0"`, then push the tag when publishing is authorized.

For rollback, use a revert pull request against `main` to restore the last known-good source and version files. Once merged, the workflow will redeploy the reverted site. Check the workflow URL and the version on the title screen.

### Troubleshooting and limitations

- Blank module build when opened from disk. Open the standalone HTML or start the HTTP server.
- No sound. Choose a pilot or use the audio button to unlock Web Audio, check mute, and check the output device. The game remains playable if audio is unavailable.
- Game paused after switching windows. Click Resume or press Esc.
- Desktop keyboard is required. Checkpoints are session-only. See the [QA report](docs/QA_REPORT.md) for verified behavior and open acceptance checks.
