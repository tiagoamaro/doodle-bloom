# Doodle Bloom development

- Keep gameplay wordless, touch-friendly and forgiving for a three-year-old. Preserve the pastel crayon artwork, animated demos, sound switch, reset, confetti and toy-box transitions.
- Edit src only for site content. Use make dev locally. Build with make build and let GitHub Actions publish only dist to GitHub Pages after tests pass on main. The toybox.js registry connects eight separate game files. The newer modules export rules separately from mount, which owns browser interactions.
- Write a failing test for a rule before changing it, run node --test test/*.cjs with Node 24, then refactor. Keep random sources injectable. Name important values and keep shared UI in play-tools.js, effects.js and stars.js.
- Increment src/manifest.json x_release for each release. The build generates the cache suffix and inventory. Run make ci before publishing.
- Use focused commits with short imperative subjects. Credit Codex as in Bloodline and Hemophone when co-authoring.
