# DunPals · The Four Beacons

Explore five islands, battle with DunPals and solve coding challenges in Mr. Cam’s Clockwork Workshop.

Open **DunPals.html** locally in a WebGL 2 browser. See [PLAY.txt](PLAY.txt) for controls and quests.

![Mr. Cam, Cog Critter, Nia and Nick](Adventure-Scale.png)

## Development

Edit island and lesson data in `content/`. Follow the [production and visual review guide](qa/README.md) before sharing a build.

Edit game.html, interface.html, interface.css, interface.js, residents.js, workshop.js and workshop.css. Run `python3 build.py` from this folder to regenerate DunPals.html offline. The build uses packaged GLBs and macOS sips for texture resizing. No Meshy credentials are needed.

Run the regression checks with Node.js in a shell from the repository root.

```sh
for test in smoke.cjs verify-*.cjs check-wing-fit.cjs; do
  node "$test" || exit 1
done
```
