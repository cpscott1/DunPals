# DunPals · The Four Beacons

Explore five islands, battle with DunPals and solve coding challenges in Mr. Cam’s Clockwork Workshop.

Open **DunPals.html** locally in a WebGL 2 browser. See [PLAY.txt](PLAY.txt) for controls, quests and a teacher card.

**New player** on the main menu clears the save for the next player. For a demo table add `?demo=1` to the address: every load starts new and nothing is saved.

![Mr. Cam, Cog Critter, Nia and Nick](Adventure-Scale.png)

## Development

Edit island and lesson data in `content/`. Follow the [production and visual review guide](qa/README.md) before sharing a build.

Edit game.html, interface.html, interface.css, interface.js, specials.js, residents.js, orchard.js, ore.js, stargaze.js, icehop.js, jobs.js, launch.js, palstyles.js, knockout.js, windup.js, strikes.js, victory.js, showstoppers.js, seethrough.js, finale.js, beacons.js, parcels.js, distance.js, titlescreen.js, shop.js, ticketrush.js, vault.js, encounter.js, fxcards.js, battlefx.js, riftfx.js, vaultkit.js, battlebits.js, numberhall.js, namehall.js, handson.js, memory.js, workshoproom.js, vaultview.js, talking.js, workshop.js and workshop.css. Sound code is in music/dunpals_audio_manager.js, music/score.js and music/effects.js. Recorded tracks are in audio/mp3/. Run `python3 build.py` from this folder to regenerate DunPals.html offline. The build uses packaged GLBs and macOS sips for texture resizing. No Meshy credentials are needed.

Run the regression checks with Node.js 22 or later in a shell from the repository root. They need no npm packages.

```sh
for test in smoke.cjs verify-*.cjs check-wing-fit.cjs; do
  node "$test" || exit 1
done
```

### Saves

Progress is a list of flags under `dunpals.beacons.v3` in localStorage. Only loadProgress, saveProgress and clearSave in game.html touch it. An unreadable save is copied to `dunpals.beacons.v3.backup` (then backup2 and so on) before a new one replaces it. New player removes the copies too. Run `node verify-saves.cjs` after changing any of this.

### Web release

Run `python3 build.py` for the offline file and the split web build. To package an existing current standalone build for Pages, run `python3 web_build.py` with macOS sips or ImageMagick convert installed. Serve `_site/` over HTTP. The Pages workflow first runs `python3 production.py` and the regression checks, and stops if one fails. It does not rebuild DunPals.html, so commit a fresh build. It then adds the music folder and catalog. For offline play use the standalone file.

The shell keeps model bounds for visibility checks. Visible models request compressed packs relative to the site root. Scene loading pauses simulation until the required models are ready. Full-size textures replace previews after gameplay starts. The 20 MB budget covers the default opening route with music off. Browsing extra trainers or Pals downloads more packs.
