# LEAD CS 13.0 — The Ancient Egyptian Theme Reveal

*An ancient world, painted in time, comes alive.*

This is a 90-second cinematic theme reveal for **LEAD CS 13.0**, the Leadership Development Seminar of AIESEC in University of Moratuwa. It's 16:9, 1920×1080, 30 fps, H.264 video with AAC stereo audio.

Everything is original and procedural. There is no stock footage, no samples and no third-party art. The visuals are mural-style 2.5D vector animation drawn on an HTML canvas. The score and sound design are synthesised in Python.

## Deliverables (`out/`)

| File | What it is |
|---|---|
| `LEAD_CS_13_Theme_Reveal.mp4` | The full film with the typographic **placeholder** wordmark "LEAD CS 13.0". |
| `LEAD_CS_13_Theme_Reveal_CLEAN_LOGO.mp4` | The same film. The final scene keeps a clean, empty centre for compositing the official logo in post. The particles ring the logo area and the tagline stays. |
| `LEAD_CS_13_score.wav` | The original score and sound design (48 kHz stereo) as a stem. |
| `stills/` | Key frames, for approvals and social posts. |

> **Logo:** no official logo file was supplied, so the end card uses a Cinzel wordmark as a placeholder.
> If you add the real logo (`src/logo.png`), it can be built into the particle convergence. Otherwise, composite it over the clean-plate version. Centre it at roughly x=960, y=500 within a 1300×300 area.

## Storyline / timing

| Time | Scene | What happens |
|---|---|---|
| 00:00–00:10 | 01 The Mystery | Black. Desert wind and a low drone. "NOTHING YET." / "NOT EVERYTHING IS REVEALED." / "THE STORY REMAINS HIDDEN." A stone-and-metal impact ends the scene. |
| 00:10–00:22 | 02 The Entrance | The camera travels along engraved sandstone (hieroglyphs, gold pigment traces, cracks), finds a narrow opening and pushes in. Inside is a dark corridor with painted borders, shafts of light and dust. A small golden light flickers in the distance. |
| 00:22–00:38 | 03 The Walls Come Alive | A vast mural lies motionless. The painted torchbearer's torch ignites and light floods the wall. His head turns and his arm adjusts. He peels away from the wall, leaving a painted "ghost" and casting a shadow. He walks along the mural, leaps the border pillar into the next painting, and the camera dives into it. |
| 00:38–01:00 | 04 The Ancient World Unfolds | One continuous parallax journey: a temple colonnade, the city and pylon gate, obelisks, colossi and an avenue of sphinxes, pyramids under a golden sun, then the procession, marching soldiers and banners. Glowing ankh, djed, scarab and was signs dissolve into particles between the zones. |
| 01:00–01:08 | 05 Everything Stops | The guide reaches a grand royal mural. Everything freezes. The flame flickers once and goes out into darkness and silence. A bass impact follows, then a high-speed pull-back through the corridor and out of the opening. |
| 01:08–01:20 | 06 The Pharaoh's Reveal | The first full view of the great pyramid: a desert, a vast army in ceremonial formation and a golden palanquin throne. The camera slowly pushes in on the Pharaoh (nemes, gold-and-turquoise collar, crook), who raises his arm and points to the sky. |
| 01:20–01:26 | 07 The Symbol of Power | The camera tilts up and the sky darkens. A luminous Eye of Horus draws itself, flares and bursts into thousands of particles. |
| 01:26–01:30 | 08 The Final Reveal | The particles swirl and converge into LEAD CS 13.0 on an obsidian field with faint Egyptian motifs. A shimmer sweeps across. "SOMETHING LEGENDARY IS ABOUT TO BEGIN." |

## Art direction (as implemented)
- **Style:** Egyptian mural composite perspective (profile head and legs, frontal shoulders, almond eye with kohl). The figures have bold dark outlines, flat pigment fills with light shading and papyrus/plaster textures. Recurring characters keep identical proportions and costume throughout.
- **Palette:** obsidian `#171512`, pharaoh gold `#C99B42`, papyrus `#D8BC87`, terracotta `#A94F32`, turquoise `#176D69` and sandstone ivory `#E7D9B9`.
- **Hieroglyphs:** pictorial signs only (ankh, djed, was, scarab, Ma'at feather, sun disk, water, reed, lotus, falcon, wedjat). They are used decoratively, never as fake "translations".
- **Typography:** Cinzel / Cinzel Decorative (SIL Open Font License), bundled in `src/fonts/`.

## Rebuilding

Requirements: Node 18+ with Playwright (Chromium), Python 3 with NumPy, and ffmpeg.

```bash
# preview in a browser (plays in real time; append ?t=60 to start at 60 s, ?clean for the clean plate)
open src/index.html

# 1) render picture (3 parallel workers, about 4 min)
node tools/render.js out/picture.mp4 --workers 3
node tools/render.js out/picture_clean.mp4 --workers 3 --query '?clean'

# 2) synthesise score
python3 tools/score.py out/LEAD_CS_13_score.wav

# 3) mux
ffmpeg -i out/picture.mp4 -i out/LEAD_CS_13_score.wav -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart out/LEAD_CS_13_Theme_Reveal.mp4
```

All cue times are in `src/scenes.js` (visuals) and `tools/score.py` (audio), and the two files share the same timeline. To retime a beat, change it in both.
