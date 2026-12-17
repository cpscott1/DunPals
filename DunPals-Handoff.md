# DunPals — Project Handoff

Copy everything below into the new project so we can continue development without starting over.

---

## 1. Project Overview

**Game name:** DunPals – Rift Rumble  
**Company:** Between Two Divs, LLC  
**Platform:** Browser-based 3D game, with future Roblox integration  
**Development stage:** Playable prototype undergoing visual, animation and gameplay improvements.

DunPals is an open-world creature adventure game that combines exploration, creature companionship, real-time battles, storytelling and interactive coding education.

The goal is to create a polished, commercially viable game that children and teenagers genuinely enjoy while learning programming concepts through gameplay.

### Design inspiration

- Pokémon Legends: Z-A
- Pokémon Scarlet and Violet
- Animal Crossing
- The Legend of Zelda
- Super Smash Bros.
- Modern adventure games released in 2025–2026

Maintain an original visual identity. Avoid generic AI-generated environments, overly childish music and obvious geometric placeholders.

---

## 2. Project Location and Setup

### Main project folder

```text
/Users/cameronperry/DunPals
```

The project was moved out of Downloads into its own dedicated folder.

**IMPORTANT:** Open this folder as the new project's writable workspace.

### Run the game

```bash
cd ~/DunPals
zsh Play-DunPals.command
```

### Local game URL

[http://127.0.0.1:8765/DunPals.html](http://127.0.0.1:8765/DunPals.html)

### Rebuild the game

```bash
cd ~/DunPals
python3 build.py
```

### Start the server manually

```bash
python3 music/serve.py
```

### GitHub

- Private GitHub repository.
- Last observed branch was `integration/first-light`.
- Previous branch was `feature/ui-redesign`.
- Check Git status and remote synchronization before making major changes.
- Preserve existing uncommitted work.

### Development tools

- JavaScript
- HTML and CSS
- WebGL
- Python
- Blender
- Meshy AI and Meshy MCP
- Google Gemini Lyria API
- GitHub
- Roblox Studio MCP for future integration

---

## 3. Important Project Files

| File or folder | Purpose |
|---|---|
| `DunPals.html` | Compiled playable game |
| `game.html` | Main game engine and rendering |
| `build.py` | Compiles game and assets |
| `interface.js` | UI, progression and player interactions |
| `interface.html` | Interface structure |
| `interface.css` | Interface styling |
| `residents.js` | Human NPC and trainer animations |
| `workshop.js` | Mr. Cam's interactive classroom |
| `rig_residents.py` | Human character rigging |
| `trainer_hands.py` | Trainer hand geometry and finger rigging |
| `trainers/` | Original trainer models and references |
| `trainers/rigged/` | Rigged trainer GLB models |
| `models/` | DunPal models |
| `art/maya/` | Maya's Blender cleanup files |
| `audio/mp3/` | Generated soundtrack |
| `music/score.js` | Adaptive music logic |
| `music/effects.js` | Sound effects |
| `music/dunpals_audio_manager.js` | Audio playback and mixing |
| `music/lyria.py` | Lyria music generation |
| `music/serve.py` | Local game server |
| `Menu-Auditions.html` | Music comparison player |

Always edit the source files and rebuild the game. Avoid making changes exclusively to the compiled HTML.

---

# 4. What We Have Built

## Character selection

Six playable human trainers have been modeled using Meshy.

| Trainer | Status |
|---|---|
| Maya | Modeled, rigged, hand cleanup partially completed |
| Hana | Modeled, rigged, improved walking and running |
| Kai | Modeled and rigged |
| Leo | Modeled and rigged |
| Sora | Modeled and rigged |
| Zuri | Modeled and rigged |

Implemented features include:

- Trainer selection screen.
- Animated character previews.
- Trainer-specific selection gestures.
- Saved trainer selection.
- Human-scale adjustments.
- Walking and running animations.
- Finger joint improvements.
- Original character turnaround references.

### Character modeling targets

- Preserve original character designs.
- Maintain consistent proportions across trainers.
- Approximately 5,000–8,000 triangles where practical.
- Optimized textures.
- Proper skeletal animation.
- Chromebook-friendly performance.
- Clean GLB exports.
- Natural hands with individually modeled fingers.

These are optimization targets. The current models have not all been verified against them.

---

## DunPal companions

The game contains ten playable companions.

- Shadow Puff
- Bone Pup
- Cog Critter
- Run Turtle
- Fluffel Golem
- Gem Muncher
- Lantern Whisp
- Mist Kitty
- Puddle Imp
- Slime Bun

### Important story rule

**Cuddle Crown is a Dungeon Lord and a later boss. He must never appear as a selectable starter companion.**

Implemented features include:

- Companion selection.
- Companion previews.
- Individual special move effects.
- Unique attack sounds.
- Battle abilities.
- Companion following.
- Character-specific animation improvements.
- Cog Critter's windup key.
- Shadow Puff's wing adjustments.

---

## Open-world environments

Five major areas have been developed.

| Region | Theme |
|---|---|
| Sunspire Court | Central fantasy town and starting hub |
| Bloomfall | Magical woodland and flowers |
| Emberwatch | Volcanic and industrial environment |
| Frostveil | Snow, ice and frozen landscapes |
| Astrarium | Celestial and mysterious environment |

### Environment improvements already made

- Meshy-generated architectural assets.
- Ornate Beacon Hall.
- Detailed roof shingles and chimney repairs.
- Carved timber and brass architectural accents.
- Sunspire fountain.
- Four regional bridges.
- Vegetation collections.
- Market stands.
- Environmental landmarks.
- Improved lava.
- Terrain decorations.
- Collision detection.
- Bridge traversal fixes.
- Day and night cycles.
- Weather effects.
- Water shader improvements.
- Waterfall and spring connections.
- Fountain foam, reflections and lighting.
- Environmental sound effects.

Some areas still require visual quality improvements.

---

## Adventure and progression

The opening adventure includes:

- Guided introduction.
- Trainer selection.
- Mr. Cam helping players obtain their first Pal.
- Companion selection.
- Adventure mode.
- Quest tracking.
- NPC dialogue.
- Environmental clues.
- Collectibles.
- Regional restoration.
- Four beacon objectives.
- Boss encounters.
- Persistent player progression.

### Bloomfall

The first major adventure includes:

- Pip's storyline.
- Petal collection quest.
- Nearby collectible indicators.
- Environmental clues.
- Exploration choices.
- Interactive restoration.
- Quest journal.
- Animated environmental assets.

### Rewards

- Collectible items.
- Quest completion rewards.
- Sunspire treasure chest.
- Starting battle charge bonuses.
- Emergency shield from coding lessons.

---

## Battle system

Implemented features include:

- Real-time combat.
- Basic attacks.
- Special attacks.
- Ultimate abilities.
- Guarding.
- Dodging.
- Double jumping.
- Health and damage.
- Opponent defeat.
- Knockout banners.
- Rematches.
- Boss battles.
- Unique visual effects for individual Pals.

### Current controls

| Key | Action |
|---|---|
| WASD | Move |
| Shift, held | Run |
| Shift, tapped | Dodge |
| C | Slow walk |
| Space | Double jump |
| E | Interact |
| J | Basic attack |
| K | Special attack |
| L | Guard |
| U | Ultimate |
| Q | Quest journal |
| M | Face workshop |
| Esc | Pause |

---

# 5. Mr. Cam's Clockwork Workshop

This is one of the most important educational features of DunPals.

Mr. Cam teaches players coding concepts through interactive challenges involving Cog Critter.

### Already implemented

- Meshy-generated workshop building.
- Mr. Cam human NPC.
- Interactive classroom.
- Tutorial introduction.
- Coding challenges.
- Demonstrations.
- Prediction exercises.
- Debugging exercises.
- Sequence tracing.
- Saved lesson progress.
- Rewards usable outside the classroom.
- Emergency shield battle ability.

### Educational direction

Players should learn programming through meaningful game mechanics.

Future concepts include:

- Sequencing.
- Variables.
- Conditional statements.
- Loops.
- Functions.
- Debugging.
- Algorithms.
- Problem-solving.

Every major coding lesson should unlock something useful during exploration or combat.

Avoid making the workshop feel like traditional homework.

---

# 6. Music and Audio

The soundtrack was generated using Google's Gemini Lyria API.

### Current music direction

We researched Pokémon Legends: Z-A and decided to move toward a more mature cinematic and jazz-influenced soundtrack.

Avoid excessive:

- Music boxes.
- Bouncy marimbas.
- Nursery-style melodies.
- Repetitive children's music.

### Main menu music

**Beyond the Rift** is the selected main menu theme.

It features cinematic strings, piano and emotional orchestral arrangements.

Additional themes generated:

- Sunspire After Hours — jazz and saxophone.
- The Last Beacon — orchestral adventure.

These remain available for future use.

### Adaptive exploration music

Inspired by research into Ghost of Yōtei and Death Stranding 2.

| Event | Music behavior |
|---|---|
| Entering a region | Approximately 18 seconds |
| Discovering an important item | Approximately 8 seconds |
| Completing a quest | Approximately 14 seconds |
| Regular exploration | Environmental ambience |
| Battles | Continuous battle music |

### Environmental audio

- Wind.
- Water.
- Fountain sounds.
- Birds.
- Rustling foliage.
- Rain.
- Nighttime insects.
- Volcanic bubbling.
- Mountain gusts.

### Audio improvements completed

- Independent volume controls.
- Footsteps muted by default.
- Reduced exploration music levels.
- Discovery sounds.
- Chest opening sounds.
- Quest completion sounds.
- Unique special attack sounds.
- Main menu loop repair.
- Nine additional music loop adjustments.
- Automated audio verification.

Keep API keys out of source control. Use the existing secure Terminal prompt for Lyria generation.

---

# 7. Current Priority — Trainer Animation Repair

**This is exactly where we left off.**

## Problem

Maya and several other trainers have unnatural walking animations during Adventure mode.

Maya appears to be waving while walking. Her other arm appears locked against her hip.

Some other trainers also have an arm fixed to their clothing, hip or backpack strap.

### Root causes identified

- Original Meshy models contain posed arms.
- Maya's raised hand is part of her underlying model's resting pose.
- The current animation code intentionally anchors one arm to prevent mesh stretching.
- Existing bone weights may cause clothing and body distortion when moving the anchored arm.
- Selection poses and Adventure locomotion need separate handling.

### Work already attempted

- Blender hand reconstruction.
- Individual finger joints.
- Improved thumbs.
- Wrist adjustments.
- Shoulder and elbow rotation.
- Walking speed adjustments.
- Hana-specific foot planting.
- Opposing arm swing calculations.
- Adventure-specific animation prototype.

### Unfinished prototype location

```text
/Users/cameronperry/Downloads/meshy-roblox-mcp/DunPals-Walk/
```

Important prototype files:

- `arms.js`
- `patch.py`
- `check.cjs`
- `inspect.cjs`

The prototype demonstrated movement in both wrists, but visual inspection showed remaining deformation and hand-position issues.

**The prototype has not been permanently installed into the main game.** Review it before applying anything.

The previous chat had read-only access to the relocated game folder, which is why we are starting a new project.

---

# 8. What We Need to Do Next

## Phase 1 — Finish trainer quality overhaul

**Highest priority.**

- [ ] Inspect Maya's actual model in Blender.
- [ ] Inspect the other five trainers.
- [ ] Remove the permanent waving pose during Adventure.
- [ ] Make both arms swing naturally.
- [ ] Separate hands from hips and clothing where necessary.
- [ ] Fix shoulder, elbow and wrist deformation.
- [ ] Repair bone weights.
- [ ] Improve hand thickness and thumb placement.
- [ ] Create clean idle, walk and run animations.
- [ ] Preserve trainer selection gestures.
- [ ] Verify movement from front, side and rear cameras.
- [ ] Test transitions between standing, walking and running.
- [ ] Verify no foot sliding.
- [ ] Confirm improvements in the actual browser game.

### Meshy authorization

The user is comfortable using Meshy credits for improved trainer models when necessary.

If the existing posed geometry cannot be repaired properly, generate replacement models using the original character references.

Replacement models should use:

- Neutral A-pose.
- Both arms separated from the torso.
- Empty hands.
- Relaxed fingers.
- Clear shoulder separation.
- Consistent character proportions.
- Identical hairstyles, clothing, colors and facial identity.
- No hand resting on hip.
- No waving pose.
- No hands fused to accessories.

Start with Maya and verify her quality before regenerating the remaining trainers.

Use Meshy and Blender together where appropriate.

---

## Phase 2 — Animation and movement polish

- [ ] Natural acceleration and deceleration.
- [ ] Smooth directional turning.
- [ ] Proper animation blending.
- [ ] Idle breathing and subtle character movement.
- [ ] Natural jumping and landing.
- [ ] Companion movement improvements.
- [ ] Camera smoothing.
- [ ] Companion interaction animations.
- [ ] Improved NPC conversation gestures.
- [ ] Consistent character scale.

Research Pokémon Legends: Z-A and other 2025–2026 games for current movement design references.

---

## Phase 3 — Improve gameplay and exploration

- [ ] Make each region feel like a unique adventure.
- [ ] Create more meaningful side quests.
- [ ] Add hidden treasures.
- [ ] Add environmental puzzles.
- [ ] Expand interactive NPC conversations.
- [ ] Add character relationships.
- [ ] Improve rewards and progression.
- [ ] Create region-specific encounters.
- [ ] Introduce more reasons to revisit restored regions.
- [ ] Expand the Dungeon Lord storyline.
- [ ] Improve companion bonding.

---

## Phase 4 — Environment quality overhaul

- [ ] Audit all remaining geometric placeholders.
- [ ] Replace low-quality scenery using Meshy.
- [ ] Improve terrain transitions.
- [ ] Improve grass and vegetation variation.
- [ ] Add environmental movement.
- [ ] Improve water and lava where necessary.
- [ ] Improve architectural consistency.
- [ ] Add building interiors.
- [ ] Improve lighting and shadows.
- [ ] Review collision boundaries.
- [ ] Make each region visually recognizable.

---

## Phase 5 — Battle system improvements

- [ ] Improve attack animations.
- [ ] Improve enemy AI.
- [ ] Add more responsive hit reactions.
- [ ] Improve special ability previews.
- [ ] Add battle introductions.
- [ ] Improve victory and defeat sequences.
- [ ] Add tactical companion abilities.
- [ ] Expand boss mechanics.
- [ ] Connect coding rewards to combat strategy.
- [ ] Improve battle balance.

---

## Phase 6 — Expand the coding classroom

- [ ] Add more lessons with Mr. Cam.
- [ ] Add visual programming challenges.
- [ ] Introduce beginner-friendly text coding.
- [ ] Add collectible coding upgrades.
- [ ] Add unlockable combat abilities.
- [ ] Create lesson-specific rewards.
- [ ] Add progressively harder challenges.
- [ ] Connect classroom lessons to regional quests.

---

## Phase 7 — Soundtrack and audio improvements

- [ ] Replace remaining overly childish music.
- [ ] Experiment with Sunspire After Hours for evening exploration.
- [ ] Use The Last Beacon for major story moments.
- [ ] Generate longer musical arrangements.
- [ ] Improve dynamic battle transitions.
- [ ] Add higher-quality environmental recordings where useful.
- [ ] Add character-specific interaction sounds.
- [ ] Test all music during actual gameplay.

---

## Phase 8 — Performance and release preparation

- [ ] Optimize GLB model sizes.
- [ ] Reduce unnecessary polygon counts.
- [ ] Compress textures.
- [ ] Implement progressive asset loading.
- [ ] Reduce initial loading time.
- [ ] Test Chromebook performance.
- [ ] Test different screen resolutions.
- [ ] Improve save reliability.
- [ ] Expand automated gameplay tests.
- [ ] Synchronize all approved changes with GitHub.
- [ ] Evaluate Roblox Studio migration.

---

# 9. Development Rules for the New Project

1. Use `/Users/cameronperry/DunPals` as the main writable project folder.
2. Preserve existing progress and assets.
3. Never recreate the entire game unless explicitly requested.
4. Use Meshy for high-quality 3D assets when appropriate.
5. Use Blender for geometry cleanup, rigging and animation.
6. Preserve original character designs.
7. Research modern games from 2025 onward when making major design decisions.
8. Test changes in the actual browser.
9. Inspect animations visually instead of relying exclusively on automated tests.
10. Rebuild the compiled HTML after source changes.
11. Verify the local server is serving the updated build.
12. Avoid unnecessary duplicate Meshy jobs and API charges.
13. Keep credentials secure.
14. Preserve Git history and existing uncommitted changes.
15. Clearly distinguish completed work from prototypes and proposed improvements.
16. Prioritize polished gameplay, character quality and performance.
17. Do not report a visual problem as fixed until it has been visually verified.

---

# 10. First Prompt for the New Project

After adding this summary to the new project, use the following prompt:

> Continue development of DunPals using the existing project located at `/Users/cameronperry/DunPals`.
>
> First, verify that you have read and write access to the correct project folder. Inspect the current Git status, source files, existing models and running browser build.
>
> Our immediate priority is fixing Maya and all five other trainers' Adventure walking and running animations.
>
> Both hands should move naturally in opposition to their legs. Maya should no longer appear to be waving while walking. Preserve the original trainer selection gestures.
>
> Review the previous animation prototype located at `/Users/cameronperry/Downloads/meshy-roblox-mcp/DunPals-Walk/`, but do not blindly install it because there are still mesh deformation issues.
>
> Use Blender to inspect and correct the underlying geometry, bone weights and resting poses. If necessary, use Meshy to generate improved neutral A-pose models using the original character references. I am comfortable using additional Meshy credits when necessary.
>
> Start with Maya, test her in the actual browser, inspect her animations from multiple camera angles, and then apply the successful approach to the remaining trainers.
>
> Preserve all current gameplay, music, environments, quests, character designs and progression. Continue working until the animations are visually convincing and properly integrated into the main game.
