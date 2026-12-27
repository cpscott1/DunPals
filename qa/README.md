# DunPals production and visual review

Start with one player problem. Record the scene, input and expected result. For Bloomfall, a first-time player should see the crossing, reach Pip without catching on scenery, understand the request and find the first pickup. For the Vault, watch whether they can explain the first three commands. Check this with a person before applying the pattern to other islands.

## Build and verify

1. Edit island records in content/islands.json and lessons in content/vault.json. Preserve IDs and order for existing saves. Keep copy short enough for the narrowest display.
2. Run `python3 build.py` on macOS, then `sh qa/check.sh` from the project root. The solver prints shortest plans using S for step and B for bump. Play each changed puzzle too. A solution proves reachability, not clarity.
3. Run `python3 qa/proof.py candidate replay/run --serve`. Open the printed local URL twice at the same size and wait for Replay complete each time. Run `python3 qa/compare.py candidate` in a second terminal. Use a new label per build. Compare within the same device and browser. The eight hashes cover game canvases only. Review the HUD separately.
4. To examine movement freely, use `python3 qa/proof.py review camera/live --serve`. Keep the printed address local. Stop the server with Control-C when finished.

## Review a change

Capture before editing with `python3 qa/proof.py before bloomfall`, rebuild, then use `python3 qa/proof.py after bloomfall`. Omit the area for all 40 views in views.json. Chrome writes PNGs and metadata under proof/AREA/LABEL. If headless Chrome cannot start, add --serve and open each area/shot path on the printed server. Save full-window screenshots manually. A server response alone does not count as visual approval.

Compare both passes at matching size in color and grayscale. Check the focal point, path, silhouette, shadow contact, clipping, water edges, lighting and text contrast with the HUD visible. Watch a full run, turn, jump, double jump and landing for each trainer. Check the hands from behind and both sides. Watch strike and special connect with the opponent, then check shield depletion and recharge. Log rejected changes with a reason and retest the same view.

## Before sharing

Test the student build on a school device. Record viewport, browser, ready time, typical and slow frame times, and any stalls without recording. Replay timings include instrumentation. Check keyboard and touch, audio off, pause, save and reload, offline launch, and a complete workshop-to-battle loop. Keep playtest notes anonymous. Have a human review the visuals and lesson, record open issues and identify the last working build before release.

## Rejection log

| Area | Reject when | Check again |
| --- | --- | --- |
| Trainers | Extra arm movement distorts the authored swing | Run, turn and land from both sides |
| Fountain | Water appears disconnected from its basin | Menu and Sunspire fountain in motion |
| Combat | Special stays on the attacker | Arena special through impact |
| Controls | Smoke test expects obsolete movement text | Compare the displayed Shift and WASD hint with actual movement |

For a side-by-side sheet with a grayscale switch, run `python3 qa/review.py bloomfall before after` after both captures. Open the HTML path it prints. The sheet requires every PNG for that area.

In fixed browser views press G to toggle grayscale for the entire frame, including the HUD.

## Volume 4 character review

Run `python3 build.py` and inspect the Cast lines. Each row represents a model variant. Embedded clip counts exclude procedural animation. Bytes measure serialized model data in the HTML, not compressed GLB size. Legacy models above 10,000 triangles generate warnings. Target 5,000–8,000 for new human meshes and 500–2,000 for small props.

The build rejects invalid four-slot skin data, joint indices outside the palette, unnormalized weights and out-of-range triangle references in compacted models. It preserves the source GLBs. The Pal art lock remains in force.

For each replacement, record source and rights, then check these items before approval.

1. In Blender inspect adjacent boundaries for gaps in neutral pose. Keep intentionally separate clothing and props independent.
2. Check weight ownership at the cuffs, shoulders and hips. Confirm the palette matches the actual runtime rig before changing bone counts.
3. Test overhead reach, deep squat and full stride. Inspect the ten worst stretched vertices. After three failed revisions, isolate the problem joint for remeshing.
4. Compare first and final samples before dropping a duplicate endpoint. Measure planted foot drift in world space with root motion. The legacy boot test covers only its procedural rig.
5. Leave Apply Transform off for skinned export. Reimport into a clean scene and inspect orientation, scale and every clip. Compare fixed browser views and measure real device performance on a school Chromebook before sign-off.

## Bloomfall route review

Run `python3 qa/proof.py bloom-route bloomfall/walk --serve`. The walk starts at the Sunspire end of the bridge, holds W toward Bloomfall and presses E when Pip is in range. Expect the page title to become “Reached Pip” with both routes available. The 660-frame limit allows the 16-unit crossing at 1.75 units per second. A stall reports the final position.

Check the fixed conversation view for legible secondary choices. Compare bank, market, return and restored with the arrival, bridge, keeper, grove, meadow and night views. Use G for grayscale.

| View | Rejected detail | Retest |
| --- | --- | --- |
| Keeper and night | Pointed trail end, dark paving at the junction | Follow the curved path from the bridge to the steps in both light settings |
| Bank and restored | Stacked stones and flowers across the orchard walk | Check the seven stepping stones and both sides of the restored garden |
| Grove and meadow | Pickup lost against nearby flowers | Check the outlined flower at game scale and in grayscale |
| Conversation | Dark labels on blue choices | Read both route names and Leave before choosing |

### Bloomfall meshes

Run `python3 art/bloomfall/sculpt.py` to regenerate the seven local GLBs from the authored profiles. The files use local Y-up coordinates and painted vertex colors. Run `python3 build.py` to pack them into the terrain pass. Check neutral geometry with `python3 qa/proof.py clay bloomfall --serve --clay` and compare against the same route without the clay flag. Keep the path free of raised decals and intersecting stones.

### Sunspire Court

Run Blender in background mode with `blender --background --factory-startup --python-exit-code 1 --python art/sunspire/forge.py` from the repository root. The script constructs the scenery in Blender, recalculates face orientations, triangulates and bakes the palette into 17 local GLBs. Run `python3 build.py` after regeneration.

Use `python3 qa/proof.py court sunspire --serve --clay` to inspect the stonework first. Run again without `--clay` and append `#gray` to each view for a value check. Compare the north and south approaches, both side crossings, Beacon Hall, market, workshop exterior (approach), workshop entry, spring, spawn and night. Check that the jewel clears the upper pool, the market banner meets both posts, and the compass stays readable behind the objective. The first pair of lanterns on each bridge sits over the existing rail collider. Run `node verify-collision.cjs` to check off-centre approaches after changing them.

### Emberwatch option B

Run `blender --background --factory-startup --python-exit-code 1 --python art/emberwatch/forge.py` then `python3 build.py`. Both Sunspire and Emberwatch use the Blender helpers in art/painted_mesh.py. Keep the deck parabola and stair elevations synchronized with marketHeight in game.html. Run `node verify-collision.cjs` for the three bridge lanes and the dock stairs in both directions. Inspect `python3 qa/proof.py foundry emberwatch --serve` in daylight and at night. Use /emberwatch/traverse for a live crossing, /emberwatch/cargoSide for the rail stop and crane and /emberwatch/rail for the southern cog.

## Animation intake and review

Before animating a new character, record its source and license, list joints, materials and actions, and compare the hierarchy and bind pose to the target rig. Test an arm raise, head turn and bent knee from the front and three-quarter view. Keep the existing 16-joint trainer rigs unless a demonstrated deformation needs more joints.

Get Cam's approval on a readable key pose and a labelled 4–8 frame sheet before finishing a new loop. Include contact, passing and lift on both sides. Check balance, arm clearance and mesh clipping. Record stance foot drift in world space and hand-to-prop gaps at contact. Use the 5 mm target only with calibrated scene units.

Run `python3 qa/stride_loops.py` to check all six trainers. The exporter compares source samples 0 and 48 within 1e-5 in normalized height or quaternion components and checks for quaternion sign flips across the runtime wrap. These checks cannot certify planted feet, hand contacts or visual quality. Review in motion at gameplay speed before sign-off.

## GLB and prop review

Install the pinned validator once with `npm ci --prefix qa --ignore-scripts`. For an art release, run `python3 qa/validate_glbs.py` before building. It checks uncompressed GLBs in the project root, models, art and rigged folders using the same missing-normal repair as the packager. Errors block QA. Use `--original` to reproduce the source audit without repairs. Originals and Pal hashes stay intact. Repairing a shading direction does not remove a degenerate face or prove that a mesh is closed. Investigate warnings separately.

After building, `node verify-normals.cjs` checks the final textured models for missing or invalid directions. Vertex-painted scenery uses a different shader. Run the complete suite with `sh qa/check.sh`.

For each new prop, separate measured results from visual observations.

- Record dimensions, floor offset, triangle and material counts, validator results and capture hashes. Inspect open edges, disconnected shells, intersections and tiny unintended gaps in Blender. Verify rigid pivots at their mechanical joints.
- Review front, right, top and three-quarter views, then compare scale beside Mr. Cam. Check seams from the most revealing angle at 768×432 and 360×640 in gameplay. Reject blank, mis-sized or unexpectedly identical passes. Record what was actually visible and what still needs human review.

Use `python3 qa/proof.py review assets --serve` for the repaired-model sheets. The four active groups are trees, props, halls and cast. The archive sheet loads four superseded variants only on that route. Each row uses the front, side, overhead and angled cameras. Use a square viewport for four rows, 4:3 for three and 2:1 for two. Repeat with --clay. The cast uses identity transforms for all joints. Check real poses separately in bloomfall/hana and arena/crown.

## Picture scores and the trainers' walk

`python3 qa/cv_check.py before.png after.png --ignore x,y,w,h --out proof/cv/name` scores a matching pair and puts the evidence on one sheet. Its header holds the rules. It needs `opencv-python-headless`, stays in development and never goes in the game. With `--proof AREA before after` it reads the pictures from qa/proof.py. For a light colour pass on scenery expect ssim above .96 and edge_iou above .85. A lower edge score means something moved.

The walk is made by art/maya/stride/walk.py. Run it to refresh the six trainers, then `python3 qa/stride_loops.py`, the build and `node verify-maya.cjs`. The checks fail when a shoe moves forward on the ground, slides more than .03 body heights in one step, clears the ground by less than .03 or more than .07, when any joint jumps more than 15 degrees between samples, or when a knee bends backwards or past 150 degrees. `MEASURE_ONLY=1 node verify-maya.cjs` prints the walking numbers without failing. The sheets still need Cam's eyes.
