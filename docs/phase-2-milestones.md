# DunPals · The First Light
## Phase 2 integration checklist

**Player goal** — In 5–8 minutes, choose a companion, guide lost Pals home and see how the restored beacon helps in battle.

**Local integration through M6.** Complete milestones in order. Each final checkbox is the acceptance test. Attach the tested commit and evidence to the pull request. Boxes track integration into the release build, so preview features still need verification.

[Implementation plan](phase-2-integration.md) · [Story and gameplay design](first-adventure.md)

Local evidence — integration/first-light fast-forwarded from 6abcac7 to fe9ae67. The previous standalone build is preserved in backup/pre-first-light-6abcac7. GitHub fetch still needs authentication. The local tracking ref for the UI branch was 6abcac7. Confirm the live remote before release.

The nine baseline scripts passed. The additional verify-first-light.cjs exercises all 11 partners, cancellation, reload, legacy saves, missing storage and combat isolation with stub graphics. Browser inspection on port 8765 covered the opening, Lyra dialogue, selection and Shadow Puff preview. Device coverage and player trials remain in M7.

### M1 · Reproduce the preview safely

- [ ] Fetch GitHub refs. Compare main, feature/ui-redesign and preview/first-light with the plan. Record the release SHA and archive its standalone build.
- [x] Create integration/first-light from the reviewed UI branch. Bring in fe9ae67 once, fast-forwarding if possible. Resolve any divergence before proceeding.
- [x] Build with python3 build.py from a clean checkout. Resolve conflicts in source and regenerate DunPals.html. Keep port 8766 available for comparison.
- [x] Run smoke.cjs, all seven verify-*.cjs scripts and check-wing-fit.cjs with Node. Save the baseline results.
- [x] **Accept when** the checkout runs without temporary preview files, all nine checks pass and Workshop and Arena both launch directly.

### M2 · Protect existing progress

- [x] In interface.js define home, warning, request, selection and exploration states. Keep temporary picks, the Adventure partner and Arena fighter independent.
- [x] In game.html retain dunpals.beacons.v3. Write one validated partner flag and the Lyra milestone together on confirmation only. Preserve unrelated flags.
- [x] Align hasJourney() and routeGoal() for older saves with a keeper, petal or lit beacon but no talk1. Handle unknown partners through reselection and unavailable storage with a session-only warning.
- [x] Add verify-first-light.cjs fixtures for fresh, partial, completed and invalid-partner saves. Use copies or disposable profiles on port 8765 because port 8766 has separate storage.
- [x] **Accept when** Back, Escape and closing before confirmation leave progress unchanged, and returning players resume the correct objective without repeating Lyra.

### M3 · Stage Lyra’s opening

- [x] Reuse the two preview dialogue beats. Frame the west bridge, dim Bloomfall’s beacon and caption the chimes. Give reduced-motion players a still view.
- [x] Wire Continue, Skip story and Back to menu. Skip goes directly to selection. Restore focus, camera and input on every exit.
- [x] Extend smoke.cjs to cover both dialogue steps, skipping, cancellation and repeated entry.
- [x] **Accept when** keyboard and pointer users reach selection by either route without duplicate models, stuck controls or a second Lyra conversation.

### M4 · Make all 11 companions playable

- [x] Keep the live roster, Dodge, Defend and Gadgets shortcuts. Make all 11 choices visible through the picker. Add an explicit Change companion action for returning players.
- [x] Pair each ability description with a replayable demonstration using playSpecial() and temporary fighters. Provide a hit to dodge, incoming force to resist or damage to heal as appropriate.
- [x] Confirm the selected Pal, enter Sunspire and point toward the west bridge. Keep preview damage, charge, cooldowns and shield use out of the live game.
- [x] **Accept when** each of the 11 choices survives reload and an Arena match with a different fighter. Switching companions must keep quest progress.

### M5 · Guide the player to Pip and both petals

- [x] Share one objective resolver between the HUD and journal. Respect manual pins and resume the next unfinished objective when cleared.
- [x] Lead to the west bridge entrance, then Pip. Show the interaction prompt only within reach. Give Pip a choice of west grove or southeast meadow.
- [x] Use talk0, find00 and find01 to handle either collection order and early pickups. Point to the remaining landmark, then Petal House. Retain existing collision and pickup distances.
- [x] Add petal trails, a companion reaction and two progress sockets. Offer Show me immediately and highlight it after 20 seconds without progress. Pause the timer during dialogue and menus.
- [x] **Accept when** both routes work, the bridge is passable both ways, and reloading, changing pins or visiting the Workshop never loses the next objective. Cover these paths in verify-bloomfall.cjs, verify-tracking.cjs and verify-collision.cjs.

### M6 · Restore Bloomfall and demonstrate the reward

- [x] Require both petals and one interaction at Petal House. Save lit0 before celebrating. Animate the sockets, flowers, beacon and two returning Pals. Reconstruct the restored scenery on reload.
- [x] Share the boss starting-charge calculation between practice and beginBoss(). Show 10 points per beacon consistently in the HUD, dialogue and results.
- [x] Offer Try my charge or Keep exploring. Build a 20-second harmless practice with immediate exit, a real special and separate feedback for starting versus earned charge.
- [x] Restore the player beside Pip with their partner, camera and journal pin intact. Preserve lives, shield and boss flags. Make the lit doorway return to Sunspire.
- [x] Suggest Tock if appropriate, prioritize an unlocked Moss Warden and offer Mr. Cam’s shield lesson only when relevant.
- [x] **Accept when** first practice starts at 10, a two-beacon Warden fight starts at 20 and ordinary Arena gets no beacon bonus. Test timeout, early exit, replay and repeated doorway use without duplicate rewards.

Practice verification — verify-practice.cjs covers all 11 companions, exit, timeout, retries, charge and save isolation. Browser checks used an isolated Petal House save.

### M7 · Validate the whole adventure

[First performance pass and test results](m7-performance.md)

- [ ] Rebuild, rerun the original nine checks plus verify-first-light.cjs and attach results. Walk the entire route in a browser using fresh and migrated saves.
- [ ] Test desktop, narrow portrait and short landscape layouts. Check keyboard focus, text readability, captions, reduced motion and audio controls. Compare frame pacing on the same Chromebook against M1.
- [ ] Observe five new players without coaching. Record time to Pip, time to first light, backtracking and requests for help. Ask what changed, how it helps in battle and where they would go next.
- [ ] Reuse existing assets. Consider a Meshy two-socket relief only if players cannot identify Petal House. Retest any changed cues.
- [ ] **Accept when** at least four of five players reach Pip within two minutes and light the beacon within eight, with no unresolved save, collision or battle-state regressions.

### M8 · Release and verify the main build

- [ ] Test the previous release against a copy of a Phase 2 save. Document the rollback SHA, archived build and recovery steps.
- [ ] Review the full diff against main, including inherited UI changes. Commit matching source, tests and generated game. Open a pull request with screenshots, test results, playtest notes and remaining issues.
- [ ] After approval, merge and verify the file served on port 8765 matches the release artifact. Repeat fresh-player and returning-player checks on that origin.
- [ ] **Accept when** the released build passes both checks. If progress regresses, the bridge blocks travel or practice changes real battles, restore the archived build and revert the integration without clearing player storage.
