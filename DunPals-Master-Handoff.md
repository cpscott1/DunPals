# DunPals · The Four Beacons — Master handoff

**21 December 2026 · Local Mac workspace · For the next developer**

DunPals is a single-player WebGL 2 adventure for ages 10–18. The player chooses a trainer and a companion, helps island residents, restores beacons, learns programming through Cog’s actions, and takes earned advantages into arena battles. Keep the first few minutes approachable for a ten-year-old and offer older players optional depth. The current product is a browser game. Roblox is a longer-term idea.

**Start with the Gate Trial.** Its visual goal and success rule disagree. Reproduce it before changing the lesson. Before preparing any release, reconcile the checkout described below.

## How to read this snapshot

- **Source verified** means present in the local files reviewed for this handoff. It does not establish playability on every device.
- **Previously tested** means a prior browser session or test run recorded the result. No tests, rebuilds or deployments were run to create this document.
- **Reported** means a playthrough or user observation still needs reproduction on the current build.
- **Proposed** means a design decision or experiment remains open.

Use [DunPals-Living-Notes.md](DunPals-Living-Notes.md) as the ongoing playtest and research log. Read its opening priorities, Gate Trial entry and Neopets research before planning work. Append dated findings using its template, including build, save state, evidence and retest result. The notes are currently untracked locally. A GitHub checkout alone may omit them.

[AGENTS.md](AGENTS.md) records local production rules. [README.md](README.md), [PLAY.txt](PLAY.txt) and [qa/README.md](qa/README.md) cover development, player help and visual review. [DunPals-Handoff.md](DunPals-Handoff.md) is historical background. Its trainer prototype priorities and past spending approvals are not current instructions. The [first adventure](docs/first-adventure.md), [milestones](docs/phase-2-milestones.md), [integration plan](docs/phase-2-integration.md) and [performance notes](docs/m7-performance.md) describe intent and earlier milestones. Check the source and tests before treating a milestone as complete.

## Which version do I have?

| Snapshot | Evidence and implications |
|---|---|
| Working project | `/Users/cameronperry/DunPals`. The local branch is `integration/first-light`, HEAD `0322358`. Many modified and untracked files contain important work. Local remote-tracking refs were stale. The branch name or a clean-looking ahead/behind count cannot identify the playable version. |
| Last verified public release | [Day 5, b9e8db7](https://github.com/cpscott1/DunPals/commit/b9e8db7916882abda59a17da2299aab8718f8846) followed `930ef6a` on `integration/first-light`. [Pages job](https://github.com/cpscott1/DunPals/actions/runs/50918141814) succeeded. The public menu and Shadow Puff rendered during that session. [Public game](https://cpscott1.github.io/DunPals/). Remote HEAD was not rechecked for this handoff. |
| Latest local build | The 17:00 rebuild includes the newer Nia conversation. Compared with the separate Day 5 checkout, `residents.js`, `workshop.js`, `game.html`, `build.py`, `verify-residents.cjs` and generated `DunPals.html` differ. No later publication was verified. Test locally to see Nia’s update. |

**Protect the working tree.** The previous release used a separate checkout because this session could not write the project’s Git metadata. Do not reset, clean, force-push or pull over the Mac files. Preserve modified and untracked work and the living notes in a private backup first. Compare against a fresh checkout of [cpscott1/DunPals](https://github.com/cpscott1/DunPals) on a separate development branch. Check the actual remote tip and review differences file by file. Port only intended source, content and tests, regenerate outputs and review again. A prior temporary checkout under `/tmp` is expendable. Old ZIPs and the standalone winter prototype are not the development baseline.

## Run it locally

Start in the project root. Use Chrome with WebGL 2, Python 3, Node.js and npm. The validated development path is macOS with `sips`. Blender, Meshy and API credentials are unnecessary to play or rebuild existing packaged art.

**Fastest check** — open the existing `DunPals.html` directly for offline gameplay, or run one of these servers in its own Terminal window. Keep it open. Stop with Control-C.

```sh
cd /Users/cameronperry/DunPals
python3 -m http.server 8777 --bind 127.0.0.1 --directory _site
```

[Split web build](http://127.0.0.1:8777/) uses the same relative pack loading as Pages. Serve the directory over HTTP. Opening its index through a file URL can break pack requests.

```sh
cd /Users/cameronperry/DunPals
python3 music/serve.py
```

[Standalone game with local music](http://127.0.0.1:8765/DunPals.html) uses an allowlisted server that builds the audio catalog from local files. The split server serves only what exists in `_site`. A fresh split build may lack audio until the Pages audio staging steps run.

- Connection refused usually means no listener. Check the Terminal and port. For an address-in-use error, inspect `lsof -nP -iTCP:8777 -sTCP:LISTEN` or substitute 8765. Reuse the correct server. Never kill an unknown process.
- The adventure stores flags under `dunpals.beacons.v3` in localStorage. Host, port and browser profile matter. File URL storage varies. “Session only” means persistence failed. Use a separate test profile for fresh runs. Never clear a player’s save. A hard refresh updates code but should preserve the same origin’s progress.
- For a source change run `python3 build.py` from the root. It validates and writes the standalone game, then calls the split packager. Run `python3 web_build.py` alone only to repack an already current standalone file. Refresh after either build. No watcher is assumed.

## Architecture and editing map

The build assembles HTML, CSS, classic JavaScript and packed model data into one game. Functions share scope. A change to a flag, DOM ID or load order can affect several systems. **Never hand-edit generated DunPals.html, _site/index.html or packs.**

| Files | Responsibility |
|---|---|
| [game.html](game.html) | Runtime template, WebGL scene and canvas overlays, camera, input, collisions, save flags, journal, adventure and combat loops. Start at `frame`, `reset`, `interaction`, `interact`, `exploreStep`, `strike`, `updateGuard`, `render` and `prepareScene`. |
| [interface.html](interface.html), [interface.css](interface.css), [interface.js](interface.js) | Menus, HUD, controls, retry, trainer and partner choice, guidance, Skykeeper, practice and winter summary. Some global styles still live in game.html. Check narrow layouts after changing shared selectors. |
| [residents.js](residents.js), [workshop.js](workshop.js), [workshop.css](workshop.css) | NPC records, poses, favors, Nia’s pump and conversation camera. Workshop owns the lesson state machine, shield bench, studio rendering and drawing human residents. Check both files for character issues. |
| [specials.js](specials.js) | Signature and ultimate visuals. Damage, range, charge and input are also in game.html. A visible hit effect alone does not prove damage. |
| [content/islands.json](content/islands.json), [content/vault.json](content/vault.json), [production.py](production.py) | Island and lesson records, ordering, puzzle solver, release checks and [Pal art lock](content/pal-art.lock.json). Preserve IDs and order. Numeric flags reference array indices. |
| [build.py](build.py), [web_build.py](web_build.py) | Offline assembly and web splitting. The shell retains model bounds. Required models load on demand, simulation pauses for missing assets and detail textures replace previews. Check failed pack requests and the boot overlay first for loading stalls. |
| `models/`, `art/`, root GLBs, rigged asset folders and job manifests | Source models and procedural scenery. Inspect `asset_qa.py`, `glb_normals.py`, `stride_clips.py`, `mentor_fit.py`, `wing_fit.py` and `key_geometry.py` before changing rigs or attachments. |
| `music/dunpals_audio_manager.js`, `music/score.js`, `music/effects.js`, `audio/` | Playback, regional scoring, feedback and approved audio files. Generation scripts are development tools. Keep keys outside the repository and browser. |

## What the player can do — source verified

**Controls.** WASD or arrows move. Hold Shift with movement to run, tap Shift to dodge, hold C to walk quietly, Space to jump and again to double jump. E interacts, Q opens tracking, Escape pauses or backs out. Drag to orbit and scroll to zoom. J strikes, K uses a special, L guards and U triggers a full-charge ultimate. Test with the keyboard even when reviewing phone-sized layouts. Full touch play has not been established.

| Route from Sunspire | Landmark and contact | Goal |
|---|---|---|
| Center | Beacon Hall · Lyra | Guidance, map and boss challenges |
| West · Bloomfall | Petal House · Pip | Find two petals and restore the first beacon |
| East · Emberwatch | Brass Foundry · Tock | Two cogs |
| North · The Astrarium | Star Archive · Nyx | Two stars |
| South · Frostveil | Glacier Lodge · Reef | Two shards |

**Adventure and battles.** Six trainer choices and ten selectable Pals. For the reference route pick Maya and Shadow Puff. Talk to Pip, collect both relics and use E at the door. Restored doors return to Sunspire. Use Beacon Hall after two beacons for Moss Warden, then after the Warden and all four for Crown Regent. The holiday ending is a shorter milestone, independent of finishing the whole campaign.

- Arena damage reaching 100 or a ring-out costs a life. Hold guard for up to three seconds. Full recovery from depletion takes five seconds, with refill drops available. The coded Emergency Shield is a separate, once-per-battle passive that can absorb up to 15 damage when projected damage reaches 75.
- `coinBalance()` derives totals from flags. Two relics at 10 each plus a beacon at 100 yield 120 coins. A beacon adds 10 starting charge for relevant encounters, a Sunspire chest adds 5 and a claimed festival adds 10. Do not add a second wallet.
- **Nia, local only.** At the Sunspire pump, E opens the shared conversation with Cog framed beside her. The former static illustration is removed. Regular and reverse solutions are valves 2 and 1. Check retry, the Sunspire Pump and Valve Master badges, and camera restoration on exit. Reduced motion and classic camera retain their shared framing exceptions.
- **Workshop.** Three Steps, Clunk, Too Close and Gate Trial teach commands, prediction and debugging. The separate shield bench tests a rule against 40, 74, 75 and 88 damage. Choose “at least” and 75. Completing all four Vault rooms is not a requirement for the holiday ending.

### Christmas demo acceptance route

1. Restore Bloomfall. Start Pip’s Skykeeper Trial, greet Bone Pup, hold C near Mist Kitty to gain trust and interact, then land K on the dummy. Scout and the pin are recorded on pass. The pin is represented in the journal. A wearable wardrobe is not established.
2. During the existing Dec 1–Jan 6 local date window, solve Noelle’s and Nick’s activities in Sunspire and Holly’s in Frostveil. Check 1/3 through 3/3. Claim once for the badge, 150 coins and 10 charge. With only Bloomfall and no chest expect 270 coins and 20 starting charge.
3. Code the shield and return to Adventure. `demoReady()` requires `scout-pin`, `winter-claimed`, `lit0` and `shield-v1` in any order. Test with shield first and last. The ending previews the current companion, Pip and Reef with duplicate IDs removed. This is a preview, not a full collection system.
4. Keep Exploring should return to Sunspire. Reopen the summary via Q. Play Again uses temporary progress and skips normal save writes. Reload to recover the original adventure. Verify no duplicate payout. Outside the festival window fresh players cannot complete this seasonal route. Decide on an evergreen alternative before using it year-round.

## Next work, in priority order

1. **Gate Trial — confirmed mismatch, unresolved.** The [living notes](DunPals-Living-Notes.md) report a win on tile 5. The current lesson says “brass tile.” The renderer highlights the last of six tiles. In `workshop.js`, `advance()` accepts zero-based position 4 for this room. `production.py` agrees. From tile 1, Step, Bump, Step, Step, Step, Bump clears the targets and ends on tile 5. Bump never advances. Reaching tile 6 also needs another Step. A passing solver test therefore misses the teaching problem. Agree on a single explicit goal, then align content, rendering, prediction, solver, runtime and tests. Check off-by-one failures, wrong guesses, retries, trace and reward persistence. Do not silently change every room.
2. **Reproduce two camera reports.** A tower obscured Moss Warden and scenery obscured Noelle in the loaded-save run. Record camera angle, approach, viewport and motion settings. Test from multiple directions during movement, combat and dialogue. The Day 5 Astronomer pillar fix is a different case. Also inspect crate flicker, tree grounding, lava edges, water and bridge clearances during motion.
3. **Combat readability and onboarding.** Reported awkward range and targeting need a measured near/far, facing, guard and dodge matrix. Compare HP, charge and effect positions. Test one cue at a time. Windups, brief hitstop and a pre-fight card are proposals. Prioritize stable framing and reduced-motion support.
4. **Player research, proposed.** Try a short one-gate mission with a visual finish, one hint and unlimited retries. Consider making prediction and a longer challenge optional. Observe younger and older players separately with appropriate permission. Check unaided start, confusion, enjoyment and what they choose next. No child study or learning outcome is established. Later experiments include optional Pal care, cosmetics and island discoveries. Avoid neglect penalties, mandatory streaks and paid progression. See the living notes for research limits.

## Proposed roadmap for Days 6–14

**Planning status — no day below is signed off.** These are work sessions, not delivery deadlines. Start with Day 6. If time runs short, defer new features before cutting regression tests. The earlier priorities explain *why* each issue matters. This schedule defines what to change and how to check it.

**How to use the references.** The schedule is a synthesis of the project discussion and [living notes](DunPals-Living-Notes.md). The named PDFs are design inputs, not proof of implementation or an approved specification. The full set may be outside the checkout. The review is *DunPals Design Review Full Walkthrough Audit of Volumes 5 to 10*. The battle reference is *dunpals_battle_mode_smash_playthrough_strategy.pdf* (Vol. 11). Consult the original documents before relying on details beyond the recorded excerpts. The acceptance criteria below are proposed for DunPals.

**Daily finish line.** Rebuild after changes, run the targeted checks and play the changed sequence in a browser using a separate test save. Append the build identifier, starting conditions, result, evidence and open questions to the living notes. Mark a day complete only when its checks pass. Document shortcuts such as teleporting or seeding flags. Keep test tools out of the shipped game.

### Day 6 — Make the Gate Trial understandable

- **Build.** Reproduce the tile mismatch before editing. For the smallest repair, keep the six-command solution and highlight tile 5 as the finish. Explain that Bump clears the next tile without moving Cog. If the intended finish is tile 6, first redesign the path or command budget. Avoid changing the other rooms’ win conditions.
- **Files.** `content/vault.json`, `production.py`, `workshop.js`, `workshop.css`, `verify-workshop.cjs`.
- **Guidance.** Pair the review’s onboarding concerns with the living notes’ ages 10–18 entry. Teach one action at a time. Keep the shorter one-gate prototype separate from the correctness fix.
- **Accept and play.** Run the solver and all four rooms. In Gate Trial, trace Step → Bump → Step → Step → Step → Bump. Verify the goal marker, final position, prediction feedback and solver agree. Try a blocked Step, a premature Bump, a wrong prediction and a retry. Confirm one reward and persistence after reload.

### Day 7 — Keep speakers and fights visible

- **Build.** Reproduce the Noelle and Moss Warden obstructions. Record the camera and approach angle. Prefer a narrow visibility or framing fix that preserves collisions. Compare Nia’s local conversation with the shared NPC presentation before merging it.
- **Files.** `game.html`, `residents.js`, `workshop.js`, `interface.css`, `verify-residents.cjs`, `verify-render.cjs`, `qa/views.json`.
- **Guidance.** Use the review for interaction consistency and *dunpals_visual_qa_render_loop_strategy.pdf* for repeatable before-and-after views. The two occlusion reports come from the living notes.
- **Accept and play.** Approach Noelle, Nia and the Astronomer from opposite directions. Check that speakers, Cog and reply buttons remain visible through retry and exit. Orbit during the Warden fight. Confirm the player, boss and attack cues remain readable. Repeat in classic camera and reduced motion.

### Day 8 — Make hits, misses and defense legible

- **Build.** Record actual hit boundaries before adjusting range. Align target direction, effects and damage timing. Prototype one short impact cue and compare it with the current version before considering hitstop.
- **Files.** `game.html`, `specials.js`, `interface.js`, `music/effects.js`, `verify-specials.cjs`, `verify-ko.cjs`, `verify-practice.cjs`.
- **Guidance.** Use Vol. 11 for readable, replayable battles and the hitstop reference in the living notes. Preserve the current control count.
- **Accept and play.** Try J and K just inside and outside range, then against guard and dodge. Check that misses produce no damage. Compare U below and at full charge for all ten selectable Pals. Verify distinct impacts, correct targets, charge consumption, guard depletion, refill drops, ring-outs and retry. Repeat with reduced motion.

### Day 9 — Prototype one optional Pal interaction

- **Build.** Start with Shadow Puff. Offer a short play or greeting action with an immediate reaction and an optional cosmetic choice. Use approved assets or a text-only prototype until Cam reviews new art. Keep the action skippable.
- **Files.** `interface.html`, `interface.css`, `interface.js`, `game.html`, `verify-first-light.cjs`. Add a focused persistence test if introducing a new flag.
- **Guidance.** Read *dunpals_cozy_collection_acnh_playthrough_strategy.pdf* alongside the Neopets entries. A positive player response is a hypothesis. Avoid neglect penalties, streaks and combat bonuses.
- **Accept and play.** Try the action, cancel, repeat, change partners and reload. The choice should follow the correct Pal. Skipping it must leave the campaign, coins and battle stats unchanged. Confirm the feedback remains understandable without sound.

### Day 10 — Expand the Pal Book beyond the ending preview

- **Build.** Add a journal entry point. Define what counts as seen or logged before storing data. Use stable Pal IDs, show a meaningful empty state and make repeat encounters say “Already logged.” Keep one record per species and distinguish named keepers from species.
- **Files.** `game.html` (journal and save flags), `interface.js` (portrait and summary logic), `interface.html`, `interface.css`, `verify-tracking.cjs`, `verify-practice.cjs`.
- **Guidance.** Use the review and *dunpals_survey_crafting_arceus_playthrough_strategy.pdf* for collection and observation. Reuse the current Scout progression rather than introducing a competing rank.
- **Accept and play.** Open Q on fresh and older saves, meet Pip twice, meet Reef, change companions and reload. Verify counts, duplicate handling and portraits. Check the ending with a partner that shares a keeper’s species. Confirm temporary replay cannot overwrite the original book.

### Day 11 — Give each island a reason to revisit

- **Build.** Pilot one optional discovery near Petal House with a landmark clue, resident response and short lore reward. Once the pilot works, adapt it to Beacon Hall, Brass Foundry, Star Archive and Glacier Lodge. Keep discoveries independent of beacon requirements.
- **Files.** `content/islands.json`, `production.py`, `residents.js`, `interface.js`, `game.html`, `verify-adventure.cjs`, `verify-tracking.cjs`. Preserve existing island order and schema compatibility.
- **Guidance.** Use *dunpals_gameplay_loops_za_playthrough_strategy.pdf* and the living notes’ place-identity research to connect each clue to its region.
- **Accept and play.** Walk the bridges without teleporting. Track and untrack each discovery, approach from two sides, complete it, revisit and reload. No repeated payout or blocked door. Run the route with discoveries skipped and confirm both bosses remain reachable.

### Day 12 — Separate the first coding win from the advanced challenge

- **Build.** Build on Day 6’s agreed finish rule. Prototype a three- or four-command visual mission with one gate, a hint, undo and unlimited retries. Try the longer two-dummy sequence and prediction as an optional challenge. Preserve existing clears and shield access.
- **Files.** `content/vault.json`, `production.py`, `workshop.js`, `workshop.css`, `verify-workshop.cjs`. Check room-index assumptions before adding or reordering content.
- **Guidance.** Use the review and the living notes’ Gate Trial proposal. Observe whether players can explain Step and Bump after playing. Solving the puzzle alone does not establish learning.
- **Accept and play.** Test a novice path without a required number prediction, the optional advanced path, hint, undo, failure, trace and replay. Reopen an existing 4/4 save. Test shield samples 40, 74, 75 and 88 and trigger the shield in battle. Record child playtesting as pending until it actually occurs.

### Day 13 — Polish environments and animations

- **Build.** Capture exact problem angles first. Check Bloomfall tree bases, Sunspire fountain and workshop, Emberwatch lava banks and crates, Astrarium bridge and pillars, and Frostveil pier, ice and ground. Fix placement, material or depth issues before commissioning meshes.
- **Files.** `game.html`, `art/`, `build.py`, `asset_qa.py`, `qa/views.json`, `qa/validate_glbs.py`, `verify-collision.cjs`, `verify-sprint.cjs`.
- **Guidance.** Use *dunpals_glb_validation_prop_qa_strategy.pdf* and *dunpals_animation_qa_factcheck_strategy.pdf*. Follow AGENTS.md. Show reference options and obtain Cam’s choice before modeling or replacing visible assets. Use Blender or custom meshes for approved replacements.
- **Accept and play.** Compare matching views before and after, then move the camera to reveal flicker. Cross bridges both ways, approach NPCs, sprint, turn, jump and land with all six trainers. Check hands, feet, silhouettes and collisions. Validate model hashes and record any angles still awaiting human review.

### Day 14 — Decide whether the build is ready to release

- **Build.** Freeze feature work. Reconcile Git history and verify which local changes, including Nia, belong in the candidate. Run the full checklist below from a clean development checkout. Prepare release notes, known limitations and a rollback target.
- **Files.** `README.md`, `PLAY.txt`, `qa/check.sh`, `qa/web.cjs`, `web_build.py`, `.github/workflows/pages.yml`, `DunPals-Living-Notes.md`.
- **Guidance.** Reconcile the review and Vol. 11 recommendations with observed results. Use the project’s QA guide and measured loading behavior for release decisions. Treat low-memory hardware as a measurement task unless the team agrees on a release requirement.
- **Accept and play.** Complete a continuous fresh-save route without seeded flags, checkpoint jumps or accelerated clocks. Check holiday and off-season behavior separately, both bosses, rewards, an older save, replay, reload, audio and keyboard navigation. Check desktop, phone portrait and short landscape layouts. Record any untested device or player group.
- **Decision.** Hold for save loss, blocked progression, unreadable essential controls, failed asset loads or unresolved release-critical regressions. Record remaining risks and obtain release approval separately. This roadmap does not authorize a push or deployment.

## Testing and release checklist

Run from the root after rebuilding. Install the locked QA dependency once on a fresh checkout.

```sh
npm ci --prefix qa
sh qa/check.sh
node check-wing-fit.cjs
```

The suite runs production checks, GLB validation, stride checks, smoke and verification scripts, then the web loader test. For targeted checks use `node verify-residents.cjs`, `node verify-workshop.cjs`, `node verify-practice.cjs` and `node verify-specials.cjs`. Loader tests use a stub GPU. Follow [the visual QA instructions](qa/README.md) for repeatable browser evidence. Use a unique label and keep proof output out of the student build.

**Prior evidence, not fresh certification**

- Day 5 passed the automated suite. An isolated browser save ran through the holiday ending with checkpoint jumps and accelerated steps. Ten ultimates were compared at sampled frames, five regions at four angles each, and eight resident greetings in sampled poses. Mobile menu and replay overlap fixes were visually rechecked. This was not continuous coverage of every animation or path.
- The separate living-notes session used Hana and Shadow Puff on an existing save, completing four beacons, Crown Regent, Workshop 4/4 and festival 3/3. Optional content remains. Neither session proves a fresh, uninterrupted 100% run.
- After Nia’s update the local build and resident tests passed, including 810 pose samples. An isolated browser check exercised greeting, wrong answer, retry, both badges and exit. The entire suite was not reconfirmed on this exact revision.
- The latest local build log estimated 16,511,411 bytes for the opening route with 57 packs available. The 20 MB target covers the opening, not the complete game. Actual low-memory device performance remains unverified.

**Before release** run a fresh continuous keyboard playthrough, an existing-save migration check and a replay/reload test. Review desktop and narrow screens, music on/off, slow or failed pack loads, trainer hands while turning and landing, NPC occlusion, combat and off-season behavior. Obtain human review before approving visuals. Use original art, preserve locked Pal designs, and show reference options to Cam before replacing meshes. Never refresh hashes to suppress failures. Keep student play free of live AI calls, credentials, telemetry and recording.

**Deployment mechanics.** [Pages workflow](.github/workflows/pages.yml) runs on pushes to main or integration/first-light and supports manual dispatch. It repackages the committed standalone HTML with web_build.py, stages the redirect, MP3s and catalog, then deploys the runtime directory. It does not rebuild game.html from source. Review source and regenerated HTML together. Audit staged files for secrets, oversized files and unrelated art. Do not include private notes, proof output or generated research by default. The prior release produced a large-file warning for the standalone HTML and a Node action deprecation warning. Review those before the next authorized release.

After an authorized deployment, confirm the workflow SHA, then check [the public game](https://cpscott1.github.io/DunPals/) in a fresh profile. Verify actual model and audio requests, a changed interaction and preserved saves. Record what passed, what failed and what remains untested in the living notes.
