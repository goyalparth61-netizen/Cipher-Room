# CiPher Room — Protocol: Zero
## Eight-mission campaign v1.0.0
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
The first mission spans a 12 m containment chamber, an approximately 8 m service tunnel and a 12 m incident-response wing. Four mandatory objectives: find the physical keycard; investigate hidden virtual Linux files and unlock bulkhead; analyze synthetic authentication logs at IR-02; activate extraction gate. A welcome tutorial explains WASD, mouse/arrow look and E. The HUD gives a compass arrow, distance, turn direction, current objective and progress; J opens the journal. The terminal has a step-by-step walkthrough. H requests a hint. Untimed campaign and single-sector practice remove the timer and horror. No commands operate on actual external systems.

### Campaign
Each of missions 02–08 includes a distinct 3D environment, an evidence dossier, a guided security investigation and a gated extraction airlock.

| Mission | Sector / skill |
| --- | --- |
| 01 The Awakening | Containment / Linux and access control |
| 02 The Deception | Abandoned office / phishing detection |
| 03 Ghost in the Network | NOC / traffic investigation |
| 04 The Forgotten Evidence | Forensics lab / evidence integrity |
| 05 Encrypted Memories | Underground vault / Caesar cipher |
| 06 System Breach | AppSec lab / defensive code review |
| 07 The Containment Protocol | Research quarantine / incident response |
| 08 The Final Cipher | AI core / evidence-based decision |

Story, Hardcore, Untimed Campaign and independent Mission Select practice are available. Automatic browser-local checkpoints preserve mission progress, remaining time and settings. Practice does not overwrite the main campaign. The final decision leads to three different narrative endings and a ranked report. NEXUS guidance includes optional browser speech synthesis, subtitles, a minimap, waypoints, journal and hints. Horror intensity, jumpscares, reduced flashing and motion can be configured.

### Rendering
Three.js 0.188.0, WebGL2, original 3D geometry, instanced scenery, generated albedo and bump maps, physically based materials, environment reflections, emissive machinery, dynamic point/spot lighting, fog, moving dust, animated bulkhead and a faceted original horror entity. EffectComposer adds selective preset-dependent bloom and tone mapping. Shadows are High/Ultra only. Low/Medium limit render scale and effects. Dynamic resolution responds to frame timings; it is not a measured FPS guarantee. Default Medium is recommended to try; select Low if the Ryzen 7 7730U integrated GPU struggles.

### Verification and limitations
- 18 automated tests cover sequential eight-sector completion, incorrect answers, each ending, saves/migration, practice, timeouts, walkable paths and construction/update/disposal of the seven added Three.js scenes.
- TypeScript and Vite production build validated, including both HTML entry points.
- npm audit fixed the eight reported dependency vulnerabilities using available compatible updates and returned zero at verification time. No forced major upgrades.
- Browser/WebGL visual and real FPS verification could not run because the workspace Chromium executable was unavailable. The optional Python Playwright smoke test covers UI interactions across all eight stages using saved checkpoints; it must be run on a machine with Chromium. Manual first-person movement and visual comfort testing still required.
- Current assets are original procedural geometry and textures, not photorealistic scanned GLTF/UE5 assets. This is an eight-mission original stylized campaign, not a photorealistic AAA production. Existing authentication and backend code remains separate.
- Existing repository historically tracks .env and a SQLite database. Treat any real credentials as potentially exposed; remove from tracking and rotate privately before public deployment.
