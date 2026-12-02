# Shashwat Kashyap — The Hall of Fame

A walk-through **cathedral of systems**: eight spaces built in light, each with its own architecture and its own way of showing the work. Only the walking camera is shared with Mansi's exhibition; the rooms, the showcases, the lighting, the HUD, the entrance and the detail view are all new. It has two modes that share one data file:

| Page | Mode |
|---|---|
| `index.html` | **The Hall of Fame:** an immersive hall of 8 spaces, 72 exhibits and 44 views |
| `profile.html` | **The Index:** the cinematic one-page profile ("Systems, in light"), with everything on one scroll |

Both pages read `js/data/profile.js`. Edit content there once and both update.

## Run
```bash
cd shashwat-kashyap-hall-of-fame
python -m http.server 8767        # or: npx serve -l 8767
# http://localhost:8767/  (the hall)   ·   http://localhost:8767/profile.html  (the index)
```

## Deploy (Vercel, free)
```bash
npx vercel          # framework: Other · no build command · output ./
npx vercel --prod
```
`.vercelignore` skips the tools and screenshots.

## The floor plan
Black glass underfoot (a live reflection on desktop), architecture drawn in emissive lines, and bloom that turns those lines into light. Only the current space and its neighbours are drawn.

| Space | Architecture | How the work is shown |
|---|---|---|
| **00 · The Nave** | A 9 m vault, a colonnade of light pillars and gothic ribs | Your name hangs in light mid-nave. **Capabilities** is a sculpture: three stacked glass strata (Foundation → Application → Applied), one glowing point per skill, each annotated by a glass pane listing every group and skill |
| **01 · The Corridor of Time** | A narrow passage with a gold line of time in the floor and year marks | Freestanding edge-lit glass **monoliths** in date order (CodSoft, DST app, campus roles, Furnish Me, Oohr), Pinaqtech live, then the AA2IT and MinQro monoliths, each with a **hologram** of its system (FMCG DMS + SFA; the MCP agent-access layer) |
| **02 · The Amphitheatre** | A ring of light ribs, open to the next space | The way in is a **gateway for Convo & Connect**: its mark glowing on glass and its live site. **20 live sites float in a circle** on beams of light (all client sites, TravNexa, ICIEM, TEDx, MCA Placement, Ctrl+Alt+Elite), and an **upper tier above the exit, “Now building · 2026”**, holds Highland Realty Group, Libra Groups, The Regal Inn, TriStar 1947 and Women Voyagers. The floor is the **Convo & Connect sector map** with the firm's mark at its centre |
| **03 · The Laboratory** | A blueprint grid floor and light panels | Five systems as **holographic graphs** over lab tables, with data pulses travelling along the architecture (SkyVault, AI Interviewer, File Vault, CapitalFlow, Nagrik NCR); SkyVault live |
| **04 · The Orrery** | A latitude-lined dome | The paper open on a **lectern**; the hybrid curve and its scatter as a sculpture inside orbit rings; the four results orbiting in light (0.9757 · 5.51% · 90.25% · 8); the method graph; Carbon.ESG live |
| **05 · The Vault** | A 13 m tower around a column of light | The **14 archive cards rise in a spiral**; you climb on floating glass steps. F1 Oracle live; also built and the additional web experiences |
| **06 · The Sanctum** | A rotunda with an oculus and a beam of light | Three gold **trophies** turning under the oculus; six **stelae** in a ring (MCA, BCA, Agentforce credential, Trailhead, leadership matrix, sports) |
| **07 · The Scriptorium** | A warm reading room, the exit as a door of light | Three anthologies floating over a table, publications & writing, the summary; then "Systems that hold." and the contact card |

**Every exhibit opens.** Click or tap anything that glows to see the full record: every bullet, metric and link. Live sites have a visit button.

**Controls:** scroll or the arrow keys to walk · drag to look · click to open · ← → between exhibits in a space. The chapter spine on the left jumps between spaces; "Exhibits" lists everything in the current space, so a keyboard user can reach every exhibit. Deep links: `index.html#time`, `#amphi`, `#lab`, `#orrery`, `#vault`, `#sanctum`, `#scriptorium`.

## Inside the hall: cinema and craft
**The walk**
- **Prelude:** three lines fade in while your name gathers out of scattered light; then Enter.
- **Boards wake as you approach:** every board sits at about 30 % brightness from afar and comes up to full as you near it.
- **Thresholds:** crossing into a space swells the light in that space's colour, plays a letterboxed chapter card ("Chapter 02 — The Amphitheatre") and a low tone if sound is on.
- **Motes in the light:** each space has its own drifting dust in its own colour; in the Vault it rises.
- **Depth of field (desktop):** once you come to rest, the lens racks focus onto what you're looking at and the background softens.

**The showcases**
- **Every live site moves:** 21 screens show three screens of the real site scrolling down and back about every 11 seconds (`assets/sites/tall/`, captured by `tools/capture_tall.py`). The one-screen apps (TravNexa's login portal, SkyVault, F1 Oracle) get a slow camera push-in and drift instead. This runs on phones too.
- **The holograms assemble:** in the Laboratory and the Corridor, each system builds itself node by node as you approach, then data starts to flow.
- **The timeline runs with you:** a pulse of light travels the gold line ahead of you, and each year lights up as you pass it.
- **The oculus:** arriving in the Sanctum, a blade of light sweeps across the trophies (with a soft chime if sound is on).

**Finding your way**
- **Map (M):** a glowing floor plan of all eight spaces with "you are here"; tap a space to go there. It turns vertical on phones.
- **Hover previews:** pointing at anything shows its space, title and one line before you click.
- **Search (/):** type a skill, client or technology; matching exhibits are listed and can be visited directly.
- **Skill spotlight:** "Light them up" (or tapping any skill in the Capabilities record) makes every exhibit that uses it glow, and a bar steps you through them one by one.

**Story & delight**
- **The ending:** the last view walks through the door of light into a white-gold chamber where only the contact card remains.
- **Night / Dawn:** a toggle in the top bar re-lights the whole hall in soft daylight; the choice is remembered.
- **Cursor:** a ring that stretches in the direction you drag, turning into a gold diamond over anything that opens.
- **Haptics:** on phones, a light tap of vibration as you arrive at each view.
- **The reading room:** an unmarked door on the right wall of the Scriptorium, near the exit, leads to a small warm room with the anthologies and a note. It isn't on the map or the walk.

## In-hall text: cinema first, the record on click
Every board in the hall is a **poster** (`poster()` in `painters.js`): a spaced kicker, a serif title fitted to the board, a gold rule, one subtitle, then at most a few large lines or big numerals, and "◇ Open the record". Posters shrink their type automatically rather than overflow. Paragraphs, bullets and matrices live only in the close look, which opens on click. Moving between spaces plays a **chapter card** (letterbox bars, "Chapter 02 — The Amphitheatre", a one-line tagline).

## Automatic quality
The hall watches its own frame rate (on the real clock). If it stays under ~36 fps for two 2-second windows, it quietly steps down one level, once per slow patch, and never back up during a visit. On the first step it shows a short "Lighter mode" note.

| Level | What's turned off |
|---|---|
| 0 | nothing (full) |
| 1 | depth of field |
| 2 | the mirror floor |
| 3 | high resolution and the dust motes |
| 4 | bloom |

The level is remembered for the browser session. Add `?q=0` … `?q=4` to the URL to pin a level, which is useful for testing on a specific device.

## SEO · GEO · AI search
The 3D hall is invisible to crawlers, so `tools/build_seo.mjs` writes the same content as real text, generated from `js/data/profile.js`:
- **`<head>` on both pages:** a keyword-rich title, description, canonical, Open Graph and Twitter cards (`assets/og/og-hall.jpg`, 1200 × 630), `rel="me"` identity links, geo tags and the web manifest.
- **JSON-LD graph:** WebSite, ProfilePage, **Person** (job, employers, alumni, skills, credential with ID, awards, sameAs), **ScholarlyArticle** (the paper), an **ItemList** of works (systems + client sites) and a **FAQPage**.
- **A text guide of the hall:** in `index.html`, a screen-reader section (`#hall-guide`) that walks all eight spaces in words; in `profile.html`, the same guide in `<noscript>`.
- **For AI engines:** `llms.txt` (summary + links) and `llms-full.txt` (everything, with an FAQ); `robots.txt` explicitly welcomes GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others.
- **`sitemap.xml`**, `humans.txt`, and app icons for "Add to Home Screen".
- **Small touches:** each space sets its own tab title (`02 · The Amphitheatre — …`) and deep link; "Share this hall" sits on the contact card; a signed note for developers in the browser console.

**Domain:** the canonical URL defaults to `https://www.shashwatkashyap.com` (the bare domain redirects there). After a production deploy, `node tools/indexnow.mjs` notifies Bing and other IndexNow engines. If the hall lives elsewhere, run `node tools/build_seo.mjs https://your-domain` once, before deploying. Rerun it after editing `profile.js`.

## Updating the screenshots
The client frames are real captures of the live sites (1440 × 900). To refresh them after a site changes:
```bash
pip install playwright && python tools/capture_sites.py tools/sites.json caps/
# then convert to assets/sites/<key>-1440.webp and -720.webp
```
`tools/capture_retake.py` dismisses cookie banners and waits for sleeping Render/Streamlit apps.

## Structure
```
index.html            the hall              profile.html          the index (cinematic page)
css/museum-base.css   tokens & primitives   css/main.css          index styles
css/museum.css        hall HUD & entrance   css/overlays.css      the close look (dark glass)
js/data/profile.js    ← ALL CONTENT (shared)
js/museum/layout.js   the eight spaces, 75 exhibits, 46 camera views (one of them secret) — all derived from profile.js
js/museum/world.js    architecture in light + the showcases (strata, monolith, screen, hologram, lectern, metric, card, stele, trophy, books, sector map)
js/museum/fx.js       bloom + tone mapping (EffectComposer, UnrealBloomPass)
js/museum/painters.js one layout engine that paints every board from data
js/museum/camera.js   spline camera rig (the shared walking flow)   js/museum/detail.js   the close look
assets/sites/         23 live-site captures   assets/docs/   the Master Profile PDF
vendor/three/         three.js r170 + RoomEnvironment, Reflector, postprocessing (MIT)
```

## Quality checks (final run)
- No console errors on either page; all 44 views visited, and screen, hologram and stele exhibits opened.
- No broken local links. External links are the ones in your PDF plus the live client URLs.
- Tested at 1440 × 900, 1024 × 1366 (touch, reduced motion) and 390 × 844 (touch). Phones get wider framings for the capabilities sculpture and the exit, no floor reflection and lighter bloom.
- Reduced motion turns walks into fades and stops the holograms, orbits and drift. Without WebGL the visitor gets a message pointing to the index.
