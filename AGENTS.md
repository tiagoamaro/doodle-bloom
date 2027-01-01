# Doodle Bloom development

- Keep gameplay wordless, touch-friendly and forgiving for a three-year-old. Preserve the pastel crayon artwork, animated demos, sound switch, reset, confetti and toy-box transitions.
- Edit src only for site content. Use make dev locally. Build with make build and let GitHub Actions publish only dist to GitHub Pages after tests pass on main. The src/main.ts registry connects the individual game modules. Use strict TypeScript. Each game exports mount for browser interactions. Keep testable rules in separate modules.
- Write a failing test for a rule before changing it, run make test with Node 24, then refactor. Keep random sources injectable. Name important values and keep shared UI in src/shared/.
- Increment src/public/manifest.json x_release for each release. The build generates the cache suffix and inventory. Run make ci before publishing.
- Use focused commits with short imperative subjects. Credit Codex as in Bloodline and Hemophone when co-authoring.
