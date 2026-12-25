# CiPher Room — Protocol: Zero
## Cinematic development build 0.2.0
The original authentication/profile portal remains available at /legacy. The game is the default entry and is now a separately bundled Vite page at /protocol-zero/index.html.

### Windows / VS Code
```powershell
git switch protocol-zero/vertical-slice
git pull --ff-only
npm.cmd ci
npm.cmd run dev
```
Open http://localhost:5173/protocol-zero/index.html (use the actual Vite port). The old standalone Python server no longer works because Three.js is bundled by Vite. For production: npm.cmd run build; npm.cmd run preview. Serve the complete dist folder, including the assets folder.

### Mission 01 — The Awakening
The first mission spans a 12 m containment chamber, an approximately 8 m service tunnel and a 12 m incident-response wing. Four mandatory objectives: find the physical keycard; investigate hidden virtual Linux files and unlock bulkhead; analyze synthetic authentication logs at IR-02; activate extraction gate. A welcome tutorial explains WASD, mouse/arrow look and E. The HUD gives a compass arrow, distance, turn direction, current objective and progress; J opens the journal. The terminal has a step-by-step walkthrough. H requests a hint. Training mode removes the timer and horror. No commands operate on actual external systems.

### Rendering
Three.js 0.188.0, WebGL2, original 3D geometry, instanced scenery, generated albedo and bump maps, physically based materials, environment reflections, emissive machinery, dynamic point/spot lighting, fog, moving dust, animated bulkhead and a faceted original horror entity. EffectComposer adds selective preset-dependent bloom and tone mapping. Shadows are High/Ultra only. Low/Medium limit render scale and effects. Dynamic resolution responds to frame timings; it is not a measured FPS guarantee. Default Medium is recommended to try; select Low if the Ryzen 7 7730U integrated GPU struggles.

### Verification and limitations
- Nine pure mission/collision/waypoint/checkpoint tests, including new evidence and extraction constraints.
- TypeScript and Vite production build validated, including both HTML entry points.
- npm audit fixed the eight reported dependency vulnerabilities using available compatible updates and returned zero at verification time. No forced major upgrades.
- Browser/WebGL visual and real FPS verification could not run because the workspace Chromium executable was unavailable. The optional Python Playwright smoke test exercises menu, task UI and checkpoints; it must be rerun on a machine with Chromium. Manual first-person movement and visual comfort testing still required.
- Current assets are original procedural geometry and textures, not photorealistic scanned GLTF/UE5 assets. This is a larger first mission, not the eight-mission campaign. Existing authentication and backend code remains separate.
- Existing repository historically tracks .env and a SQLite database. Treat any real credentials as potentially exposed; remove from tracking and rotate privately before public deployment.
