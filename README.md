# Doodle Bloom

A small, wordless toy box for preschoolers. Pick a picture to play, tap the gray triangle for a demonstration, and use the house to return. Stars change difficulty.

Play tic-tac-toe, race with dice, catch apples, brush teeth, match animal pairs, explore a maze, jump over obstacles or feed five animals. Two-player games share one screen.

## Run locally

Serve the static site with Python 3 from the project root.

    python3 -m http.server 8000 --directory dist

Open http://localhost:8000 in a browser. No build or dependency installation is needed. The installed app caches its assets after the first successful online load.

## Test

Use Node.js 24 and run the following from the project root.

    node --test test/*.cjs

The seeded tests exercise maze connectivity, obstacle retries and food matching. For browser testing, check touch, keyboard, the tutorial, reset, the return animation and an offline reload.

## License

The [MIT license](LICENSE) covers the code, artwork and generated sound effects to the extent the project holds rights. Artwork and twelve animal calls were AI-generated. The elephant call is an edited excerpt of a CC0 recording. Its original dedication remains in place. See [audio credits](dist/calls/credits.txt).
