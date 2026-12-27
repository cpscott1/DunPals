# Sunspire Market

Design A from Cam's shop reference picture (December 26, 2026).

| File | What it is |
|---|---|
| `SunspireMarket.glb` / `.json` | The stall. 10,424 triangles. Built with Meshy from `SunspireMarket-concept.png` (20 credits, task id in `SunspireMarket-job.json`), then slimmed, repainted and given raised gold suns by hand. |
| `SunspireHats.glb` / `.json` | Nine light copies of the real hats for the shelves. |
| `hats.json` | The three wearable hats, plus the moved hair points and paint patches for all six trainers. |
| `hat-*.webp` | Counter pictures, cut from the reference. |
| `tools/` | The scripts that made these files. Kept for reference. They use paths from the machine they ran on. |

`build.py` embeds the JSON files. The web version fetches `hats.json` only when a hat is first tried on or worn.

**If a trainer model changes**, its hats must be fitted again: `hats.json` lists that trainer's points by position. `build.py` and `verify-shop.cjs` stop with "Refit hats" when the counts differ.

Hana's walking model (`art/strides/hana-stride.glb`) also has a repaired face surface, cleaned paint and a rebuilt hat compass. Her untouched source is still `art/strides/hana-source.glb`.

The other walking models had stray paint tidied with `tools/clean.py` and saved with `tools/ship_paint.py`. Their shape, bones and motion are the same as before. `hats.json` also carries hair for the back of the head where a trainer's own headwear used to be: Maya's low ponytail, Sora's and Hana's locks, and Kai's short back.
