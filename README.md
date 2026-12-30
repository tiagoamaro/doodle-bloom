# [![Doodle Bloom](docs/banner.png)](https://tiagoamaro.github.io/doodle-bloom/)

A small, wordless toy box for preschoolers. Pick a picture to play, tap the gray triangle for a demonstration, and use the house to return. Stars change difficulty.

Play tic-tac-toe, race with dice, catch apples, brush teeth, match animal pairs, explore a maze, jump over obstacles or feed five animals. Two-player games share one screen.

In Little Platformer, hold left or right to pick up speed and release to stop. Tap the up button or the course to jump. On a keyboard, use the left and right arrows to move and Up or Space to jump. Jump over ground obstacles and walk underneath the purple clouds.

## Develop

Use Node.js 24, Make and Python 3. Edit `src/`. Run `make dev` and open http://127.0.0.1:8000. Refresh to see changes. This server skips service worker registration.

- `make test` runs the Node tests without installing packages. Use `make watch` while working on rules.
- `make setup` installs the locked development tools and Chromium.
- `make format` formats the code. `make check` checks syntax, formatting and unit tests.
- `make browser` builds the site and runs Playwright against a temporary local server in portrait and landscape.
- `make ci` runs the complete GitHub Actions test suite. Use `BROWSER_CHANNEL=chrome make ci` with installed Chrome after `npm ci`.
- `make preview` serves a fresh offline-capable build at http://127.0.0.1:8001.
- `make clean` removes generated output. `make help` lists all tasks.

The game registry lives in `src/toybox.js`. Add buttons in shelf order in `src/index.html`. The grid in `src/toybox.css` wraps them into rows.

## Release

Increment `x_release` in `src/manifest.json` for each release. Run `make ci`. The build recreates the ignored `dist/` directory from `src/`, adds the update script and generates the offline cache inventory and version. Only put public files in `src/`.

GitHub Actions runs the tests on pushes and pull requests. A successful push to `main` publishes only the tested `dist/` artifact to [GitHub Pages](https://tiagoamaro.github.io/doodle-bloom/). Keep links and assets relative to the project path.

## License

The [MIT license](LICENSE) covers the code, artwork and generated sound effects to the extent the project holds rights. Artwork and twelve animal calls were AI-generated. The elephant call is an edited excerpt of a CC0 recording. Its original dedication remains in place. See [audio credits](src/calls/credits.txt).
