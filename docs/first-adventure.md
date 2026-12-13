# DunPals · The first light
Next-phase design draft · feature/ui-redesign

**Player promise** — In the first 5–8 minutes, I choose a Pal, help Pip bring Bloomfall back to life and see what my Pal can do in battle.

Today the menu asks players to choose among 11 names and ability titles. Lyra gives directions, the arrow leads straight to both petals, and the first combat payoff arrives after a second beacon. Keep the world and its saves. Give the player a reason to care, one decision in the field and a way to try the reward immediately.

## 1 · A call from Bloomfall | 0:00–0:30

Start Adventure opens on the existing Sunspire fountain. Two soft chimes sound. The western light flickers out and a faded petal lands on the water. Frame the west bridge and hold long enough to see Petal House go dark.

**Lyra** — “That light guides the little Pals home. Pip’s still out there. Will you help me get it glowing again?”

**Player** — “Let’s find Pip.” Cut to the companion picker with the west bridge still visible. This counts as meeting Lyra. Never send the player back to repeat the conversation.

Use two player-paced text beats with a Skip story button. Skipping goes straight to selection. Reduced motion uses a still view. Caption the chimes and pair fading color with a dimmed beacon icon. Returning players resume their current objective. Workshop and Battle Arena stay directly accessible.

## 2 · Choose a partner | 0:30–1:30

Reuse the live model and current menu selection as the starting point. Show the name, one plain-language description and a short demonstration against a practice pulse. Offer three suggested play styles and an equally visible **All 11** option. Every companion can complete the same route.

| Suggested Pal | Player-facing pitch | Preview to verify against combat |
| --- | --- | --- |
| Shadow Puff | I like dodging at the last second. | Show Dusk Veil avoiding a hit. |
| Rune Turtle | I like standing my ground. | Show a guarded impact. |
| Cog Critter | I like gadgets. | Show the windup and its actual special. |

Use the real ability logic for previews. Let players replay, switch and confirm with **Adventure with [name]**. Remember the choice separately from Arena. Allow changes from the menu without resetting quests. The chosen Pal is the playable character, so avoid spawning a second copy.

## 3 · Light the way | 1:30–6:00

| Beat | What the player sees and does | What changes |
| --- | --- | --- |
| Cross west | “Find Pip in Bloomfall.” Show movement keys on first input, then fade them. Aim the diamond at the bridge entrance, then Pip. | Pip waves as the player approaches. Show E to talk only in range. |
| Hear Pip | “I chased one petal into the grove. The other blew into the meadow. Which way should we go?” | Choose **West grove** or **Southeast meadow**. Pip points toward the chosen landmark. Either order works. |
| Track the petals | Show a destination area. Let drifting petals and a companion reaction reveal the exact spot. | Each pickup fills one of two outlined sockets. After the first, Pip calls out the remaining landmark. Offer **Show me** immediately and gently highlight it after 20 seconds without progress. |
| Restore Petal House | At the doorway, press E once. Both petals spiral into the sockets. | Flowers open along the path, the beacon lights and the first of four map icons fills. Persist the lit state before playing the celebration. |
| See the impact | Pip says “Look! They found their way home!” Two small Pals follow the lit path back to Pip. | Show **1 of 4 beacons lit** and **+10 starting charge in boss battles**. Keep the restored flowers on later visits. |

The first petal teaches observation. For the second, pause the trail at a fork and let the player read the landmark and their Pal’s reaction. No timer, forced combat or required jump. If both petals were collected early, skip the search and point directly to Petal House.

## 4 · Try the reward | 6:00–8:00

Offer **Try my charge** or **Keep exploring**. The optional 20-second practice uses the existing combat HUD and a harmless training target. Start the meter at the actual earned amount, highlight the first 10 units and let the player land a special. Show how much charge that action adds. No lives lost, boss flags, repeat rewards or change to regular Arena balance. Exit returns to Pip.

Pip offers a return through the existing door. At Sunspire, suggest **Find Tock at Brass Foundry** to earn the second beacon and unlock the Moss Warden. Offer **Code an Emergency Shield with Mr. Cam** as an optional detour. If already earned, show Shield equipped. Keep one tracked goal and respect journal pins.

## Build order and release checks

1. **Opening and selection.** Reuse the menu, models and Lyra. Save the confirmed adventure Pal and intro completion alongside existing progress. Recognize prior Lyra conversations, collected relics and lit beacons. Test fresh, skipped, resumed and older saves.
2. **Bloomfall.** Extend the existing objective guide, Pip interaction and two petal locations. Derive each step from actual pickups and beacon flags. Test both orders, early pickups, leaving mid-search, journal overrides, bridge collisions and reloading after restoration.
3. **Payoff.** Reuse the boss charge calculation in practice. Replace the guide’s conflicting “+10%” text with “+10 starting charge.” Verify one beacon gives 10 in practice and two give 20 against the Warden. Test instant exit and replay with no duplicate progress.
4. **Playtest.** Watch five first-time players without coaching. Aim for four to find Pip within two minutes and light the beacon within eight. Ask “What changed?”, “How will that help in battle?” and “Where would you go next?” Record hesitation, unnecessary backtracking and whether anyone chooses another adventure. These are targets, not results.

**Art budget** — Reuse the existing Meshy characters, Petal House and vegetation. Prototype the flower sockets, petal trail and lighting with existing effects. Only commission a new two-socket stone flower relief if players cannot identify the doorway at gameplay distance. Check narrow screens, keyboard navigation, reduced motion and Chromebook performance before expanding to another island.
