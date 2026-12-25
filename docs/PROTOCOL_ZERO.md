# CiPher Room — Protocol: Zero
## First playable development release (0.1.0)

### Repository audit
- Root Vite + React + TypeScript frontend is the active project. Original landing, login, signup, home and protected profile routes exist. JWT API and FastAPI auth/profile backend already exist.
- The separate client/ React scaffold includes empty pages/routes/services; it is not the active game entry.
- FastAPI events service is scaffolded; no authenticated campaign persistence was found in the route overview.
- The old root entry is preserved as /legacy. Login, signup, home and profile remain at their existing URLs; no backend code is removed.
- Known security debt: tracked .env files and a SQLite database exist in the public repository. Their values were not read. Treat their contents as potentially exposed, rotate real credentials, remove those files from tracking and review history before deployment. Existing token storage/security has not been upgraded.
- Original main preserved on backup/pre-protocol-zero; development isolated on protocol-zero/vertical-slice.

### Run on Windows (PowerShell)
From the repository:
```powershell
git switch protocol-zero/vertical-slice
py -m http.server 4173 --directory public
```
Open http://localhost:4173/protocol-zero/index.html in a desktop browser with WebGL2 enabled.
For the original integrated Vite project:
```powershell
npm install
npm run dev
```
Open the Vite URL. The root entry sends you to the new standalone game; /legacy preserves the original landing page. The legacy backend can be configured separately following its existing README.

### Scope and architecture
One complete mission designed as an offline, first-person vertical slice. Explore the containment chamber, collect the keycard, use an isolated virtual shell (ls, cd, cat, grep, find, pwd, help, clear, unlock), investigate a seeded access token, unlock the bulkhead and leave via the emergency passage. Training has no time limit or scares. Hardcore has one hint. No arbitrary commands or external network requests are available in the simulation.

- engine.js: original WebGL2 scene, batched static geometry and simple point-light/fog/flashlight shader, collision geometry and door states.
- mission.js: deterministic seed and command validator, timer, completion, persistence.
- game.js: first-person input, UI, screen states, audio, environmental horror director, subtitles, local checkpoints.
- Native WebGL2 deliberately replaces the suggested R3F stack for this slice because the restricted executor cannot install new packages reliably. Code is dependency-free and can be migrated later.
- Graphics presets adjust render resolution. No PBR textures, shadow maps, imported GLTF assets, full spatial audio, adaptive model, account synchronization, voice assets, server-side score validation or music yet.
- Input: WASD, mouse or arrows to look, Shift sprint, Ctrl crouch, E interact, F flashlight, Tab inventory, J journal, H hints, Escape pause. Click canvas for mouse lock.
- All geometry is original and procedurally generated. See ASSET_MANIFEST.md.

### Verification
`node --test tests/protocol-zero.test.js` — six tests passed in executor.
JavaScript syntax checks and static HTTP server smoke check performed. Chromium was advertised but the binary behind its launcher was missing; the actual WebGL/visual browser test, gameplay input test and performance measurement could not run. No FPS target is claimed. A browser automation test is included for rerun on a machine with Chromium and Playwright installed; it uses saved checkpoint positions to exercise actual interaction UI and does not substitute for manual movement QA.
Vite full production build and existing backend not executed in the restricted workspace.

### Next phases
1. Validate WebGL visuals and input on Ryzen 7 7730U and desktop hardware; fix issues observed. Add first-party audio assets, visible in-world text, improved collision meshes, scene art and motion.
2. Expand the first mission with physical environmental puzzles; polish cinematic and NEXUS voice/dialogue.
3. Build CiPher OS email/network/forensics/cryptography workstations and a schema-validated seeded content model; implement remaining seven missions individually.
4. Integrate legacy JWT backend with migrations for game sessions, attempts, checkpoints, skills, inventory and decisions; harden auth and rate limits, server-side validation.
5. Implement adaptive mastery, generated mission variants, verified leaderboards and endings after completing and testing campaign.
6. Performance, accessibility, real browser QA and deployment.
