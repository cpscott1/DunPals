# Milestone 7 · First performance pass

Baseline 205bcda. Rebuild with `python3 build.py`, then run `node verify-render.cjs`. To compare another standalone build, pass its HTML path as an argument. The test counts indexed model draws across 12 camera angles per island at 1400 × 800 with stub graphics. Terrain draws are excluded. These are submission counts, not GPU measurements.

| Scene | Full before | Full after | Low before | Low after |
| --- | ---: | ---: | ---: | ---: |
| Sunspire | 230 | 120 | 85 | 69 |
| Bloomfall | 149 | 101 | 105 | 81 |
| Emberwatch | 169 | 107 | 121 | 92 |
| Frostveil | 155 | 98 | 113 | 85 |
| Astrarium | 173 | 108 | 124 | 93 |

A separate in-app browser check rotated the camera at Bloomfall near Pip at 1280 × 720. After ten warmup frames, the next 100 frame intervals averaged 100.0 FPS before and 100.1 FPS after. The 95th percentile interval went from 11.1 ms to 10.8 ms. Short samples do not establish a sustained FPS gain. The test used an isolated save with the Bloomfall beacon flag alone, which also exposed a stale pickup prompt on the baseline.

All 13 local scripts passed. The remaining release checks include Chromebook frame pacing, portrait and short landscape layouts, a full playthrough with fresh and migrated saves, accessibility checks, and five first-time players.
