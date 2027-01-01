# [![Doodle Bloom](docs/banner.png)](https://tiagoamaro.github.io/doodle-bloom/)

A small, wordless toy box for preschoolers. Pick a picture to play, tap the gray triangle for a demonstration, and use the house to return. Stars change difficulty.

Play tic-tac-toe, race with dice, catch apples, brush teeth, match animal pairs, explore a maze, jump over obstacles or feed five animals. You can also bake a cake, dress up the pets or play piano. Two-player games share one screen.

In Little Platformer, hold left or right to pick up speed and release to stop. Tap the up button or the course to jump. On a keyboard, use the left and right arrows to move and Up or Space to jump. Jump over ground obstacles and walk underneath the purple clouds.

## Develop

Use Node.js 24, Make and Python 3. Run `make setup` once, then edit `src/`. Run `make dev` and open http://127.0.0.1:8000. Vite refreshes edits during development. Only production builds register the service worker.

- `make test` runs the TypeScript tests directly with Node and checks the production build in `dist/`. Use `make watch` while working on rules.
- `make setup` installs the locked development tools and Chromium.
- `make typecheck` checks the game, worker, tests and build scripts with strict TypeScript.
- `make format` formats the code. `make check` checks types, formatting and unit tests.
- `make browser` builds the site and runs Playwright against a temporary local server in portrait and landscape.
- `make ci` runs the complete GitHub Actions test suite. Use `BROWSER_CHANNEL=chrome make ci` with installed Chrome after `npm ci`.
- `make preview` serves a fresh offline-capable build at http://127.0.0.1:8001.
- `make clean` removes generated output. `make help` lists all tasks.

The game registry lives in `src/main.ts`. Each module under `src/games/` exports a `mount` function that returns the shared `Game` interface in `src/shared/game.ts`. Keep rules independent of the DOM for Node tests. Add buttons in shelf order in `src/index.html`. The grid in `src/toybox.css` wraps them into rows.

## Release

Increment `x_release` in `src/public/manifest.json` for each release. Run `make ci`. Vite bundles the game into the ignored `dist/` directory and copies `src/public/` verbatim. The build then generates the service worker with the final file list and release number.

GitHub Actions runs the tests on pushes and pull requests. A successful push to `main` publishes only the tested `dist/` artifact to [GitHub Pages](https://tiagoamaro.github.io/doodle-bloom/). Use relative paths for runtime assets so the game also works under the project path.

## License

The [MIT license](LICENSE) covers the code, artwork and generated sound effects to the extent the project holds rights. Artwork and twelve animal calls were AI-generated. The elephant call is an edited excerpt of a CC0 recording. Its original dedication remains in place. See [audio credits](src/public/calls/credits.txt).
