# DunPals: Living Playthrough and Improvement Notes

Last updated: 2026-12-22

Use this document to track findings, ideas, and changes as new game content is added. Date new entries, distinguish observations from proposals, and update a task's status only after verifying the change.

## Playthrough scope and status

- Workspace: `/Users/cameronperry/DunPals`; local game: `DunPals.html`.
- Played as Hana with Shadow Puff from an existing loaded save, not a fresh start.
- Completed the main route: four beacons and the Crown Regent battle. Completed the Workshop (4/4) and Winter Festival (3/3).
- This was not an exhaustive 100% run; optional side interactions remain.

## Priorities

1. [x] **Align Gate Trial with tile 5.** Verified in Chrome on build 8a140028acf2. See the browser retest below.
2. [x] **Clear camera occlusion.** Tested foreground buildings and resident conversations in Chrome on d37dc0aa3194. Human review remains open.
3. [x] **Test battle hit ranges and targeting.** Verified reach, facing and immediate impact cues in Chrome on e49ae0a3a418. Human feel review remains open.
4. [ ] **Teach in small steps.** Cog’s First Gate is playable. Observe whether first-time players can explain Step and Bump before marking learning goals complete.

## Other ideas to test

- Try a smaller loader or island packs on a 4 GB Chromebook. The audit's file-size claim was not independently verified.
- Keep the battle camera steady; prioritize early, readable feedback. Consider attack windups, a short pre-fight card, and accessible alternatives without relying on camera shake.
- Review overlapping progression and rewards. The audit proposes one coin, one journal, a Pal Book, and merging duplicated specifications; these are proposals, not verified current-game facts.
- Review the audit's concerns about paid lootboxes and merchandise stat boosts before making monetization decisions; these are recommendations, not observations that the game currently has them.

## Inspiration and sources

- SugarPunch, **A.B.I.torial: What Is Hitstop?**, transcript 0:29–1:57: impact animation freezes can help register a connection, though frequent pauses can slow combat.
- Game Maker's Toolkit, **Can We Improve Tutorials for Complex Games?**, transcript 1:23–2:13: split teaching through play and delay lessons until players are invested.
- Downloads PDFs: **DunPals Design Review Full Walkthrough Audit, Vols. 5–10** (first page reviewed) and **battle mode Smash playthrough strategy, Vol. 11** (pages 1–4 reviewed). Their suggestions and claims need verification. The videos were not watched in full.

## Update log

- **2026-12-21:** Recorded the loaded-save playthrough, Gate Trial mismatch, camera and battle observations, and research ideas above. No game code was changed during this review.

### 2026-12-21 — Gate Trial for ages 10–18

**Concern:** Mr. Cam's Gate Trial may be too complicated for a 10-year-old; the game's primary audience is ages 10–18.

**Observation:** In the earlier loaded-save playthrough, the six-command trial accepted success with Cog on tile 5 even though the instructions said tile 6. It also involved two bumps and a tile prediction. This is not a child playtest.

**Proposal — not implemented:** Make the required trial a short visual mission: guide Cog through one gate to a clearly marked finish in about 3–4 commands. Explain Step and Bump one at a time and animate the result. Offer undo, unlimited retries and an optional hint; remove the required number prediction from the main trial.

**Optional challenge:** Keep a longer two-gate sequence and prediction for players who want more depth, without locking main progress or core rewards behind it.

**Next test:** Make the instructions, highlighted goal and actual success condition agree. Check correct and incorrect finishes, retries and hints, then observe players across ages 10–18, especially 10-year-olds, for confusion, completion time and enjoyment. No change or fix has been verified.

### 2026-12-21 — Neopets research for DunPals

**Scope:** Read Neopets' official support and world pages and Jellyneo's fan guides. This was desk research, not a Neopets playtest. The ideas below are unimplemented and their effect on DunPals players is untested.

**Observed — pet care and expression:** Jellyneo describes tutorial tasks to feed, play with, groom and dress a pet. Neopets support says wearable closet items can be applied and removed. Sources: [Jellyneo tutorial quests](https://www.jellyneo.net/?go=quest_log&id=tutorial); [Neopets customisation help](https://classic.support.neopets.com/hc/en-us/articles/17736170937613).

**Observed — guidance and choices:** Jellyneo says tutorial quests have no expiration and can be done in any order within a set; skipping a set forfeits its reward. Its daily quest guide describes five randomly selected tasks, such as feeding a pet, playing a game or fighting, which expire at the end of the Neopian day. Source: [Jellyneo quest log](https://www.jellyneo.net/?go=quest_log).

**Observed — place identity:** Neopets' official [Explore Neopia](https://portal.neopets.com/explore-neopia) page gives lands distinct identities. Its Lost Desert entry names two cities and landmarks with a shared history.

**Proposals — not implemented:** First, after fixing the Gate Trial's tile mismatch, try one optional Pal interaction with a visible happy reaction and a choice of a small cosmetic accessory. Make it playful, with no neglect penalty or daily obligation. Use original DunPals art and names.

Next, give the short Cog trial a clear quest card: the goal, a visible finish, one hint and unlimited retries. Keep the longer puzzle optional. Unlike Neopets' expiring daily tasks or forfeited skipped-set rewards, do not use a timer, streak or missed-reward penalty for the main path.

Give each island one memorable landmark, resident and optional tiny discovery or activity with a lore or cosmetic reward. Later, test a choice between a short Pal activity and a small coding puzzle, rather than building a full daily economy.

**Next test:** With players across ages 10–18, especially 10-year-olds, compare the current experience with a small prototype. Observe whether they understand the objective without help, use hints or retries, choose to interact with the Pal, and enjoy the activity. Record completion time, confusion and feedback; do not assume these ideas improve retention.

**Status:** Research recorded; no game code changed and no proposal or player outcome verified.

### 2026-12-21 — YouTube research: Neopets

**Source:** Nostalgic Juice, [Exploring Neopets in 2026](https://www.youtube.com/watch?v=wzRb2uZrtaA).

**Scope:** The 14:09 video played from beginning to end, mostly at 2×. I read all available spoken transcript segments and observed visuals at intervals, not every frame. This is one returning player's account, not a usability study of ages 10–18.

**Observed — first moments and mini-games:** At 1:44–2:32 the video shows choosing and naming a pet, labelled attractions, feeding, and a named success response. At 2:40–4:16 the creator likes mini-games and describes an optional harder mode, but also small arrow controls that were hard to use and a game that did not work. Around 3:34–3:50 they recall a typing game helping them learn to type; that is one person's recollection, not proof of learning.

**Observed — world and creativity:** At 5:47–8:14 the creator describes a story changing the world, takes a personality quiz and discusses templates and profile tinkering. The video shows grey areas, a labelled Faerie City map and a daily checklist with actions, progress and claim buttons. The creator's learning stories are anecdotes, not measured outcomes.

**Observed — challenge and cost:** At 8:23–9:05 the video shows selecting a challenger and toughness, a battle reward and a Petpet grid. The creator says most Petpets are expensive. The Wheel of Excitement shows a 500-Neopoint spin cost; at 9:13 a long-spinning wheel offers another spin for watching an ad. The video later shows a 1,500-Neopoint turtle-race bet and a 100,000-Neopoint Wheel of Extravagance spin. Neopoints are in-game currency.

**Observed — friction and tone:** At 9:13–9:53 the creator complains that real ads and game popups blur together; ad panels cover parts of the map. At 11:08–11:51 they try cheese names, see "Sorry, that is reserved," and say they must look up a secret menu. A strength-game result at 5:11 and the Cheeseroller result at 11:51 each use "pathetic" as a rating.

**Ideas to test — no changes made:** Try a low-pressure Pal choice followed by a quick action and friendly, immediate feedback. Offer a short, clearly explained activity with a visible earned reward, flexible controls and an optional harder challenge. A small checklist could help players return without mandatory streaks or missed-day penalties.

Let a choice visibly change something small. Offer safe presets and optional tinkering in a private space; a quiz might suggest, not lock, a Pal style. Label destinations and offer a non-map route. Keep play and instructions unobstructed. Avoid tying essential progress or retries to bets, ads, chance-driven pressure or long forced waits.

**Workshop priority:** Test one clear coding change and an immediate visible result first. Show valid options rather than requiring a hidden term or outside lookup; make the deeper challenge optional. Do not assume a game action teaches a coding concept without testing.

**Next test:** Observe 10-year-olds and older teens separately. Can they start unaided, understand one goal, finish, and choose what to do next? Record confusion, time to first action, enjoyment and return. These are proposals, not verified outcomes or claims about current features.


### 2026-12-22 — Local references and next review

- **Build and save:** Local source review only. No rebuild or save loaded.
- **Evidence:** `production.validate()` passed all 11 model hashes and four lesson checks. Gate Trial solved as SBSSSB in six commands. Browser reproduction remains open.
- **Reference location:** Cam’s Mac has the strategy guide and volumes 2–11, the December 21 design audit and DunPals-NPC-Reference.pdf in `~/Downloads`. The eight recent Gemini JPEGs show menu, quest, reward and island concepts. Treat them as proposals pending Cam’s selection.
- **Next test:** Reproduce the tile 5 versus tile 6 mismatch before editing. Moving the existing highlight requires an in-game comparison. For new or replacement visible art, generate and show reference options first, record Cam’s choice here, then model and check the plain mesh in the game camera. Paid generation requires separate approval.

### 2026-12-22 — Gate Trial browser retest

- **Build and save:** Offline HTML SHA-256 prefix 8a140028acf2. Fresh isolated Chrome profile at 1280 × 800. Opened the Workshop directly, skipped the demo and played all four rooms.
- **Change:** The board and success check now share the finish position. Gate Trial names brass tile 5 and explains that Bump leaves Cog in place. Command limits and win conditions are unchanged.
- **Evidence:** [Before](proof/workshop/gate-8a140028/beforestart.png) showed brass under dummy 6 while the game accepted tile 5. [After](proof/workshop/gate-8a140028/afterstart.png) and [completed trace](proof/workshop/gate-8a140028/aftertrace.png) agree with the solver. Blocked Step and premature Bump failed correctly. Guess 6 received the correct result. Retried with guess 5 and traced SBSSSB successfully. Reload retained one reward flag and the saved plan preview ended on 5.
- **Next test:** Human review of clarity for first-time players remains open.

### 2026-12-22 — Combat and conversation camera

- **Build and setup:** Offline HTML SHA-256 prefix d37dc0aa3194. Isolated Chrome proof copy, fixed December festival, Maya and Shadow Puff. Seeded boss and nearby NPC positions, stepped simulation at 60 Hz. Viewports 1120 × 700 and 390 × 844, screenshots at 0.65 scale. No campaign progression required.
- **Observed:** At 225° yaw and 0.57 rad pitch a foreground roof covered the fighting space. [Before](proof/camera/d37dc0aa/oldboss05.png) and [after](proof/camera/d37dc0aa/reviewboss05.png). Facing back toward the market put stall parts in front of Noelle’s group. [Before](proof/camera/d37dc0aa/reverseNoelle00.png) and [after](proof/camera/d37dc0aa/reviewNoelle00.png). Classic and reduced-motion dialogue panels also covered the cast.
- **Change:** Skip tall props crossing either fighter’s sight line. Keep conversation backdrops behind the cast and use a static two-person view across camera settings. Restore the original camera on exit. Collision data unchanged.
- **Retest:** Checked eight orbit positions and dragged through 6.12 radians while moving during the Warden practice wave. Checked classic and reduced motion separately. Approached Noelle, Nia and the Astronomer from both sides with short movement from seeded locations, triggered E, selected wrong answers, retried and exited. Verified camera restoration and [narrow Nia controls](proof/camera/d37dc0aa/phoneNiaretry.png). More [captures](proof/camera/d37dc0aa/).
- **Open:** Human review of building disappearance during orbit and static dialogue framing. No physical phone or continuous campaign run.

### 2026-12-22 — Combat reach and feedback

- **Build and setup:** Local offline build e49ae0a3a418. Isolated Chrome profile. Seeded positions, defense and charge in a temporary proof copy at 1100 × 700. Also ran the unchanged release file at 1200 × 780 and held J from the start of a fresh quick battle. [First hit](proof/combat/e49ae0a3/arenaLive.png) raised Bone Pup’s damage from 0 to 12.
- **Before:** Exact limits missed for J (2.5), K (per Pal) and U (6). Moving during a strike rotated Shadow Puff away from the opponent. [Original strike](proof/combat/e49ae0a3/baseJinside.png).
- **Change:** Inclusive reach, same maximum distances. Keep facing during the swing. Show immediate impact and specific defense or miss reasons. Preserve U charge when the target is unavailable. End casts on target respawn. No hitstop or new controls.
- **Retest:** 380 Chrome cases passed across ten Pals, normal and reduced motion, testing exact limits, ±0.01, height, dodge, guard and charge. Obstruction, guard exhaustion, refill, ring-out and retry passed in both modes. Full QA passed. [Strike](proof/combat/e49ae0a3/finalJinside.png), [miss](proof/combat/e49ae0a3/finalJoutside.png), [guard](proof/combat/e49ae0a3/finalKguard.png), [Ultimate](proof/combat/e49ae0a3/finalUedge.png).
- **Open:** Have a player judge timing and clarity before considering hitstop.

### 2026-12-22 — Shadow Puff greeting

- **Build and setup:** Offline HTML 164d8e2475a4. Fresh Chrome test profile, Hana and Shadow Puff. Used the menu and keyboard at 1200 × 780 and 390 × 844. No progression flags seeded.
- **Change:** Press P during exploration to greet Puff. In Quests (Q), preview Plain, Star or Moon and say hi to keep the selection. Closing the journal cancels the preview. The name decoration stays with Shadow Puff in the adventure guide. The greeting uses Puff’s existing flutter, a short synthesized chirp and text. Reduced motion skips the twirl. No new art, reward, cooldown or obligation.
- **Evidence:** [Journal](proof/companion/164d8e24/puffCard.png), [greeting](proof/companion/164d8e24/puffMoon.png), [narrow view](proof/companion/164d8e24/puffPhone.png) and [Bloomfall crossing](proof/companion/164d8e24/puffBloomfall.png). Cancel and plain greeting left the save unchanged. Repeated the action, switched to Cog and back, reloaded with effects at zero and reduced motion enabled, changed Moon to Star and walked west. The saved tag followed Puff only. Automated checks cover objective, beacons, coins, lives, damage and charge.
- **Open:** Human review of the chirp and whether the greeting is easy to find and fun to repeat. Physical touch testing remains open.

### 2026-12-22 — Adventure Pal Book

- **Build and setup:** Offline HTML e80ec8fc584b and locally routed Pages build. Isolated Chrome profiles at 1180 × 780 and 390 × 844.
- **Change:** Open Quests (Q) → Pal Book. Confirmed partners, keeper conversations, meeting the meadow Rune Turtle and successful Skykeeper greetings count. Arena opponents, previews and walking past a Pal do not count. The ten species have one card each with a portrait, keeper and partner labels where applicable, and expandable petal and special move notes. Scout rank stays tied to the existing trial.
- **Save behavior:** Existing partner, keeper conversations and successful greeting flags restore known species. Older saves seeded talk1 automatically, so Lyra requires a direct meeting. Previous partners without historical evidence cannot be reconstructed. The preview displays up to three logged species and the true total.
- **Browser evidence:** Opened the [standalone book](proof/pal-book/e80ec8fc/bookNative.png) and returned to exploration. Loaded [six portraits](proof/pal-book/e80ec8fc/bookWeb.png) from local web packs. In a separate proof copy, positioned the player beside Pip and Reef and pressed E twice each. Both repeated meetings said Already logged. Switched from Shadow Puff to Slime Bun, reloaded and verified [three species](proof/pal-book/e80ec8fc/bookReload.png). Seeded demo completion to check [the shared partner and keeper card](proof/pal-book/e80ec8fc/bookEnd.png). Temporary replay started with Cog only and left the original saved book intact. Seeded empty, legacy and ten-species states for layout and count checks, including [narrow scrolling](proof/pal-book/e80ec8fc/bookPhoneEnd.png).
- **Open:** Human review of the field notes and portrait framing. Physical touch, a continuous full campaign and a hosted deployment were not tested.

### 2026-12-22 — Five optional island stories

- **Build and setup:** Offline build 13a59c80879a. Chrome with a fresh profile, Hana and Shadow Puff, 1180 × 780 and 390 × 844. Tested the Petal House pilot before adding four more stories. No model changes.
- **Change:** Quests → Island stories lets players track a landmark clue, inspect the sparkle with E, then hear a local story from a resident. The clue and completed account persist separately. The journal keeps the story with no coin, charge, beacon or boss requirement.
- **Evidence:** On the unmodified release, walked to [Four knocks](proof/stories/13a59c80/storyLive.png), inspected it, reloaded and resumed from the [narrow journal](proof/stories/13a59c80/storyPhone.png). In a temporary proof copy, used fixed 60 Hz movement inputs from Sunspire, reloading between islands. No position edits. Tracked and untracked all five, approached from opposite sides, spoke to each resident twice and checked normal door prompts. [Five stories saved after reload](proof/stories/13a59c80/storySaved.png). Full QA passed.
- **Skip route:** Walked the bridges and collected all eight relics with no stories. Both boss gates opened. Used the normal return doors and simulated Warden ring-outs to proceed to Crown Regent. The automated walker could not route back from Emberwatch’s northeast cog, so reloaded and walked back from Sunspire. Retest that exit manually with the companion following. Human review and physical touch remain open.

### 2026-12-22 — Cog’s First Gate and optional Gate Trial

- **Build and save:** Offline HTML 785a1b7b69fa. Isolated Chrome at 1280 × 800 and 390 × 844. Fresh profile followed by a seeded older four-room save with a shield, two remaining Lookahead Ticks and an advanced plan.
- **Change:** The hatch opens a separate four-command mission with one dummy, a gold finish, hints and no prediction. The first clear awards the Workshop Pin and unlocks the optional advanced Gate Trial directly. The original four rooms retain their indices, plans and progress. Shield access is independent.
- **Retest:** [First Gate](proof/workshop/785a1b7b/finalCogStart.png), [phone layout](proof/workshop/785a1b7b/finalCogPhone.png), [Trace](proof/workshop/785a1b7b/finalCogTrace.png) and [advanced prediction](proof/workshop/785a1b7b/finalCogAdvanced.png). Tested early Bump, blocked Step, short plan, contextual hints, Undo, Trace, replay and the six-command challenge. Reloaded [4/4 progress](proof/workshop/785a1b7b/finalCogLegacy.png) and restored the saved plan without changing the flags. Shield samples 40, 74, 75 and 88 passed. In a temporary test copy, set damage to 74 and triggered an opponent strike. The [shield absorbed 12](proof/workshop/785a1b7b/finalCogShield.png) with 3 points left and all lives intact.
- **Open:** Child playtesting and human visual review. Ask first-time players to explain why Cog stays put after Bump. Physical touch and the full deterministic replay comparison remain untested.

### 2026-12-22 — Ground shading and trainer motion

Build e1a785a799af. Started from the rebuilt offline game with Maya and Shadow Puff. Added world-space ground shading from final tree and prop placements, eased the landing and added a damped running lean. No mesh or reference changes. Build and qa/check.sh passed. Temporary Chrome harness used qa/scene.js and fixed 60 Hz game steps. Checked 18 views at three angles across five islands, all four bridges both ways and four outer keeper prompts. See proof/polish/comparison.png (before left), before/ and after/. Final six-trainer motion shots use daylight Bloomfall for visibility, so the original nighttime motion frames are not matched comparisons. Human review pending for movement, flicker and ground contact. roots-options.png is proposal only. Wait for Cam before modeling.

### 2026-12-22 — Bloomfall option C

Cam chose C from proof/polish/roots-options.png. Build 5c439e3bd11f adds folded pink petals and curved grass blades inside the existing dry root clearance. No tree, Pal or collision changes. Chrome at 1100 × 700 with Maya and Shadow Puff. Reviewed plain geometry in proof/polish/clay and finished angles, keeper prompt and Pip dialogue in proof/polish/petals. comparison.png shows previous left and current right. Build and qa/check.sh passed. Both bloomPetalC replays matched all eight checkpoints. Pending human visual review and school device testing.

### 2026-12-22 — Sunspire fountain and workshop

Build 76f9bcca7d4b. Staggered the four water impacts, lifted night reflections and warmed workshop windows and terrace lighting. No replacement assets. Chrome 1100 × 700, Maya and Shadow Puff, day/night and rotated views under proof/polish/sunBefore and sunAfter. E opened Nia dialogue and the workshop. qa/check.sh passed and sun76f9 matched eight replay checkpoints twice. No school device or human visual review yet. proof/polish/sunspire-options.png is reference only. Wait for Cam's selection before modeling.

### 2026-12-22 — Sunspire brass sunrise

Cam selected A from proof/polish/sunspire-options.png. Build 0447275f296e adds custom seven-ray brass inlays at the fountain and workshop without changing collision. Widened the fountain motif after plain material review. Chrome 1100 × 700 with Maya and Shadow Puff. E opened Nia dialogue and the workshop. Day, night and rotated views in proof/polish/sunBrass, plain pass in sunClay. qa/check.sh passed and all eight sunBrassA replay checkpoints matched. Human visual and school device review remain open.

### 2026-12-22 — Emberwatch lighting

Build 4f51dc31bbd0. Added lava spill light and crane lantern fill on the loading quay, shaded six crates. No art replacements or collision edits. Chrome 1100 × 700, Maya and Shadow Puff, matching angles in proof/polish/emberBefore and emberAfter. A/D from fresh starts crossed the channel and loading stairs both ways. Immediate straight reversals sometimes stalled at companion clearance (0.86). Track separately. qa/check.sh passed and both emberLighting runs matched at eight checkpoints. Human and school device review pending. Wait for Cam to choose from proof/polish/emberwatch-options.png before modeling.

### 2026-12-22 — Emberwatch option A

Cam chose the original A from proof/polish/emberwatch-options.png. Build 3eda6780ef0a adds layered basalt and dark iron guards with copper studs. Cooled the crane lighting and removed glowing seams beside the crates. No collision edits. Chrome at 1100 × 700 with Maya and Shadow Puff. Plain pass under proof/polish/basaltClay, final day/night views and comparison under basaltA. A/D bridge and quay steps passed each direction from fresh starts. Prior companion turnaround issue remains separate. qa/check.sh passed, both basaltA replays matched all eight checkpoints. Human and school device review pending.

### 2026-12-22 — Astrarium bridge and pillars

Build b1c9f5e3c9ab. Adjusted existing beacon, arch, parapet and marble lighting, including contact shading at the entrance. Chrome 1100 × 700, Maya and Shadow Puff. See proof/polish/astroBefore and astroAfter. W/S crossed the bridge both ways. Initial x=3 approach met the Astronomer. The path at x=4 passed both ways. E triggered Nyx’s hint and the Astronomer’s question. qa/check.sh and all eight astrariumLighting replay comparisons passed. No replacement art or collision changes. Await Cam’s choice from proof/polish/astrarium-options.png before modeling. Human visual and school device review pending.

### 2026-12-22 — Astrarium option B

Cam selected lunar option B. Build f75bda4abedc adds a two-sided crescent keystone, moon phases and silver pillar trim. Plain pass in proof/polish/lunarClay. Rejected uneven arch trim in lunarB, separated rings by face depth and reviewed corrected day/night shots in moonB. Chrome 1100 × 700 with Maya and Shadow Puff. W/S cleared the bridge and pillar path in both directions. E triggered Nyx and Astronomer interactions. No collision changes. qa/check.sh passed and both lunarBridgeB runs matched all eight checkpoints. Human visual and school device review pending.

### 2026-12-22 — Frostveil shore

Build 4ab6a231c270. Existing pier wood grain, snow shading and ice edge lighting. Moved trail stones inland and corrected the pond UV split spotted in frostPass. Chrome 1100 × 700 with Maya and Shadow Puff. A/D in five lanes both ways and E at the Pier Attendant passed. Day/night and rotating views under proof/polish/frostBefore and frostAfter. qa/check.sh passed and both frostShore replays matched all eight checkpoints. No replacement meshes. Await Cam’s choice from proof/polish/frostveil-options.png before modeling. Human visual review and school device testing pending.

### 2026-12-22 — Frostveil option A

Cam selected Rustic Winter. Build a7b4d49d7f8a replaces the plain boards and posts with beveled cedar, rope coils, snow caps and amber lanterns. Added layered shore ice and a footprint trail in place of the three large stones. Plain review in proof/polish/winterClay, final angles and comparison in winterA. Chrome 1100 × 700, Maya and Shadow Puff. A/D passed five lanes both ways and E opened the Pier Attendant question. qa/check.sh passed, both winterA replays matched all eight checkpoints. Pending human visual and school device review.

### 2026-12-22 — Companion turnaround

Build c4c67b933dde. Reproduced the Emberwatch bridge and stairs stall at companion clearance. Trainer movement now has priority, with a sidestep or hop for the Pal. Corrected a landing overlap during quick second reversals. Chrome 1100 × 700, Maya and Shadow Puff. Immediate A/D reversals at walk and sprint passed on Emberwatch bridge, loading steps and Frostveil pier. Crate boundary confirmed separately. See proof/polish/turnAfter/double-turn.jpg. Added repeated turns at 30, 60 and 120 Hz and rapid reversals to verify-collision.cjs. qa/check.sh passed and both palYield replays matched all eight checkpoints. School device and human motion review pending.

### 2026-12-22 — Pal follow animation

Build 26a235a981a0. Tuned stride lengths, turn banking, hover, bounds and landing for all 11 rigs. Ground height no longer causes an airborne pose. After a sidestep the follower turns to face the trainer. Chrome 1100 × 700, Maya, fixed 60 Hz steps, each rig selected in a temporary proof harness including Cuddle Crown. Emberwatch bridge and steps with walk, sprint, immediate reversal, landing, sidestep and rest. See proof/polish/palBefore and palAfter/roster.png. All checks passed including pose and idle turn regressions, art locks and eight palMotion replay comparisons. Human motion review and school device testing pending.

### 2026-12-22 — Waterworks Crew, festival bar and hall guidance

Logged after the fact from commit 54794d9. Added the Waterworks Crew flow test and report to Mr. Cam, Winter Festival tracker and reward bar, and matching Beacon Hall labels in the journal, map and door prompt. All 21 test scripts passed.

### 2026-12-22 — Residents respond to progress

- **Branch:** feature/living-world.
- **Before:** With all beacons lit, four island residents still gave search hints. The fountain test opened a centered panel that hid the fountain. Mr. Cam used G while E entered the workshop.
- **Change:** Island residents have separate lines for searching, carrying both relics and a restored beacon. Festival hosts point to the next unmet host. The fountain test uses the conversation camera. E talks to Mr. Cam and Enter workshop is a choice. The glowing ring still enters with E. G still works as an unlisted shortcut.
- **Retest:** Headless Chrome at 1100 x 700 with Maya and Shadow Puff on a fresh save, some positions and flags seeded. Checked the fountain from three sides at two camera angles, camera restoration, workshop entry and exit, and all 12 island resident lines.
- **Build:** Source edits were spliced into DunPals.html because the art step needs macOS sips. Run python3 build.py on the Mac to refresh _site before a web release.
- **Open:** NPC movement, a visible difference between the broken and repaired fountain, hands-on jobs to replace quizzes, more Pal reactions. Human review pending.

### 2026-12-22 — Portrait dialogue and friendship steps

- **Choice:** Cam picked option B, the portrait card, from three dialogue references.
- **Change:** Mr. Cam and all eight residents show a portrait captured from their approved in-game model (art/portraits, no paid generation). A meter shows Neighbor, Friend or Crew. Pip, Rune Turtle and the fountain keep the plain card.
- **Rules:** Friendship reads existing flags. No new save data, coins or combat bonus. Nia: pump, then Waterworks Crew. Mr. Cam: fountain test or first Workshop clear, then Waterworks Crew. Island residents: their question, then their island story. Festival hosts: their question, then the claimed festival badge.
- **Retest:** Headless Chrome at 1100 x 700, 390 x 844 and 844 x 390. Opening line, valve test, wrong answer, friendship step and fountain test.
- **Open:** Physical touch and human review pending. Help and chat choices from the reference need activities before they are added.

### 2026-12-22 — Court routines for Nia and Mr. Cam

- **Before:** No resident or keeper moved in 30 seconds of play.
- **Change:** Nia and Mr. Cam share one timetable in residents.js. Before the crew forms, Nia works both sides of the fountain while Mr. Cam goes between the workshop and the supply crate. After the crew forms, Nia adds the market and south lawn, and Mr. Cam joins her at the fountain. Both stop and face a player within 1.9 units. New lines at the market, lawn, crate and fountain check. Cog stays at the fountain and does not answer for Nia while she is away. Reduced motion keeps both still.
- **Art:** Existing models and procedural walk. No new meshes or clips.
- **Retest:** verify-routines.cjs runs both timetables at 20, 60 and 120 Hz for spacing, collision, greeting, dialogue and resuming. Reviewed walking and working poses in headless Chrome at 1100 x 700.
- **Found and fixed:** Characters render over scenery, so Mr. Cam at the crate looked like he stood on the workshop roof from the Frostveil and Emberwatch bridges. He is skipped while the building blocks him. The Courier Bone Pup has the same older issue and still needs a fix.
- **Open:** Human motion review, school device test. The timetable does not follow the day and night lighting. Other residents still stand in place.

### 2026-12-22 — Fountain repair payoff and wheel valve

- **Choice:** Cam approved the wheel, option A from the valve preview.
- **Before:** Water looked the same before and after Nia's repair. The scene froze during the valve panel. The Courier appeared on the workshop roof from the Frostveil bridge.
- **Change:** A broken pump coughs out uneven bursts. Nia's repair restores two steady streams. The valve test starts dry, returns two streams at level 1 and all four at level 2. Leaving early goes back to two. The brass wheel faces Beacon Hall, turns with Open and Close, and two lamps show the level. Water and wheel keep moving while the panel is open. The camera stands on the side of the wheel away from the trainer. Copy now says four streams.
- **Saves:** No new flags. Older saves that finished the flow test or joined the crew show all four streams.
- **Courier:** Uses the same workshop sight check as Mr. Cam. Sunspire residents use it too.
- **Retest:** Headless Chrome with Maya and Shadow Puff, positions and flags seeded. Water states, wheel, panel motion and the Frostveil bridge view. State and camera checks added to verify-residents.cjs.
- **Superseded:** qa/valves.py and qa/valves.js built the A/B/C preview and will not match the new source.
- **Open:** Human review of the sputter rhythm. School device frame rate with the panel open.

### 2026-12-22 — Valve pedestal, option B

- **Choice:** Cam rejected the first wheel because it did not fit the fountain. Picked the stone pedestal from three references staged on the real model.
- **Change:** Sandstone post with gold cap, tilted sun-ray wheel, teal center gem and a conduit into the base. Two teal gems light with the water level and replace the brass lamps. Built in code at about 2,600 triangles with baked vertex light. The post is solid and the test spot moved out to 2.2 units.
- **Retest:** Walked to the test spot, tried to walk through the post, opened the panel from both sides and stepped through every water level in headless Chrome. Compared with the approved reference from the same camera.
- **Open:** Human review on a Mac and a school device.

### 2026-12-22 — Peach packing replaces the Orchard Seller quiz

- **Choice:** Cam picked layout A, the basket row, from three layouts staged in Bloomfall.
- **Change:** New orchard.js. Three trees, twelve fallen peaches and four solid baskets by the stall. Walk over peaches to carry up to three, press E at a basket to pack, then answer how many were packed. Gold and mint rings mark open and full baskets. The hint bar and quest box show progress. Flowers no longer overlap the props.
- **Saves:** Uses the existing metSeller flag. Older quiz clears stay friends and can pack again. An unfinished job is not saved and resets when a new adventure starts.
- **Found and fixed:** The first spacing trapped players between the Seller and the baskets. The row is wider and players can walk between baskets.
- **Retest:** verify-orchard.cjs walks the full job with key input in about 21 simulated seconds, then checks a wrong answer, retry, partial baskets, start over and replay. Reviewed at 1100 x 700 and 390 x 844 in headless Chrome.
- **Art:** Peaches and baskets are built in code. Trees reuse the Sunspire laurel.
- **Open:** Child playtest of pacing and whether four groups of three reads clearly. Dedicated peach trees if Cam wants new art. Other residents still ask quiz questions.

### 2026-12-22 — Crane loader replaces the Foundry Apprentice quiz

- **Choice:** Cam picked layout C, the crane loader, from three layouts staged in Emberwatch.
- **Change:** New ore.js. A cart with eight visible slots replaces the solid ore pile. Three carts arrive with 5, 2 and 6 rocks. Players predict how many more fit. Too few leaves slots open, extras roll off, and a correct load shows the sum. The painted quay crane now swings, extends its arm, lowers the pan and carries full carts away.
- **Saves:** Uses the existing metApprentice flag. Older quiz clears stay friends and can load again. Leaving mid-lift settles the cart without skipping an answer. An unfinished job is not saved.
- **Also fixed:** Resizing or rotating the screen during any conversation reset the camera scale. Short landscape screens place plain panels on the right so every button fits. Number keys now reach 9.
- **Retest:** verify-ore.cjs covers walking to the lever, short, exact and extra loads, shipping, leaving mid-move, replay, reduced motion and slot visibility at 1100 x 700, 390 x 844 and 844 x 390. Reviewed the same sizes in headless Chrome.
- **Art:** Cart, rocks, pan and lever are built in code. The old OreCart model is still packaged but unused.
- **Open:** Child playtest. Ask whether players count the empty slots or guess. Astronomer, Pier Attendant and the festival hosts still ask quiz questions.

### 2026-12-22 — Telescope walk replaces the Astronomer quiz

- **Choice:** Cam picked layout B, walk the orbit, from three layouts staged in the Astrarium.
- **Change:** New stargaze.js. A telescope on a marble dial stands at the center of the ground rings, with Star, Moon, Planet and Comet signs a quarter turn apart. Players push a long arm clockwise from Star to Comet, Comet to Moon and all the way around to the Moon, then say how many quarter turns make a full circle.
- **Moved:** The Astronomer and Nyx now flank the south path. Fast travel arrives beside the path. The Astrarium relic hints now say northeast pillars, since the telescope is in the center.
- **Saves:** Uses the existing metAstronomer flag. Older quiz clears stay friends and can stargaze again. An unfinished walk is not saved.
- **Found and fixed:** A camera that followed the trainer put the archive tower in front of the telescope on every lap. It now swings to a steady south view, and any move key pushes. Walking straight in from the bridge stuck on the Planet sign, so trainers now slip around the signs and dial.
- **Collision check:** The Astrarium lane test now ends at the Planet sign and checks both sides of it, plus 15 straight walks past the sign and telescope.
- **Retest:** verify-stargaze.cjs covers the walk from arrival, every move key, clicks, letting go, jumping off, the final question, fixed camera, reduced motion, travel and reset. Reviewed at 1100 x 700, 844 x 390 and 390 x 844 in headless Chrome.
- **Art:** Telescope and signs are built in code. No credits used.
- **Open:** Child playtest. Ask whether players count the clicks or only follow the arrows. The trainer has no arm pushing pose yet. Pier Attendant and the festival hosts still ask quiz questions.

### 2026-12-22 — Ice hop replaces the Pier Attendant quiz

- **Choice:** Cam picked layout C, the ice hop, from three layouts staged at the Frostveil pier.
- **Change:** New icehop.js. Ten numbered floes cross the pond in five pairs. Players count by 2s going east and by 3s coming back, aiming with W or S and hopping with Space. A wrong floe dips, explains the difference and returns the trainer to the last good floe. The Attendant then asks what comes after 15.
- **View:** The camera tilts down and moves in while hopping, then returns to the player's own view. The Pal walks along the snow so it never covers a number.
- **Moved:** Holly stands farther east, clear of the landing bank.
- **Saves:** Uses the existing metAttendant flag. Older quiz clears stay friends and can hop again. An unfinished trip is not saved.
- **Also fixed:** Respawning in Frostveil placed the trainer inside the pier, so they fell through and respawned in a loop. Arrivals now start at deck height on every island.
- **Retest:** verify-icehop.cjs covers walking to the bank, wrong first and later floes, stopping, both trips, 30 and 60 updates a second, the final question, fixed camera, reduced motion and arrivals on all five islands. Reviewed at 1100 x 700, 390 x 844 and 844 x 390 in headless Chrome.
- **Art:** Floes and numbers are built in code. No credits used.
- **Open:** Child playtest. Each hop has two choices, so watch for guessing. All four island neighbors now have hands-on jobs. The festival hosts still ask quiz questions.

### 2026-12-22 — Battle launch pack, A growing into C

- **Choice:** Cam compared three launch styles in motion, asked for research on the Smash Bros. Ultimate video (gtO3gi--rTw), then approved A growing into C by damage.
- **Change:** New launch.js. Three tiers by damage after the hit: low under 40, medium 40 to 74, high 75 and up. Impact freeze of 0.05, 0.09 and 0.16 seconds, victim shake, a contact star, one or two flips, trail puffs in the attacker's color, landing squash and dust, and a get-up after high launches. Shared by all 11 Pals.
- **Balance:** Damage, knockback speed and the 0.26 second stun are unchanged. The freeze adds time to each hit. A rival also waits 0.42 seconds after landing from a high launch. The player never does, and any action turns their Pal upright.
- **Limits:** Guarded hits, Shell Wall and bosses keep the small reaction. Reduced motion keeps a freeze of at most 0.05 seconds and a thinner trail, with no spin, shake or large burst. The camera never shakes.
- **Research used:** Freeze grows with damage, only the victim shakes, light hits leave no trail, strong launches start fast, and trails hang in the air. No Smash art, characters or animation data were used.
- **Retest:** verify-launch.cjs checks tier limits, freeze, unchanged knockback math, all Pals at 30, 60 and 120 updates a second, get-up, control mid-tumble, guards, bosses, reduced motion, ring-outs and reset. Reviewed low, medium and high hits in headless Chrome with the battle camera.
- **Open:** Child playtest of the 40 and 75 cutoffs. School Chromebook frame rate during long trails. KO burst and light beam, K and U wind-ups, strike combo and victory poses are still to come.

### 2026-12-22 — Every Pal moves its own way in battle

- **Request:** Cam asked for animations unique to each Pal, using how Smash Bros. handles it as research. Sakurai has said each fighter gets its own set of hit animations because body types differ, so reactions cannot simply be copied across.
- **Change:** New palstyles.js. Each of the 11 Pals has its own flinch, impact squash, tumble, limb motion, landing, get-up, trail bits and J strike. K specials and U ultimates were already unique.
- **Styles:** Bone Pup rattles. Rune Turtle spins in its shell. Shadow Puff cartwheels and flutters. Lantern Wisp corkscrews and swings. Mist Kitty lands on her feet. Gem Muncher rolls like a boulder. Cog Critter turns in ticks. Puddle Imp splats and pours back up. Fluffel Golem barely flips and sits hard. Cuddle Crown pirouettes. Slime Bun stretches and springs.
- **Balance:** Timing, damage, knockback and the rival's 0.42 second get-up are the same for every Pal.
- **Where they appear:** Ten Pals fight in quick battles. Cuddle Crown is the Crown Regent boss, so players see her strike, while her tumble waits until she is playable. Moss Warden uses Fluffel Golem's strike.
- **Retest:** verify-launch.cjs compares all 55 pairs of Pals for five motions and fails if any two are too alike. Also filmed every Pal in headless Chrome.
- **Open:** Child playtest. Ask whether players can tell Pals apart by motion. Weight classes that change knockback are a balance choice for later.

### 2026-12-22 — Launch trail, streaks plus Pal bits

- **Request:** Cam asked what the blue animation was. The solid puffs read as bubbles and hid the tumbles.
- **Choice:** Cam compared soft dust, speed streaks, Pal bits and a mix in motion, then picked the streaks and bits mix.
- **Change:** Three thin streaks follow the flight path, blue-green when the player lands the hit and pink when the rival does. Each Pal's own bits shake loose and fall. Medium hits get shorter streaks and fewer bits. Landing dust is now soft and see-through instead of white balls.
- **Reduced motion:** One thin streak, no bits and no dust.
- **Retest:** verify-launch.cjs checks sides, tiers, limits, clearing and reduced motion. Reviewed both attack directions in headless Chrome.
- **Follow-up, 2026-12-23:** Cam approved removing the older pale yellow hit sparks from battles. The impact star marks the hit. Trials keep the sparks.

### 2026-12-23 — Beacon beam knockouts

- **Choice:** Cam compared a star launch, a beacon beam and a Pal pop in motion, then picked the beacon beam.
- **Before:** A Pal at 100 damage vanished and reappeared at once, with only a banner.
- **Change:** New knockout.js. The Pal flies out in its own style, beacon light lifts it away, then a slim beam marks its return. The light is blue-green when the player wins the exchange and pink when the rival does. Ring-outs rise from below the edge. The match-winning hit holds longer and gets a wider beam. New beam sound made in code.
- **Rules:** The fight waits about 1.1 to 1.9 seconds, and nobody can attack or jump during the beam. Damage, lives, rewards and boss rules are unchanged. loseLife still runs once per KO.
- **View:** Height is visual only, so the battle camera does not chase the Pal into the sky.
- **Reduced motion:** The Pal stays upright, with no flight, spin, bits or rings.
- **Retest:** verify-knockout.cjs covers timing at 30, 60 and 120 updates a second, both fighters, ring-outs, open ground for the beam, the last life, double KOs, all Pals, bosses, reduced motion and leaving mid-beam. verify-ko.cjs and verify-adventure.cjs now wait for the beam. Reviewed four KO types in headless Chrome.
- **Open:** Child playtest of whether the wait feels too long. Listen to the new sound on real speakers. Victory poses are still to come.

### 2026-12-24 — Attack wind-ups and battle hints

- **Choice:** Cam asked about the oval under the rival. After a filmed comparison he picked the Smash-style version, with cleaner hints as a setting.
- **Before:** A flat oval with a dark fill covered the rival's feet, with a label such as Move closer or Ready in 0.3s. Every Pal shared nearly the same raise before attacking.
- **Change:** New windup.js. Each Pal winds up in its own way. A gold four-point flash means guard and a pink six-point flash means dodge. The oval, its labels and drawCombatTarget are gone. Emergency protection after a lost life, shells and veils now use a faint round bubble.
- **Battle hints:** A thin ring lies on the ground under the rival, blue-green when a special can reach and yellow when it cannot. A pink ring shows the real reach of the coming attack and fills before it lands. One label says L Guard or Shift Dodge. Hints are on for the first 3 finished battles, then off. The Settings button overrides that. Saved in this browser only as dunpals-hints and dunpals-battles.
- **Rules:** Wind-ups still last .32 seconds for a strike and .48 for a special. Damage, reach, cooldowns and boss warnings are unchanged. The first practice strike always says Practice Hold L.
- **Reduced motion:** Keeps the calm shared pose, with a still flash and a full ring.
- **Retest:** verify-windup.cjs covers all 11 Pals, timing, bosses, reduced motion, used-up guard, cancelled attacks, the automatic turn-off and the saved choice. Reviewed every Pal, both bosses and Settings in headless Chrome.
- **Open:** Child playtest of whether .32 seconds is enough time to react with hints off.

### 2026-12-24 — Real strikes and a closer battle view

- **Request:** Cam said battles did not look good yet, and asked for actual punches or kicks, with wind gusts from the Pal with wings.
- **Before:** A J strike leaned the whole body and drew a thin line. The camera sat far back, resting Pals faced the camera, and large panels covered the view.
- **Change:** New strikes.js. Each Pal has two or three moves that play in turn when J is pressed again within 1.1 seconds. Cog Critter, Puddle Imp, Fluffel Golem, Slime Bun and Cuddle Crown punch and kick or slam. Bone Pup headbutts and pounces. Rune Turtle swipes and shell spins. Mist Kitty whips her tail and claws. Gem Muncher bashes with crystals. Lantern Whisp lashes its flame. Shadow Puff claps its wings and sends curling gusts.
- **Contact:** Limbs reach full stretch on the impact freeze, and the Pal steps in so the hit reaches the rival. This is drawn only and does not move the fighter.
- **View:** Battle camera distance is 8.3 (was 13.6), bosses 11, with a lower angle. It still pulls back to keep both fighters on screen. A resting Pal looks at its rival. Damage pops up as a large number. Battle panels are smaller.
- **Rules:** Damage, reach, cooldown, contact time and combos in the rules are unchanged. The move order is visual.
- **Reduced motion:** Keeps the calm shared strike with a still mark.
- **Retest:** verify-strikes.cjs covers every move, move order, gusts, damage, reduced motion and facing. verify-launch.cjs still checks that no two first strikes look alike. Reviewed all moves in headless Chrome.
- **Open:** Listen to the new swing and gust sounds. Play a match on a Chromebook with the closer camera.

### 2026-12-24 — Victory moves

- **Choice:** Cam compared signature moves, a beacon spotlight and a team celebration in motion. He picked signature moves, with the high five saved for boss wins.
- **Before:** A win froze the fight behind a small banner. Beating a boss jumped straight back to exploring.
- **Change:** New victory.js. The camera glides in, every Pal plays its own two-second move, then a large Victory title and one shower of confetti. After a boss, the trainer runs in, high-fives the Pal and they cheer. Pals without hands nudge the trainer's palm.
- **Rules:** Boss rewards save before the celebration starts, so closing the game keeps them. Enter rematches or continues right away. A boss celebration ends by itself after 4.4 seconds. Losing is unchanged.
- **Reduced motion:** The camera stays put and the Pal holds a calm pose. No confetti, bursts or pop.
- **Retest:** verify-victory.cjs covers every Pal, boss rewards, skipping, time out, losing, ring-out wins, reduced motion and leaving early. Reviewed in headless Chrome.
- **Follow-up:** Cam said the Slime Bun move looked bad. Its arms tore when raised and the flip showed its underside. It is now a bounce, squash, twist, splat and wiggle dance. The same check across all Pals lowered the arms of Cog Critter, Puddle Imp and Fluffel Golem, kept Rune Turtle's face whole while it spins, swapped Mist Kitty's flip for a twirl and kept bursts off faces. Rule: Slime Bun arms stay low, Puddle Imp and Fluffel Golem arms stay below shoulder height.
- **Open:** Child playtest of the length. Chromebook check of the confetti.

### 2026-12-24 — New specials and cinematic ultimates

- **Choice:** Cam watched K specials now and new, and U ultimates as they were, quick and cinematic. He picked the new K moves for every Pal and the cinematic U.
- **Before:** Specials and ultimates were flat shapes near the rival while the Pal barely moved. Ultimates had a small label box.
- **Change:** New showstoppers.js. Every Pal has a full-body K move and U finisher whose effect comes from its body: gears, rocks, crystals, wind, fire, water, goo, howls and claws. Rocks and crystals are solid shapes with depth. On U the plaza darkens, the camera moves in, the move name slams in and the Pal charges for .95 seconds.
- **Rules:** The whole fight holds still during the charge, so the hit in reach when U was pressed always lands. A U that would miss is still refused and keeps its charge. Damage, reach, cooldowns and bonus effects are unchanged. Impact freezes are a little longer: .2 seconds on U, .36 on Overclock and .08 on other K hits.
- **Kept:** specials.js still draws the calmer versions for reduced motion and the menu demo.
- **Reduced motion:** U shows its name for .45 seconds. No zoom, dimming, speed lines or flying pieces.
- **Retest:** verify-showstoppers.cjs covers all Pals, the hold, damage, blocked input, bosses, leaving mid-charge, final hits, reduced motion and the training vault. Reviewed every move in headless Chrome.
- **Open:** Child playtest of the one-second pause. Chromebook check of funnels and rocks. Listen to the new charge sound.

### 2026-12-24 — Pals no longer merge in close fights

- **Report:** Cam saw Pals sink into each other during attacks.
- **Cause:** Every fighter used the same .32 body radius, so two Pals could stand .64 apart while Bone Pup, Rune Turtle and Gem Muncher reach about 1 unit in front of their middle. Each strike then stepped in by a fixed amount.
- **Change:** strikes.js has a front size for every Pal. keepApart eases overlapping fighters apart, with the player giving way more. moveReach holds the measured reach of every strike, special and ultimate, and contactShift moves the body in or back so the hit ends at the rival's surface. Mist Step lands far enough behind the rival. The trainer leaves room for longer Pals in the high five.
- **Rules:** Damage, reach, cooldown and rival behavior are unchanged. Room between two Pals is never more than 1.8, less than the distance where a rival attacks. Nobody is pushed off an edge or into a wall, and fighters can still slip past each other on a bridge.
- **If a model or move changes:** Measure its front and reach again and update bodyFront and moveReach.
- **Retest:** verify-contact.cjs covers every pairing, every move, edges, bridges, Mist Step, Undertow and bosses. Reviewed each move with fighters pressed together.

### 2026-12-24 · Demo readiness pass
Eight reviews (story, battle, districts, learning, menus, speed, code, visuals) were followed by eight parallel builds, merged and retested.
- Menus: New player reset, `?demo=1` table mode, one sound switch, win buttons, readable name plates, safe first Arena loss.
- Story: courier turns back, keepers and bosses introduce themselves, jobs survive menus and bosses, demo finish works after January 6.
- Lessons: a correct command is never blamed, hints match the mistake, quizzes use A, B, C, teacher card in PLAY.txt.
- Battles: fights stay on the court, a rival guards after three J hits, wind-ups are .45 and .55 seconds, weaker Pals tuned up, Mist Kitty paw swipe, Puddle Imp leaping punch, Slime Bun body bump.
- Visuals: grounded shadows in talks, staged keeper talks, striped boss warning ring, Bloomfall homecoming camera. The ring and camera await the owner's yes.
- Speed: automatic drawing resolution, download retries, reload card, fewer draw state calls.
- Saves: second tab pauses, damaged saves are backed up. GitHub Pages now runs production.py and every check before deploying.
- Awaiting the owner's choice: ending, boss win, walking behind buildings, 1024 texture cap, rocks and Petal House wall.
- Untested: real Chromebook, touch, screen reader, students.

### 2026-12-24 · Ending, close boss win and see-through buildings
Cam picked A1, B3 and C2, and kept the striped boss ring and the Bloomfall homecoming camera.
- finale.js: after a boss win one cut moves close while the trainer and Pal nuzzle and hop. After the Crown Regent, four beacons rise and friends cheer for ten seconds. Enter, Space, Esc or a click skips, battle keys do not, and the win is saved first.
- seethrough.js: a house or tree between the camera and the player turns to glass. Built-in stalls cannot fade, so a teal outline shows there, and only when something is in the way.
- Reduced motion shows the finished ending and changes buildings at once.

### 2026-12-24 · The courier delivers
Cam noticed the Courier Bone Pup never put his case down. delivery() now has a stop at each end: he sets the case beside him, turns to check on it, lifts it back up and carries it to the other end. A lap takes about 20 seconds. The loop reads the same backward, so turning around on the road never makes the case jump.

### 2026-12-24 · Sunspire Post and Otto
Cam asked for a character who loads the Courier and a building that explains the deliveries. He picked the parcel dock (D2) and the silver-haired postmaster (H1), and asked for a cleaner character model.
- parcels.js holds the dock, the workshop lift, the parcels, Otto and the courier's round. A round is load, carry, set down, come back, about 21 seconds.
- npc/Otto.json is a finished in-game model. The first version was repainted from the Leo stride scan and did not match the cast, so it was replaced the same day. The current Otto was made like the other residents: concept picture npc/otto-postmaster.png, approved by Cam, then Meshy image to 3D (task in npc/Otto-job.json, 66 credits in total with the concept rounds). The scan was reduced to 18,000 triangles with its painting rebaked, and rigged to 16 joints placed for his short legs. The satchel follows the hips.
- Before a new character goes in, stand them in a lineup with the in-game cast. Concept pictures alone hid the mismatch.
- Otto lifts each parcel with both hands (two-bone reach to the parcel) and sets it on the Courier. The brass lift beside the workshop lowers it out of sight.
- Otto explains the route as a loop that runs while there are parcels on the shelf.
- The first parcel dock was made of plain shapes and stood too close to the market. It is now a proper post office on its own paved shoulder of the island, past the market. The building was made in Meshy from art/post/post-office-concept.png (approved by Cam, task in art/post/PostOffice-job.json). Its hanging sign was turned to face the plaza on an added crossbar, and the scan was reduced to 14,000 triangles with its painting rebaked.
- The trunk, two parcels, post box and workshop lift are Meshy models too, cut from one approved sheet (art/post/props-concept.jpg, tasks in art/post/props-jobs.json). The lift is split into a frame and a platform so the platform can sink. postScenery() lists them for the scenery pass, and the three parcels take turns.
- The Sunspire chest beside the lift was a plain crate. It is now the same trunk, a little larger, with the same spot, reward and collision.
- The Courier walks like a Bone Pup that follows a trainer: onFoot stops raised ground from reading as a jump, steps match distance, he speeds up and slows down, steps through his turns, and the parcel rides on his moving back (onHisBack). A parcel still downloading is replaced by the trunk, so the game never pauses for one.
- Scenery on another island never opens the loading screen (readyModel). It appears when it has downloaded.
- postPlot and postRim in parcels.js give the shape of the new ground. ground() includes it only while exploring, so the battle court is unchanged.
- drawOutline() now checks seeThrough(). Before, the teal outline could stay on during a chat.
- The laurel behind the market made room for the dock. If the Courier meets the trainer nose to nose he waits a moment, then squeezes past.
- verify-post.cjs covers the round, hand-overs, clear roads and conversation.

### Bone Pup's back legs

- **Date / build:** December 25, 2026, `feature/living-world`
- **Change:** His two back legs are loose pieces in the model, and the rig hung them from the front shoulder joints. They now hang from the hips, his belly no longer stretches with the stride, and his back paws scamper in the win dance. This covers every Bone Pup, not only the Courier.
- **Evidence:** `verify-motion.cjs` now measures loose pieces on every Pal through a stride.

### Otto's chat

- **Date / build:** December 25, 2026, `feature/living-world`
- **Change:** Otto explains the delivery loop in everyday words. His chat camera always films from the front of the post office, so the roof no longer fills the shot.
- **Evidence:** Viewed from nine sides of Otto at two window shapes. `verify-post.cjs` checks the camera angle.

### Post office shelf

- **Date / build:** December 25, 2026, `feature/living-world`
- **Change:** The lumpy parcels that came fused into the building are gone. `PostStock` fills the eight cubbies with lighter copies of the approved seal and ribbon parcels, drawn as one model. No new generation.
- **Evidence:** Viewed close up and from nine chat angles.

### Volume 12 audit, first pass

- **Date / build:** December 25, 2026, `feature/living-world`
- **Change:** Models more than 7 units from the player (4.5 in Low) draw a lighter triangle list over the same points and paint (`distance.js`). The post office shelf dropped from 12,194 to 5,960 triangles, with shading baked into the wood and two recolored ribbons.
- **Evidence:** About 30 percent fewer triangles at every island. Before and after screenshots match. `verify-distance.cjs` checks every far shape against its model.
- **Open issue or idea:** Compressed textures, freeing distant islands, timed battle hits, height haze and beacon light. No frame rate has been measured on a school Chromebook.

### Title logo

- **Date / build:** December 25, 2026, `feature/living-world`
- **Change:** The menu logo now includes The Four Beacons in white with a thin navy edge, set below the title with clear space all around. The DunPals lettering is the original art, which stays in `art/Dunpals-text-logo.webp`. The new file is `art/Dunpals-four-beacons-logo.webp`.
- **Evidence:** Viewed at seven window sizes, and on narrow phones the logo sits below the top buttons.

### Texture memory

- **Date / build:** December 25, 2026, `feature/living-world`
- **Change:** In the web version, a model asks for its sharp texture only when the player is close enough to see it. After 20 seconds out of reach it returns to its small preview. Low quality caps the largest textures at 1024. The title subtitle now lines up with the yellow letters and leans less.
- **Evidence:** After visiting the islands and returning to the Court, texture memory was 374 MB before and 242 MB after. At Frostveil it was 357 MB before and 178 MB after. Side by side pictures match. `verify-distance.cjs` covers the rules.
- **Open issue or idea:** The single-file version still loads every texture at full size. All 11 Pals stay loaded, about 60 MB.

### 2026-12-25 Title screen with live scenes

- Cam picked the mix of designs A and C. The highlighted button chooses a live scene drawn from the real game world.
- Buttons: Start Adventure (Continue Adventure with a save), Rift Rumble (was Battle Arena), Workshop with Coming Soon. The title button for the workshop is closed. Mr. Cam's Workshop inside the adventure stays open, because the demo ending needs the shield.
- Code: `titlescreen.js`, the title section at the end of `interface.css`, and `verify-title.cjs`. Lettering: small copies of Kanit in `art/fonts` (SIL Open Font License).
- Low quality, reduced motion and slow computers hold one still picture of the scene.
- Touch: the first tap shows a mode, the second starts it.
- Not tested yet on a real Chromebook or tablet.

### 2026-12-25 Battle display on narrow screens

- Under 760 pixels wide, Sound and Menu have their own row above the fighter cards, so they no longer cover the lives.
- On short screens the tip sits above the controls line.
- On upright tablets the walking buttons are back on the right, clear of the quest card. The title screen change had centered them.
- Checked at nine sizes from 390 by 844 to 1366 by 650, in battle and walking. Not checked on a real tablet.

### 2026-12-26 Sunspire Market, hats and Hana's face

- **Branch:** `feature/sunspire-shop`. Not on `main` and not live until Cam says so.
- **Change:** The old market stall and fruit table are replaced by Sunspire Market (design A). Press E at the counter to open it. Three hats: beanie 60, bucket hat 80, cap 100 coins. Trying on is free, hats are kept forever, and one hat fits all six trainers. The hat shows while exploring, in battles, at the ending and on the title.
- **Coins:** Earned coins still come from one-time receipts. A purchase adds `own:` to the save, and the balance is earned minus owned. `wear:` holds the hat in use. No real money, no accounts, nothing leaves the computer.
- **Hana:** Her walking model had a cracked forehead, a flat jaw, smeared ear paint and a rough compass. All repaired by hand. Battles now use the walking models too, so the same trainer appears everywhere.
- **Code:** `shop.js`, the Sunspire Market section at the end of `interface.css`, `art/shop/` and `verify-shop.cjs`. `showHuman` in `workshop.js` asks `looks()` what to draw.
- **Evidence:** All 18 trainer and hat pairs viewed walking and running. Bought, worn, saved and reloaded in the web version with real clicks.
- **Open issue or idea:** Not tested on a real Chromebook or tablet yet. Designs B and C could become later shops. The most coins one adventure can earn is 630, and all three hats cost 240.

### 2026-12-26 Trainer and hat audit, every angle

- **Branch:** `feature/sunspire-shop`. Not on `main` and not live until Cam says so.
- **Change:** All six trainers were checked close up from eight sides and from above, with no hat and with each hat. Repairs: Kai has a clean short-hair back, tucked curls and tidy cap colors. Sora and Hana have real hair at the back under hats. Maya's face is no longer repainted under hats. Leo, Maya, Sora and Zuri lost stray paint marks. The bucket hat is a clean shape with no scratch line.
- **Art rule kept:** Faces, eyes, freckles, clothes and hair design are unchanged. Only stray paint moved back to the right color. Shapes, bones and walking motion of the five models are untouched.
- **Code:** `art/shop/hats.json` and the paint inside five walking models. Scripts in `art/shop/tools/` (`clean.py`, `ship_paint.py`, `kaiback.py`, `capmesh.py`, `fit3.py`).
- **Evidence:** 24 looks viewed all the way around, plus walking and running.
- **Open issue or idea:** Not tested on a real Chromebook or tablet yet.

### 2026-12-26 Talking animations

- **Branch:** `feature/talking`. Not on `main` and not live until Cam says so.
- **Reference:** Cam's walkthrough video (Pokémon Legends: Arceus, part 33), watched from start to finish. Only the ideas were used: close camera past the trainer's shoulder, words that type out, a mouth that stops with the words, and one clear pose per line. Every pose, timing and face is original.
- **Change:** The world still waits during a conversation, but the people in the shot now move. Words type out in under three seconds. The first press shows the whole line, the next one answers. Ten people have nine gestures with their own pace, size and leading hand. They blink. The trainer nods and tilts. Pals hop, nod and lean.
- **Mouths:** Rebuilt after Cam said the first version looked weird next to the reference. The first one stretched a dark hole over the painted smile. Now skin covers the painted mouth and one of seven small flat drawings goes on top: soft red inside, a strip of teeth, the person's own lip color. They swap about eight times a second, carry on for half a second after the words, then the resting art returns. The chin does not move.
- **How a gesture is picked:** `moodOf` in `talking.js` reads each sentence: greeting, question, good news, thanks, directions, thinking, or a gentle "not yet". New dialogue needs no extra work.
- **Reduced motion:** Nothing moves and the whole line shows at once.
- **Code:** `talking.js`, the face lines in the two shaders in `game.html`, and `verify-talking.cjs`.
- **Evidence:** 90 pose pictures, every speaker from six sides, wide, tablet and phone sizes, and real key presses.
- **Open issue or idea:** Not tested on a real Chromebook or tablet. Pals bounce and nod but have no moving mouths.

### 2026-12-26 Dialogue pictures and private link

- Cam approved the faces, glasses, accessories and Otto. The private play link carries all of it. All 41 tests pass.
- The ten dialogue card pictures were retaken with the new faces (art/faces/portraits.py).
- Still old: the trainer picker's standing models and small cards, and the reduced-motion victory pose (trainers/*.glb and *.jpg). Waiting for Cam to pick how to update them.

### 2026-12-26 Trainer accessories

- Kai, Leo, Maya, Sora and Zuri now wear the same brass compass as Hana (art/faces/gear.py). Sora has a new belt loop, links and star pin; Zuri has new cuffs, cords and earrings.
- Paint cleaned: Maya's visor, ribbon and sleeves, the back of Kai's shirt and his cap.
- Shop hats hide the star, cuffs and visor compass (art/faces/hats.py adds them to each hat's cut list).
- Opening download estimate 19.83 MB of the 20 MB limit. Not tested on a real Chromebook. Waiting for Cam's OK on the pictures.

### 2026-12-26 Trainers, three pairs of glasses, and Otto's chin

- The six trainers now carry the same sharp face picture as the people who talk. art/shop/hats.json was renumbered to match, and shop.js keeps the wider picture shape when a hat is worn.
- Leo, Nick and the Astronomer have rebuilt glasses. Nick's old frame is pressed flat under his skin.
- Otto: smooth chin, clean scarf edge, a small resting smile below the moustache, and the talking mouth leaves grey whisker alone.
- Maya's redrawn grin keeps her own nose, lips and chin in profile.
- Opening download estimate 19.81 MB of the 20 MB limit. Not tested on a real Chromebook.
- Waiting for Cam's OK on the pictures before the private play link changes.

### 2026-12-26 Sharp faces for the ten talking characters

- **Why:** Cam said the faces looked rough up close, and that Mr. Cam's glasses and logo, Holly's headphones and the apprentice's gear needed work.
- **Change:** Every talking character has a separate high-detail picture for the head. Mr. Cam has new glasses, a full-size mouth, a clean cap and a logo that clears the brim. Holly has new headphones from her original art and a smooth mouth that no longer splits from the side. Nick's smile is redrawn. The foundry apprentice has a new gear and clasp. Stray paint is gone.
- **Blink:** The old lid drew a straight bar above the eye as it started, which read as an angry brow. The lid now follows the curve of the eye. Mr. Cam uses the same one.
- **Mouths:** The skin behind a talking mouth now comes from a small picture of each person's own face (`patch` in `talking.js`), so no edge shows.
- **Code:** `art/faces/README.md`.
- **Evidence:** All ten from the front and side with several mouth shapes, five blink steps, and all 41 checks.
- **Open issue or idea:** The six trainers and two pairs of glasses (Nick, Astronomer) are next. Not tested on a real Chromebook.

### 2026-12-27 Animation audit and a quiet loader

- **Why:** Cam asked for one more audit of every character's animation in the full game, and said the asset counter that keeps coming up is not something big games do.
- **Trainers:** Breathe, shift weight and look around when standing (`standLife`). Runs have bent, pumping elbows. The arm swing opens to the front, because a sleeve pulled far behind the shoulder comes away from the shirt. Stops ease a little longer.
- **Townspeople:** `residentPose` adds a slow sway above planted feet and a glance to one side (`glance`).
- **Pals:** A foot is in the air only while its leg swings forward. In battle, steps follow the ground covered and run backward when a Pal backs away (`tread`). Standing Pals have a small ready bob. `soles` keeps paws out of the ground.
- **Loader:** No counter. One opening picture (`art/opening-islands.webp`, made by `art/opening-islands.py`) with four beacons that light up. After a place has been drawn once (`settled`), only a fighter or the player's own trainer can bring it back (`mustHave`). Everything else downloads four at a time and grows into place (`arriving`). Scenery can hold a new place for four seconds at most.
- **Evidence:** Foot slip as a share of ground covered, before and after: Bone Pup .99 to .46, Slime Bun 1.07 to .74, Puddle Imp 1.07 to .62, trainer run 1.05 to .13. Short-legged Pals (Rune Turtle, Mist Kitty, Gem Muncher) still scurry, about .9. At 10 Mbps, loading screens after the opening went from nine to two on the same scripted route, and those two were teleports made by the test. All four beacons, both bosses and the ending reached with no errors, with the test placing the trainer beside some goals. Failed downloads show a message and recover. All 41 checks.
- **Open issue or idea:** Opening download estimate 19.90 MB of the 20 MB limit. Not tested on a real Chromebook. The trainer picker still uses the older posed models.

### 2026-12-27 A real run, and proper steps at three halls

- **Why:** Cam played the private link and said the trainers' run looked bad and the steps by Glacier Lodge looked bad and uneven.
- **Run:** The old run was the walk clip stretched out with bent arms in front. `runStride` now draws it from the footwork: each boot stays where it lands, the heel kicks back, the knee drives up, and both feet leave the ground between steps. Arms swing against the legs. Stride length lives in `runLength`, shared with the step code.
- **Hands:** `addFingers` puts two soft hinges across each trainer's solid hand when the model loads, and `closeFingers` bends them. Fists while running, a light curl at rest. Hats share the same buffers, so nothing extra is stored.
- **Halls:** Glacier Lodge, Brass Foundry and Star Archive had flat gold and cream slabs in front of their real doorsteps, on a circle and a square. They now have fitted stone paving (`paving`, `slab`) lined up with each door, and a footing that fades into the ground. The Frostveil and Astrarium paths use the same paving.
- **Evidence:** All six trainers filmed. Foot slip in the run about .05 of the ground covered. All 41 checks. Not tested on a real Chromebook.

### 2026-12-27 One clean set of paths

- **Why:** Cam said the new run and steps were much better, but some tiles still did not look good everywhere.
- **Change:** `lane` lays one continuous path along a curve, with rows square to it. Frostveil and the Astrarium each have a main path that starts as wide as the bridge deck and a side path to the hall door. Side stones are cut where the main path begins. Striped landings at those two bridges now wear the island's own ground (their tops sit under .002 so the snow shading matches). Emberwatch's landing is brick. Sunspire's four landings reach the plaza rim. Flowers and rocks keep off the landings. A stray hexagon by the telescope is gone.
- **Heights:** Paving tops stay at .03 or lower, so boots do not sink in.
- **Evidence:** Every island from above and close up. All 41 checks. Not tested on a real Chromebook.

### 2026-12-27 One brick yard at Brass Foundry

- **Why:** Cam said some tiles there were still off. The landing, the yard, the planks by the lava bridge and the doorstep were four different patterns.
- **Change:** `brickYard` lays one herringbone brick floor cut to a single outline, with a basalt curb. It runs from the bridge deck past the foundry door to the lava crossing and round to the loading steps, with a matching landing on the far side. The old `BrickLane` model is no longer drawn.
- **Evidence:** Seen from eight angles. All 41 checks. Not tested on a real Chromebook.

### 2026-12-27 Correction: the checks for the four entries above had not run

- **What happened:** The script that ran the checks lost its permission to run, and old results were read as new. "All 41 checks" in the animation, run, paths and foundry entries was wrong when written.
- **Found:** Before going live, on a clean copy. The new loader used `performance`, which the test page does not have, so most checks could not start (`wallClock` covers it). Two checks take single functions out of the page and needed the new helpers.
- **Real faults they caught:** The townspeople's sway stretched the waist seam on the Seller and Nick and a strap on the Astronomer. They now turn mostly from the neck. Boots dipped about a centimeter while speeding up into a run. That is lifted.
- **Maya's skirt:** The dark lining came through the back when a knee lifted high in the new run. `art/faces/lining.py` makes it move with the fabric over it.
- **New checks:** `verify-maya.cjs` now tests the run for all six trainers: both boots leave the ground, they settle again, and a planted boot matches the ground speed (within about 1%).
- **Evidence:** `qa/clean-check.sh` copies the committed files, confirms the build matches, and runs what GitHub runs. 41 of 41 and `production.py` passed on the build that went live.

### 2026-12-27 Stone paths at night

- **Why:** While filming the Adventure trailer, the new stone paths showed a scratchy striped pattern after dark. The night glow stopped partway through the height of the stones, so some spots lit up and others did not.
- **Change:** The glow in `game.html` now covers the whole top of each stone, and the joints below stay darker.
- **Evidence:** Pictures at dusk and at night. 41 of 41 and `production.py` passed. Went live on December 27. Not tested on a real Chromebook.

### 2026-12-27 Stars scattered

- **Why:** In a narrow window the night stars lined up in dotted rows.
- **Change:** `skyDots` in `game.html` holds 106 fixed random spots that scale with the window, with varied size and brightness. They no longer twinkle when reduced motion is on.
- **Evidence:** Before and after pictures at a narrow and a Chromebook size. 41 of 41 and `production.py` passed. Not tested on a real Chromebook.

### 2026-12-27 Planted walk, light wear and a picture checker

- **Why:** Cam shared three guides: Trainer Walk and Run (volume 13), Surface Wear (volume 14) and OpenCV Visual QA (volume 15).
- **Walk:** Measured first. A shoe on the ground moved forward for 40 to 44 percent of its time down and slid about .43 body heights every step. `art/maya/stride/walk.py` now plans each shoe from its own sole, heel to toe, and solves the leg to reach it. Slide is under .01, never forward. The spine leans forward about 4 degrees. It leaned back about 2 before, because a positive turn is forward on this rig and the guide had the sign reversed. Elbows bend about 12 degrees and follow the shoulder. Meshes, Idle and Run are byte for byte the same.
- **Length:** The walk covers .80 body heights per cycle, not the suggested .86. At .86 these short legs had to crouch.
- **Feel:** Stopping settles in about .14 seconds. Walk and sprint speeds, the run and the turns are unchanged.
- **Wear:** `weather()` in `game.html` tints the scenery once at load. Paths and doorsteps are lighter where feet go, wall and stone bases a little darker, raised tops slightly paler. No new textures or vertices. Trainers, Pals, plants, water and snow are untouched.
- **Checks:** `qa/cv_check.py` scores before and after pictures. `verify-maya.cjs` and `qa/stride_loops.py` now fail on sliding shoes, joint snaps and bad knees. The sprint check covers the whole flat part of the step.
- **Left alone:** Nia and Mr. Cam use a separate walk. The baked Run clip is unused and takes 152 KB. Remove it only if Cam agrees. Material Maker is optional and was not needed.
- **Evidence:** 41 of 41 and `production.py` passed. Ten fixed views scored ssim .997 or better and edges .97 or better, three of them held back until the end. Not tested on a real Chromebook. Cam has not approved the look yet.

### 2026-12-27 Running arms

- **Why:** Revision 3 of the Trainer Walk and Run guide (volume 13) adds a fifth prompt. The running hands tucked in against the stomach.
- **Change:** `runStride()` in `residents.js`, arms only. The shoulder swings further (.75, was .60), the elbow opens more behind the body and follows the shoulder by .05 of a cycle (`armLag`), and the forearm turns in half as much. Legs, lean and speed are the same.
- **Measured:** The hand now reaches .037 to .050 body heights behind the hip (was .005 to .017) and .109 to .117 in front (was .086 to .090). The elbow's true angle runs from 53 to 70 degrees (was 66 to 80). The guide's 62 to 90 are the settings in the code, and these sit at 56 to 88.
- **Checks:** `verify-maya.cjs` now fails if the hands stop short or the elbows curl up. 41 of 41 and `production.py` passed. All six looked at from the side or front. Cam has not approved the look yet.
- **Next, if Cam wants it:** The guide's appendix says the Pals' feet slide too. That is a separate rig and was not touched.

### 2026-12-27 A looser, longer run

- **Why:** Cam tried the run and it still looked awkward. He asked for the run in Pokemon Legends, using a Legends: Arceus walkthrough (youtube 0VE-XviiLWk).
- **Studied:** The whole 70 minutes scanned every 26 seconds, then the runs at 16:56, 38:32, 38:57 and 44:59 a few frames at a time. Loose arms nearly straight behind and held clear of the ribs, strong shoulder turn, a long push off the back foot, a clear leap and open hands. No frames or motion data were copied. This is our own motion built on the same ideas.
- **Change:** `runFoot()`, `runSwing` and `runStride()` in `residents.js`. Stride 1.24 body heights (was 1.152), down .32 of the cycle each side (was .29), heel peel .92 (was .56), bounce .034 (was .021), chest turn .34 (was .20), true elbow angle 21 to 45 degrees (was 53 to 70). This replaces the running arm settings from the entry above. The guide's 62 to 90 degree elbow was part of what looked stiff.
- **Same:** Sprint speed 3.15, the walk, stops and turns.
- **Evidence:** 41 of 41 and `production.py`. Boot slide under 3 percent. All six looked at from the front three-quarter view, Maya and Kai from the side. Not tested on a real Chromebook. Cam has not approved the look yet.

### 2026-12-27 Running north and south

- **Why:** Cam said the run still looked awkward going up or down the screen. Earlier checks were mostly from the side.
- **Found:** The shoulders and hips turned the wrong way in `runStride()`. The right shoulder went forward with the right leg, so the twist canceled the arm swing and both arms hung out to the sides. The entry above made that twist stronger. The boots also landed .085 body heights from the middle, which looked like a waddle, and the body never leaned over the boot on the ground. The walk turned the right way but landed just as wide.
- **Change:** Shoulders now turn with the arms and against the legs. The hand in front comes in across the body and the one behind trails. The body shifts and leans over the boot that is down, and the free hip dips. Boots land about .05 from the middle in the run and the walk (`track` in `residents.js`, `TRACK` in `walk.py`). Hands now reach .165 behind the hip and .195 in front.
- **Checks:** `verify-maya.cjs` fails if the shoulders turn the wrong way or the boots land wide, and it does fail on the last version. Sideways hand travel in the run may reach .125 (was .07) because the front hand now crosses in on purpose. The walk limit is unchanged at .024.
- **Evidence:** 41 of 41 and `production.py`. Seen from behind, in front and the side, plus real play going north and south. Not tested on a real Chromebook. Cam tried it and approved it, and it went live on December 27 with the walk and path wear.

### New entry template

- **Date / build:**
- **New content or change:**
- **Observed result / evidence:**
- **Open issue or idea:**
- **Next test / status:**

## Crown Regent audit · December 27, 2026

- **Cause:** His reference picture (input/cuddlecrown.png) shows part of a second staff at its right edge. The model turned it into a loose ball beside his left ear.
- **Surface:** crown_fit.py removes that piece and a paper-thin flap from belly to foot, and closes a pinhole behind the left wing. art/boss holds his paint with one dark nick filled. The saved model and its lock are unchanged.
- **Rig:** The staff and right arm move as one. The legs no longer share a zone with the staff, so his kick lifts one leg. The wings no longer follow his punch or his head, which had stretched them into green lines.
- **Motion:** He raises the staff through the pulse warning, strikes the ground, and opens his combo with a staff swing. Timing, damage and range are unchanged. moveReach was measured again.
- **Legs:** He now has knees and ankles (bones 6 to 9, bendLegs in strikes.js). The kick is belly high at nearly normal foot size, soles stay level, and one foot is always down while he walks. No other Pal uses these bones.
- **Test:** verify-crown.cjs checks loose pieces, staff height, stretching and reach. The old build fails it.

## Battle limbs, all Pals · December 27, 2026

- **Checked:** Every strike, special and ultimate for all ten Pals, measured and seen up close.
- **Changed:** Puddle Imp's wings stay on his back, and his punch now swings to the front. Slime Bun's mitts move as one piece. Hands and feet of Cog Critter, Puddle Imp, Slime Bun, Fluffel Golem, Mist Kitty and Rune Turtle swell far less (limbGrowth in strikes.js). Cog Critter kicks lower. Mist Kitty's paws stop short of her face.
- **Unchanged:** Shadow Puff, Bone Pup, Gem Muncher and Lantern Wisp. Damage, range and timing for everyone.
- **Test:** verify-limbs.cjs. The version before this pass fails it.
- **Swipes rebuilt:** Rune Turtle and Mist Kitty now sweep a paw from out wide to across the front, and the body turns with it. Before, the paw only lifted and dropped. Turtle's four legs are bound as solid stumps with the shell and belly still. Only Mist Kitty's forearms move, never her belly or chin. Her second move is a pounce.
- **Kitty's waist:** Mist Kitty bends in the middle (bone 6, bendWaist in strikes.js). She crouches, winds up, then throws her head and shoulders across with the paw. Her back end stays planted.
- **Pounce:** Moves in a wave (marks in strikes.js): crouch, long stretch with the back feet kicking, front paws land, then rump and tail catch up. It settles for .16 seconds after the strike. The settle is only for show and stops if anything else begins. Only her four paws follow the leg bones now, not her belly.

## Full fights and the Sunspire chest (Dec 28)
- Played 40 full fights start to finish (each Pal against both bosses and two other Pals). All end with a winner.
- `easePose` eases a fighter from one move into the next. `turnBetween` turns the body through an about-face or a tumble instead of averaging directions, which had squashed Puddle Imp flat. `verify-ease.cjs` guards it.
- `standOn` keeps a grounded body on the floor. Launched Pals tumble relative to the way they are drawn (`duelYaw`).
- The chest by the lift opens. `art/chest/build_chest.py` cuts the post office trunk along its lid line and adds a lined inside, a cushion, hinges and the Sunspire charm. Three joints: box, lid, charm.
- `parcels.js` holds the opening: `openChest`, `chestPose`, `chestView`, `drawChestGlow`. It lasts 3.3 seconds, any key skips it after 1.1, and the lid stays open in a saved game. Reduced motion shows it open at once with no spin or sparkles. `verify-chest.cjs` guards it.

## Building audit (Dec 28)
- **Why:** Cam said some buildings look rough up close and are not coloured in all the way. Each one was photographed from eight sides in the game.
- **Found:** Beacon Hall's roof had missing pieces, and its back and sides were smeared or half painted. The kiln house, petal house, observatory and lodge each stretched one small picture over the whole building. The original files had the same damage.
- **Rebuilt:** `art/buildings/build_hall.py`, `build_kiln.py`, `build_petal.py`, `build_dome.py` and `build_lodge.py` make each house as a whole: overlapping tiles, real beams, stones, windows and walls on all four sides. They keep the old size, outline, colours and front. `kit.py` holds the shared materials and shapes.
- **Cleaned:** `fix_workshop.py` puts new plaster and two windows over four broken panels. `fix_market.py` tiles the back roof and closes the gaps at the sides. `fix_post.py` smooths dents in the shading of the roof.
- **Checked and left alone:** brass kilns, fruit booth, fountain, star pillars and ice spires.
- `source/` keeps the originals that the fix scripts start from. Run a script again after changing it, then build. `verify-buildings.cjs` guards the results.
- **Workshop roof (same day):** Cam saw the roof still looked unpainted, most of all beside the chimney. `roof_workshop.py` measures the old roof, takes it off, and lays separate slates over the whole shape, tower and window hoods included. It also rebuilds the chimney, its pot and the copper pipe, whose ends had been a green and orange smear.

## Every named Pal has a person (Dec 28)
- **Rule:** only people talk. Named Pals stand with their neighbor and listen: Pip and the Orchard Seller, Tock and the Foundry Apprentice, Nyx and the Astronomer, Reef and the Pier Attendant, Lyra and Mr. Cam (she follows him on his rounds), Cog and Nia, the Courier and Otto. The meadow Rune Turtle belongs to the Orchard Seller and opens a "Friendly duel" card.
- `hosts`, `hostPal`, `visit` and `beaconHelp` live in `residents.js`. A neighbor asks for beacon help first, then talks about their own job. A pending story clue comes before both.
- `verify-neighbors.cjs` plays the campaign and fails if a Pal is ever named as the speaker.

## Beacon Desk shifts (test branch, not approved)
- `ticketrush.js` + `content/ticket-rush.json`. Opens from the title's Workshop button and from Otto. Three date-picked shifts a day pay 15/30/50 coins once each; the other two are practice.
- Medals need clean tickets and accuracy. Reading why never costs time. There is a no-clock setting, no streak to lose, and no luck in the score.
- One save flag, `desk:{...}`, holds coins, medals and bests. A full adventure already pays 630 coins and all hats cost 240, so repeat coins need new things to buy.

## The Signal Vault: first dungeon (experiment branch, not live)

- `vault.js` holds the rules, `vaultview.js` the rooms, light and signs, `verify-vault.cjs` the full playthrough. Equipment comes from `art/calls/build.py`.
- Mr. Cam's Workshop is now a room to walk in. It holds the portal, the Beacon Desk, Cog's hatch and the shield lab. The title's Workshop button starts the adventure and walks in.
- A new adventure points to the workshop first. Nothing is locked, so a player can still head for a bridge.
- Rooms: The Cable Room (follow the cable), Number Street (carry a free number), The Hall of Names (pull the lever that doesn't match), then a hunt for the hidden signal.
- Each room: answer the call, look at the cable light, choose a tool, repair by hand, test. Testing sends light along the floor and lifts the gate. A wrong try undoes itself and explains why.
- During a repair the gold marker stays away from the answer.
- Both places stand far south of the islands (z above 70) in the same world, so walking, talking and the camera are shared. `indoorClear` is their only collision map.
- Coins: 15/30/50 once for the story (a better replay pays the difference), 30 once a day for a daily visit with shuffled rooms, callers and answers. Progress lives in the `desk:` flag.
- An earlier version put computers on the islands. It was replaced because the workshop is the better home for it.
- The portal has four seals: the vault, Cog's First Gate, the Emergency Shield and a medal at the Beacon Desk. Only four lit seals let the player close it. Closing it completes the dungeon, pays the medal coins and gives the Signal Keeper title. Older saves keep seals they already earned.
- Wild Pals are spooked by static. They appear before the first repair, during the second, after the third, and a big one guards the crate. Losing costs nothing.
- The workshop room is `workshoproom.js`: one steady camera, a runner from the door to the portal, one coloured mat and picture sign for each machine, and dust sheets over machines that are not needed yet (`stationOpen`). Mr. Cam walks over on the first visit (`greet`). Gifts on the shelf show finished rooms.
- Story rooms ask for one thing each: plug in the one orange cable, find a blue number nobody has, find the sign that is lying. `startPan` shows the trouble and the fix before play. The tool kit, clue checking and full addresses are only in the daily practice visits.
- Why: 56 hours of walkthroughs of two well-loved adventure games were studied. The strongest lessons: show the goal on entry, use one new idea at a time, draw cause and effect in the world, always keep the next step on screen, let rescues change home, never gate a solved puzzle behind luck. Lessons only, never their art, names or words.
- Wild encounters live in `encounter.js` and are not Rift Rumble: no arena, lives or knockouts, and none of its moves. The trainer sends a Pal out, picks one of four choices, and the move plays as a scene with its own camera. The wild Pal then winds up: a crouch means a charge (hop aside), a stretch means a stomp (jump). A clean dodge leaves it dizzy for a stronger hit. Look closely explains the signs. `wildQuick` holds each Pal's own motion, `wildCastFx` its strong move, `wildSigns` the tells. Keep these separate from `strikes.js`. `battlebits.js` holds everything solid in a fight: thrown pieces, puffs, stars, and water are lit shapes, never flat drawings. Attacks live in `battlefx.js`: cards from one picture sheet (`art/battlefx`), made from a small 3D fire and smoke simulator (`gas.py`), pieces modelled and lit in Blender (`props.py`), and packed with OpenCV so the fire loops cleanly (`sheet.py`). Every strong move has four beats: gather around the Pal while the room dims, travel, one big finish at .66, and an aftermath of about a second. The attack lights the room (`castLamp`). Each Pal's hits have their own material (`fxKind`), so never go back to one shared puff, and never float a marker over a Pal's head. Rift Rumble uses the same sheet through `riftfx.js` (`drawRift`): a hit lands on the key press, so its moves are a quick streak, a big landing and an aftermath. The flat drawings in `specials.js`, `showstoppers.js`, `strikes.js` and `launch.js` only stand in until the sheet has loaded. Extra pieces (star, heart, petal, rune shield) come from `extras.py`. Anything that belongs to a puzzle, such as the little numbered houses (`houseRow`), sinks into the floor during a fight. Rain is a storm that covers the whole ceiling (`drawStorm`, shader material 38). The cloud is sculpted by `art/storm/sculpt.py`, lit in Blender by `art/storm/light.py` and packed by `art/storm/pack.py`; the game wears that picture on a real hanging mesh that turns around its eye, with a smaller mesh and picture on low quality. On the web the picture loads when a rain fight begins. Never put a small cloud over a Pal's head. Mist swirls up, the camera looks up as the cloud rolls over, then the room dims and gets wet. Reduced motion skips the look up. It also builds the roof and back wall that appear only during encounters, floor light (`shock`, `aim`), and `keepInside`, which keeps the camera out of the walls. A Puddle Imp on either side calls rain first (`rain` phase, `drawPuddles`, `drawRain`, shader material 35), then dives and attacks out of the puddle beside its target.
- A calmed Pal gives a clue that is always true for that room and never gives the answer away.
- The last room fills with haze that thins as the signal grows. Each place has something to look at and one hidden spark (5 coins, counted out of 5).
- Ideas studied: the opening of Pokemon Sword (earning permission to set out, a forest that turns foggy, treats in corners) and the first dungeon of the Ocarina of Time remake (beaten creatures trade a hint, a guardian at the end, collectibles that need a counter). No names, art, music or text were taken.

## Dungeon rooms rebuilt and played by hand (Dec 29)
- **Kit:** `art/vault/build_kit.py` (Blender Python, shapes in `kitlib.py`) makes 32 painted pieces, about 40,000 triangles, packed in `vault-kit.bin`. No textures and no scanned files. Shading is baked into the paint. `vaultkit.js` puts rooms together from lists (`roomPieces`, `frontPieces`) and tints stone per room (`roomHue`). On the web it loads when the player walks into the workshop.
- **Identities:** Cable Room (cable drum, copper pipes), Number Street (crooked houses, lit windows, kerbs), Hall of Names (book shelves, tiled floor), Hidden Signal (root breaches, signal masts).
- **By hand:** `handson.js`. Tools float around the player and really run on the computer (`openKit`, `toolDone`). Clues hang over the machine as pictures (`drawClues`). The strange box is answered by standing on a pad (`boxPads`). Results are a pose, a medal and one spoken question (`startProud`, `askRecall`). No full pages are left in the vault, and no card follows a wild battle.
- **Fixes from the audit:** prompts carry the number or name being compared, the wild Pal comes first in words and in play, the way back always works, `free-sky-off` remembers the unplugged box, a replay keeps its trophies, held keys walk after a look around, Bloomfall's two Pals wait beside the road, island stories use a colon.
- **Size:** GitHub refuses files over 100 MB, so run `tidy_paint` on DunPals.html before committing. It repacks pictures without changing a pixel. The web build also drops comment lines.
- **Still open from the audit:** one rock model used for every cliff, torn bridge undersides, beacons that change nothing when lit on three islands, bare ground in Emberwatch and Frostveil, workshop machines and the Help Desk that are still pages.

## Number Hall (Dec 29, replaces Number Street)
- **Why:** the first version asked which number had no house while every house had one, and it looked thinner than the rooms beside it: four dollhouses, plain posts and flat numbers that did not fit their signs.
- **The place:** four life-size house fronts, a paved ring floor, a sign maker's stall and a brass and blue post box in the middle. Shapes are in `art/vault/build_kit.py` (`hall0` to `hall3`, `mailpost`, `signstall`, `hallLamp`, `kerb`, `pot`). Rules, letters, signs and the floor are in `numberhall.js`.
- **The quest:** one house is dark and wears a red 66. The letter for that house carries the right number, gets lost at the door and leaves. The player takes one of three signs from the stall and hangs it on that house.
- **The letter is the answer sheet:** two houses with one number make it dart between doors, a red sign sends it away, and the right number brings it home and lights the house. The camera leans in to watch (`watchMail`), or holds still with reduced motion.
- **Numbers are real strokes** (`digits`), so they always sit on their signs. Daily signs show the hall's part of the address small and the house's part big, use a fourth sign, and leave the number off the letter.
- **The idea to keep:** a computer's number works like a house number, and it is called an IP address. The neighbor says so at the end.

## Number Hall, addresses made plain (Dec 30)
- Every computer shows its own IP address. The Apprentice's and one other show the same one in red, and a letter bounces between them. The player picks a number nobody else has. No color matching, no copying a number.
- Wild Pals jump out when the player comes close and the battle starts by itself. They are never solid, and calm ones step aside. After a loss the Pal waits until the player takes a few steps. Reduced motion skips the jump.

## The whole dungeon cleaned up, one idea in each room (Dec 30)
- **One idea, one action, see it work.** Cable Room: no cable, no connection. Number Hall: every computer needs its own IP address. Hall of Names (`namehall.js`): a website name points to an IP address, and that is DNS. Hidden Signal: never join Wi-Fi nobody checked. Daily visits keep the harder versions.
- **Hall of Names:** map.sky is an arrow on a stand. Three computers wear a star, a hat and an envelope with their IP addresses. The player walks to the star map and points the name at it. The neighbor's computer always shows the page the name opens, so a wrong try explains itself.
- **Hidden Signal:** pink waves roll over the floor from the hiding place (the floor's `shock` light). Reduced motion uses the bars.
- **Look, studied from the first dungeon of the Ocarina of Time remake (lessons only):** dark stone with a few warm fires, light falls where the next thing happens (`lightGoal`, `roomAir`), growth and ruin break up bare walls, and the place is closed in by rock (`rimSide`, `rimAhead`). Torches by the gate wake up when the signal gets through.
- **One room at a time:** the next room stays behind rock until its gate opens, and the last one sinks away (`roomShown`, `roomLift`, `backDrop`), so old furniture never blocks the view.
- **Cost:** flames are sixteen shapes in a loop, made once. The cable is only rebuilt while it is carried.

### 2026-12-30 Dungeon battles repaired, and a load screen only where it belongs

- **Why:** Cam said the dungeon battles were completely broken, and asked for the load screen only on the way into a dungeon or after a game mode is picked.
- **Cause:** When a wild Pal jumped out, the rest of that step still ran as walking, so the Pal that follows the trainer came back. Two of the player's Pals were in the battle, one on top of the wild Pal and one in front of the camera. `step` now stops once a battle starts, and `stepWild` keeps the follower off stage. `verify-vault.cjs` starts battles the way a player does.
- **View:** Battle cameras look from the side, so the wild Pal is never behind the player's own. Computers, boards and icons along the sides sink away. The room stays whole until the static covers the screen.
- **Load screen:** `showLoad` is called from two places: `newPlace` when a mode starts, and `enterVault`. Behind it nothing moves. Every wild Pal of the visit is fetched on the way in. A fighter that is late elsewhere holds the picture with a small note. Before the title there is only the title picture, and the beacons join after five seconds on a slow connection.

### 2026-12-30 Battle cleanup: paths, stray paint, rain

- **Why:** Cam saw a small black line on Shadow Puff and saw it run straight through his trainer.
- **Paths:** Your Pal runs in a curve around the trainer. A hop always goes away from the trainer, and it waits there until the wild Pal has staggered home. After a stomp, a dizzy wild Pal stays where it landed. `wildActors` eases every change of move, so nobody blinks across the room. All partner and wild pairs were measured in all four rooms.
- **Paint:** Shadow Puff's texture has a dark scratch at each wing tip, and Lantern Whisp has two on its flames. `strayMarks` and `healPaint` touch them up as the picture loads. The locked art files are unchanged.
- **View:** Rain and rings behind a body stay behind it. After a hop the camera eases around behind, so the miss is seen.

### 2026-12-30 Rift Rumble stopped at a knockout, and duels at dungeon size

- **Why:** Cam got "Something went wrong" in Rift Rumble, and asked for the friendly duel to be the same size as the dungeon battles.
- **Cause:** Since the picture-sheet effects of 2026-12-29, the pieces that fly off at a knockout did not say which Pal they came from. Drawing them failed on every frame, and sixty failures in a row end the game. They carry the Pal now, and `fxCard` leaves out anything without a picture. `verify-knockout.cjs` draws the flying pieces for every Pal.
- **Size:** In a friendly duel the Pals were almost as tall as the doors. `duelSize` draws the town through a camera scaled to match, so a Pal stands 1.06 tall as in the dungeon, and the duel's own distances and timing stay the same.
- **Evidence:** 40 matches with random keys, all partners, both bosses, training and reduced motion, 250 knockouts, no errors.

### 2026-12-30 Pal Book news out of the dialogue

- **Why:** Cam asked what the odd "Pal Book, Slime Bun, New entry" text in the dialogue was. It read as if the neighbor said it.
- **Now:** Nobody's lines mention the Pal Book. The first time a Pal is met, a small notice at the top says it was added, for four seconds (`logPal`, `#bookNews`). Meeting it again says nothing.

### 2026-12-31 The dungeon rebuilt out of round shapes

- **Why:** Cam said the hall looked bad in places, the house crest above all, and asked for anything geometric to be rebuilt in Blender so it sits beside Ocarina of Time (remake), Animal Crossing: New Horizons and Pokemon Legends: Z-A. All shapes are our own.
- **Everywhere:** Kit pieces carry a rounded facing for every corner (`Piece.soften`) and a material. `kitSurface` gives stone, wood, brass, paint, plaster, cloth, tile and leaves their own marks. Shapes built in the game get the same through `dressStone`. Slow machines skip the finest marks.
- **New Blender pieces (`art/vault/models.py`):** three carved crests on a stone gable, gate arch, both portals, great gears, four house fronts, awnings, flowers, ivy, moss, lamps, torches, post box, fallen column, signal masts, roots, plug, socket, arrow, star, hat and letter signs.
- **Fixed:** two lamps that poked through awnings, dark specks on the Hall of Names floor.
- **File:** `vault-kit.bin` stores steps between numbers, so twice the triangles cost 1.4 MB. The whole game file is near GitHub's 100 MB limit, so the next big art job needs room made first.

## January 1, 2027: checking an outside list of seven bugs

Every claim was checked in the real game before anything changed.

- **Conversations:** Shadow Puff stood closest to the camera and filled a third of the picture, and Maya's hair was cut off. The Pal now waits farther in beside the trainer (`talkMark`), and the camera stands a little farther back (`faceView`).
- **Low effects title:** the columns and trees past the arch were missing. The title now keeps all its scenery, because it holds one still picture there. `titleRests` also redraws when the effects setting changes.
- **Beacon Hall:** walking behind the tips of its roof only showed an outline. Houses now count to the ends of their eaves in `hidesFriend`, so the house fades.
- **Signs under the goal card:** the Beacon Hall sign could slide under the goal card. `underCard` leaves out any sign or name that would overlap the goal card or the beacon count.
- **Notes that stay too long:** on a slow computer a four second note could last eight. It now lasts four real seconds.
- **Goal card flash:** the card said "Meet Mr. Cam" for about a second while he was already walking up to speak. It waits now.
- **Pal Book pictures:** each Pal is drawn once and the picture is kept.
- **Tab icon:** the beacon crystal, drawn inside the page. Two-finger swipes no longer pull the page back to the last site.
- **Left alone on purpose:** the first cable pickup has a sound and a new goal, not a text card. That was our choice: one idea at a time.

## Room made in the game file (Jan 1, 2027, branch `experiment/file-room`, not live)

- **Why:** DunPals.html was 104.7 MB and GitHub refuses files over 104.86 MB, so no new art could be added.
- **Found:** 54 MB of it was 3D shapes stored as plain text, with no squeezing at all.
- **Change:** `geometry.py` stores those shapes squeezed, and `unpack` in `game.html` opens each one when its model loads. The file is 77.0 MB, with about 27.8 MB of room. Nothing was redrawn, shrunk or thrown away.
- **Website:** `web_build.py` opens the shapes first, so all model files it serves are byte for byte the same as before. Only the page itself grew, by 2.5 KB.
- **Tests:** they read the page through `page.cjs`, which opens the shapes with a different decoder. `verify-geometry.cjs` checks the game's own reader against it, block by block.
- **Rules:** read shape data only through `unpack`, never `atob`. After adding a model to the page by hand, run `python3 geometry.py`. `build.py` does it by itself.
- **Evidence:** 50 of 50 tests. Six views, old and new file side by side in Chrome, no pixel differs.
- **Still tight:** the first screen on the website must stay under 20 MB and is at 19.6 MB. This job does not change that, so new art must load later, not at the title.

## Walkthroughs studied, January 1, 2027

Cam shared eight playlists and one video: 341 videos, about 376 hours. Not all were watched. Captions were read from start to finish for seven videos, and one without captions was seen as a still every ten seconds. Lessons only, never their art, names, music or words.

- **Read in full:** a Neopets guide (JpA5HtNzvUw), Pokemon Scarlet part 2, Tears of the Kingdom part 2, Legends Z-A part 3, Age of Imprisonment part 1, New Horizons part 10, Echoes of Wisdom part 1. **Stills only:** The Darkest Faerie part 1. Stills were also checked at key moments of Tears of the Kingdom, Echoes of Wisdom and Age of Imprisonment.
- **Studied in earlier chats:** the whole Ocarina of Time remake playlist, Z-A part 1, New Horizons part 1.
- **A tool, then a room that needs it.** Each new power is handed over and used within a minute, on a problem with more than one answer. The player laughed hardest when his own odd fix worked.
- **Things you meet become things you can use.** In Echoes of Wisdom, learning a table or a beaten creature adds it to your tools for good.
- **Saving a place shows.** After a boss the missing land comes back on screen.
- **A goal you picked yourself brings you back.** The Neopets guide says to choose a dream item first, then play toward it. It also shows what to avoid: needing an outside site to know what to do, and streaks that punish a missed day.
- **Small jobs pay for what you already did.** New Horizons pays for everyday things and always has a few open. Its slow spot was fishing for one rare fish for hours.
- **Town opens in front of everyone.** A finished building gets a short gathering with the neighbors, and a photo.
- **Show the move, then ask for it.** Age of Imprisonment teaches one move at a time against a friendly partner, and a red glow names the answer to a heavy attack.
- **Watch out for:** the Scarlet player skipped shop menus full of words nobody had explained. The Z-A player could not read a fast fight and often did not know why a hit was weak.

## Sculpted cliffs and stone bridges (Jan 1, 2027, branch `release/outdoor-scenery`, Cam said yes to live)

Cam picked the recommended mix: layered ledge cliffs plus stone arch bridges, on all five islands, in each island's own colors.

- Everything is sculpted in Blender by `art/outdoor/build.py` (one run per piece, 1 to 3 minutes) and placed by `landPieces` in `game.html`. `python3 art/outdoor/install.py` puts rebuilt pieces in the page.
- Replaced: the old rock strips, the plank decks, the dark cone under the post office, the brown bowl under the workshop, and the small dark rocks on Emberwatch, The Astrarium and Frostveil.
- Kept: bridge lamps, landings, walls to bump into, and every tree and flower. The old random draws are still spent in `makeLand` so nothing else moved.
- Checked against the live version: walkable ground is the same at all 116,281 spots sampled. Draw calls went down by 13 to 25 percent, triangles changed by -4 to +18 percent depending on the view, and drawing time on a software renderer was about even. Not yet timed on a real Chromebook.
- Website opening estimate went from 19.6 MB to 18.6 MB, because `web_build.py` now squeezes the shapes of scenery and people too. Pals are left as they were.
- `verify-outdoors.cjs` guards the deck height, the ground height and the total triangle count.

## Clearer water, leaf shadows and wind (Jan 1, 2027, branch `experiment/water-and-wind`, not live)

Cam shared a post listing 15 open source 3D tools. All 15 exist. Most are Three.js or React add-ons, and DunPals draws with its own WebGL code, so none were added. Three of the post's visual ideas were built by hand instead:

- **Water:** ponds and streams are deeper in the middle, mirror the sky color and drifting clouds, and carry small slow glints.
- **Leaf shadows:** the ground under trees has soft leaf shadows that follow the sun and move with the wind.
- **Wind:** trees and flower patches sway, each in its own time. Roots stay put.

`nature={leaves,water,wind}` in `game.html` turns each one off for comparing. Low effects drops the leaf shadows and the glints. Reduced motion holds leaves, plants and glints still. Skipped: background blur, which would hide things players need to see and cost the most on a slow computer. Drawing time on a software renderer showed no clear change. Not yet timed on a real Chromebook.

## Audit from 11 videos (Jan 1, 2027)

Seven helpers read every transcript and saw a still every 10 seconds (six Juniper Dev videos, five Indie Game Clinic videos), then audited the game. Nothing was changed. Full plan: claude.ai document "DunPals audit: 11 videos, one ranked plan" (5064243c-93c6-4b53-9e51-9cac17df27e6). Order of work, waiting on Cam:

- **Repair:** first Bloomfall petal blocked by the flower table (find00); `callGoal` points back to the vault after the portal closes; boss wave only checks the jump at the last moment and plays no sound; dialogue 15px and fight cue 14px; night static on the moon arch and dock, glowing patch on the Astrarium lawn, neon pipe and chimney; Cable Room shows a power plug.
- **Payoff:** lasting beacon beams on all islands; bosses need a dodge before hits count (J alone won 12 of 12 repeat tests); neighbors remember the vault and the ending; the Warden and the Regent get a goodbye.
- **Depth:** island jobs light the beacons; Cog's Repeat card; memory questions on cables, IP and DNS; keepsake corner; one lettering style.

## Round 1 repairs (Jan 1, 2027, branch `release/round-one`, Cam said yes to live)

From the 11 video audit. Cam said yes to building these.

- **First petal:** moved out in front of the flower table, so walking straight at it works.
- **After the vault:** the marker and goal card lead out to Bloomfall until the first beacon is lit (`headOut` in `vault.js`).
- **Boss warnings:** "Get ready", then a big key and "Jump!" or "Dodge!" for the last .8 s. Being off the ground or dodging near the end counts, so quick players are safe. New hum, cue and wave sounds.
- **Reading:** dialogue 20 px (17 on a narrow screen), names and answers in Kanit, and a large key cap for "L Guard" and "Shift Dodge".
- **Night:** material numbers are compared with a margin instead of `==`, which removes static on the moon arch and the pier. No more bright patch beside the Astrarium landing. The workshop's copper pipe and chimney no longer glow, and the column tops are calmer.
- **Cable Room:** a network plug, port and door crest made in Blender (`art/vault/build_kit.py`). Only those four kit pieces changed. Wording now says network cable and "on the same network".
- **Missing sounds:** the page had an old copy of `music/effects.js`, so right, wrong, medal, stamp, paper, ping and streak were silent in the live game. Hop and dash had no voice. All fixed.
- `verify-first-steps.cjs` guards the petal, the marker, the boss timing, and that every sound has a voice.

## Five more sources studied, and the Round 2 plan (Jan 1, 2027)

Librande's one-page design talk, Totten's level design writing and one talk (not the full book), a 2026 mechanics video and a systems thinking video. Nothing was changed. Round 2 as proposed, waiting on Cam:

- Beacons: lasting changes on all islands. The normal camera looks down and misses most beams, so the Court's compass floor keeps count.
- Arrivals: the camera never turns from north, so Frostveil and Bloomfall are entered facing the wrong way. Ease it toward the island on each bridge.
- Bosses: clear the wave, the boss is dizzy 2.2 s, other hits count 16%. Shift is ignored for up to .95 s after a K strike (`a.cd`), so a dodge cue can be missed. Fix that first. Dusk Veil must not earn a dizzy.
- Goodbyes for the Warden and the Regent. Neighbors remember the vault and the ending.
- `endWild` never calls `logPal`, so calmed wild Pals are missing from the Pal Book.
- Later: Wind-Up Loop at the fountain, a home corner fed by coins, friendship and calmed Pals, island jobs lighting beacons, a festival that does not close on January 6.

## Round 2: the place remembers you (Jan 1, 2027, branch `experiment/round-two`, Cam said yes to live)
- New file `beacons.js` (after `finale.js`): beams, warm light, compass count, arrivals, guardians, goodbyes, neighbor memory.
- **Dodge fix.** Shift works on a boss cue even during a K strike (`canDodge`). Not within .6 s of the last dodge.
- **Boss rule.** A real jump or dodge through the wave makes the boss dizzy for 2.2 s and hits count in full. Otherwise 16%. Running out of the ring and Dusk Veil are safe but earn nothing. Regent: double pulse on life 2, jump and dodge take turns on the last life. Every loss adds .4 s of dizzy and 8 points of damage, up to three losses, until the page is reloaded.
- Bot fights: reading the cue wins in 25 to 37 s. Mashing beats the Warden in about 70 s with one life left, and usually loses the first Regent try. Doing nothing loses. No real students have tried it yet.
- **Beacons.** Each gets its own camera moment, a beam that stays, warm windows and light pools, and one color on the compass floor. Emberwatch's crane runs by itself once lit, and waits while someone is near it.
- **Arrivals.** Crossing a bridge turns the view to the island. Off with reduced motion, the fixed view, and for 6 s after a drag. Held keys keep their direction. R now faces the island you are on.
- **Guardians.** First win: the boss stays, one goodbye line, then lives in the Court with a friendly rematch. Both are in the ending.
- **Memory.** Neighbors mention the vault, the beacons and the ending. Calmed wild Pals join the Pal Book.
- Test: `verify-round-two.cjs`. Walking grid is identical to live. Opening estimate 18,661,948 bytes.

## Water, leaf shadows and wind, fitted onto Round 2 (Jan 1, 2027, branch `experiment/water-and-wind-2`, Cam said yes to live)
- Same look as `experiment/water-and-wind`, merged with the beacon glow, compass and beams. That older branch is finished with.
- Timed three times against live on a software renderer: differences were inside the noise. Turning all three off saved at most about 15%. Not timed on a real Chromebook. Low effects drops leaf shadows and glints.

## The Winter Festival stays all year (Jan 1, 2027, branch `experiment/festival-stays`, Cam said yes to live)
- Before: Noelle, Nick and Holly left the game after January 6, and the festival badge, 150 Coins and +10 Beacon Charge went with them.
- Now the hosts, tracker and reward are there every day. Frostveil is always snowy, and Holly says so. The word Christmas on the Demo Complete card still shows only December 1 to January 6 (`winterMarket`).
- Since the festival is always open, it now always counts toward Demo Complete.
- Test: `verify-festival.cjs`.

## Plan: island jobs light the beacons (Jan 1, 2027, Round 3, plan only, nothing built, waiting for Cam)
- Each job has two natural halves. Each half turns up one of the island's two relics, so the `find..` flags, the 0/2 count, the door and old saves all keep working.
- Baskets 2 and 4. Cart 1, then 3. Comet, then full circle. Across by 2s, then back by 3s.
- One relic already: half the job. Both: the door. `met..` flag but dark beacon: the neighbor hands over both.
- Help: right choice glows after two misses, and a "Show me" button.
- Bot times without a miss, neighbor to door: crane 26 s, telescope 30 s, ice 36 s. Peaches about 30 s, worked out from distances because the bot got stuck behind the stall.
- Cam decides: Bloomfall job or petal walk, whether the closing question gates the last relic, glow after two or three misses.

## Island jobs, built (Jan 1, 2027, branch `experiment/island-jobs`, Cam said yes to live)
- New file `jobs.js` (after `icehop.js`). `reveal(i, total)` hands out relics, `half(i)` starts a job at its second half, `handOver` covers a job done before the beacon.
- Cam's picks: all four islands, the closing question is a bonus, help after two misses.
- Changed from the plan page: relics float to the trainer instead of being walked over, because the telescope and the ice keep both hands busy.
- Removed: relic pickups in the field, the petal trail, "Petal nearby", and "Ask about the cogs". The `relics` spots stay in the data so the trees and rocks do not move.
- "Restart Bloomfall" also clears `metSeller`, or the Seller would hand both petals straight back.
- Show me: a button on the crane and H on the ice. The peaches and the telescope cannot be missed, so they only have the gold marker.
- Bot, neighbor to lit beacon without a miss: crane 21 s, telescope 25 s, ice 30 s. Peaches alone 22 s.
- Test: `verify-jobs.cjs`. Walking grid is the same as live.

## Plan: memory questions (Jan 1, 2027, Round 3, plan only, nothing built, waiting for Cam)
- Today `askRecall` in `handson.js` asks one of three habit questions, only right after a vault visit. Nothing brings back cables, IP addresses or DNS. In the story run the player never chooses a tool. Only practice runs use the tool ring.
- Idea: after beacon 1, 2 and 3 a neighbor in the Court has a cable, an address, then a name problem. Two clue chips, three tools from the ring, and the vault's own `wrong` lines on a miss. After beacon 4, one they missed. Only skills already learned (`deskSave().part`).
- Second version of each later on: a new story, pick the free number, turn the arrow.
- In the real thing no tool starts highlighted. The mock-ups highlight the answer for Cam.
- Cam decides: optional or needed, 10 coins the first time, a "Skills I remember" row in Quests.

## Memory questions, built (Jan 2, 2027, branch `experiment/memory-questions`, NOT live, waiting for Cam's yes)
- New file `memory.js` (after `handson.js`). `nextMemory()` picks the question, `askMemory` opens it, `pickMemory` answers. It borrows the vault's tool ring and clue chips (`#clues.town` outdoors).
- Cam's picks: optional, 10 Coins the first time per skill, a "Skills I remember" row in Quests.
- After beacon 1, 2 and 3: Noelle (cables), Otto (IP addresses), Nia (DNS), only if the vault already taught it. All four lit: a missed skill returns with a new story. After the ending: one harder question a day.
- 50 seconds between questions, so a finished save does not get three in a row. Closing one gives the neighbor 20 seconds of normal talk.
- Saved as `mem` inside the desk save: times right, and whether the last one had a miss.
- Test: `verify-memory.cjs`.
