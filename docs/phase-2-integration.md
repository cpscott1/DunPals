# Phase 2 integration · The First Light

**Release goal** — A new player can choose a DunPal, help Pip restore Bloomfall and try the earned boss charge in 5–8 minutes. Returning players keep their progress and can go straight to their next goal.

**Scope** — Integrate into the standalone browser game served at port 8765. Keep port 8766 as a comparison preview. Release to Git main only after review. The [first adventure design](first-adventure.md) describes the intended player experience.

## Starting point

| Local revision at planning time | What it contains |
| --- | --- |
| main · 969e218 | Pre-redesign game, Workshop and Emergency Shield |
| feature/ui-redesign · 6abcac7 | Launch menu, supplied logo, HUD, objective routing and design draft |
| preview/first-light · fe9ae67 | One commit on top of the redesign. Two Lyra dialogue beats, skip/back, live roster, three shortcuts, ability text, a saved partner flag and updated tests |

The preview uses Lantern Wisp for Lyra and hands off to the existing westbound objective. It does not yet stage the beacon outage, demonstrate specials, let Pip offer a route choice or provide reward practice. The two local servers have separate browser saves. Test migration on the normal origin with a disposable profile.

## Delivery sequence

### 1. Establish a reproducible baseline

- Fetch GitHub refs and compare them with the local revisions above. Resolve any divergence before integrating. Record the current release SHA and keep a copy of its standalone build.
- Create integration/first-light from the reviewed UI branch. Bring in fe9ae67 once. Fast-forward if the UI tip is still its parent, otherwise cherry-pick the preview commit onto the updated base.
- Treat game.html and interface.html, interface.css and interface.js as source. Run python3 build.py after source changes. Regenerate DunPals.html from resolved sources whenever generated output conflicts.
- Run the existing nine checks before new work. Confirm the existing Workshop and Battle Arena can launch independently.

**Gate** — Reproduce the preview from the checkout without depending on temporary folders or preview-server assets.

### 2. Make the story and selection safe to resume

- In interface.js replace numeric opening steps with named states for home, Lyra’s warning, Pip’s request, selection and exploration. Keep temporary model selection separate from the saved Adventure partner and Arena fighter. Give returning players a deliberate Change companion action.
- In game.html keep the dunpals.beacons.v3 save format. On confirmation write one valid partner flag and the Lyra milestone together. Skip leads to selection. Back, Escape, previewing and closing before confirmation leave the save untouched.
- Reconcile hasJourney() and routeGoal(). A legacy save with an outer keeper or petal but no talk1 must resume its next unfinished task, never loop back to Lyra. Ignore an unknown partner ID and allow reselection without losing quest flags. Keep the session-only warning if storage fails.
- Stage a short westward camera cue, fading beacon and captioned chimes using existing scenery. Provide a reduced-motion still and keyboard-accessible skip. Restore the normal camera, controls and focus on every exit.
- Reuse the existing abilities table and playSpecial() with temporary fighters for replayable demonstrations. Seed appropriate conditions for healing, defense and counter abilities. No real damage, cooldowns, shield consumption or progression may escape the preview.

**Gate** — Confirm each of the 11 partners, reload, play Arena with another fighter and resume with the saved partner. Opening the menu repeatedly must never duplicate Lyra or leave inputs locked.

### 3. Turn Bloomfall into a guided first quest

Use one objective resolver for the HUD and journal. Explicit pins win. Clearing a pin resumes guidance from collected items and beacon flags. Keep all four regions open.

| State | Next action | Completion signal |
| --- | --- | --- |
| Partner confirmed | Guide to the west bridge entrance, then Pip | Interaction prompt appears within reach |
| Pip met, no petals | Offer west grove or southeast meadow | Pip points and the marker moves to the chosen area |
| One petal | Guide to the remaining landmark regardless of chosen order | One socket filled, companion reacts near the second petal |
| Two petals, including early pickups | Approach Petal House and press E | Save lit0 before the celebration |
| Beacon lit | Offer practice or continued exploration | A lit doorway returns the player to Sunspire |

- Reuse talk0, find00, find01 and lit0. Store only the optional route preference if needed. Derive progress from actual flags rather than another quest counter.
- Keep the existing pickup radius and collision rules. Use petal trails and landmark cues. Offer Show me immediately and highlight it after 20 seconds without progress, excluding pause and dialogue.
- Restore flowers and beacon lighting from lit0 on every load. Play the returning Pals and celebration once. Repeated interaction must never award a second beacon.

**Gate** — Walk the west bridge both ways with collision enabled. Finish both routes, collect petals before speaking to Pip, leave midway, reload and take a Workshop detour without losing the next objective.

### 4. Let players try the reward

- Extract the existing countLit() × 10 calculation from beginBoss() into a shared starting-charge function. Use points everywhere. One beacon gives 10, two give 20. Ordinary Arena rules stay unchanged.
- Offer an optional 20-second practice with a harmless target, the real charge meter and one special. Show the earned starting amount separately from charge gained on hit. Keep an immediate exit available.
- Preserve the exploration position, camera, journal pin and partner. Return safely beside Pip on exit or timeout. Practice must never advance bosses, spend the Emergency Shield or write battle results.
- Back in Sunspire, suggest Tock at Brass Foundry if it is unfinished. Otherwise respect current progress, including the Moss Warden after two beacons. Offer Mr. Cam’s shield lesson only when relevant.

**Gate** — Verify 10 starting points in first practice, 20 at the two-beacon Warden fight, zero beacon bonus in ordinary Arena and unchanged progress after repeat practice.

## Verification and release

1. Extend smoke.cjs and verify-tracking.cjs. Add verify-first-light.cjs for save migration, both routes, skip/back, practice isolation and duplicate rewards. Keep the existing collision, combat, motion, residents, workshop and wing checks passing.
2. Browser-test a fresh profile and a pre-update save at desktop, narrow portrait and short landscape sizes. Check keyboard focus, reduced motion, legibility, audio controls and actual movement. Compare frame pacing on the same Chromebook before and after the changes.
3. Watch five first-time players without coaching. Target four reaching Pip within two minutes and lighting the beacon within eight. Ask what changed, how it helps in battle and where they would go next. Record results before expanding to another island.
4. Review the integration diff against main, including inherited UI changes. Commit source, tests and matching generated build. Open a pull request to main with screenshots, test results and known gaps. After approval, verify the served file matches the release build and repeat a fresh and returning-player smoke test.

**Rollback** — Restore the recorded release build and revert the integration merge if saves regress, the west crossing blocks progress or practice corrupts battles. Preserve player storage. Test the previous build against a copy of a Phase 2 save before release.

**Asset decision** — Reuse current models and effects first. Consider a Meshy two-socket relief only if playtesting shows players cannot recognize Petal House. No new generation is required for the first integration pass.
