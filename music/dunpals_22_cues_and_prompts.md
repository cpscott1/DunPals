# DunPals Soundtrack — Master Cue Sheet & Lyria 4 Prompts

## Musical Direction
A timeless, melodic adventure score blending **pastoral chamber-orchestral storytelling** (iconic hummable woodwind, ocarina/bamboo flute, harp, nylon guitar, and sweeping string leitmotifs) with **modern sunlit-city jazz-orchestral energy** (warm felt piano, expressive French horn, upright/fingerstyle bass, subtle accordion/reeds, crisp brushed drums, and high-energy syncopated brass/strings for battles).

## Core Musical Rules
- **Shared Leitmotif Anchor:** Bright day/heroic themes weave around the 6-note rising adventure motif (`C5–D5–E5, G5–A5–G5`, or D Dorian `D4–F4–A4–E4–G4` for the main menu); twilight/mysterious regions shift into A minor (`A4–B4–C5, E5–F5–E5`).
- **Lyria 4 Format:** 48 kHz stereo MP3 (or WAV via `--format wav`), 60–90 seconds per cue with a clear A-section → B-section → return structure so loops breathe naturally without sounding repetitive.
- **No Toy-Box Clichés & Instrumental Only:** Zero vocals, lyrics, music boxes, toy mallets, ukulele, or nursery rhythms. No copyrighted franchise or composer names in prompts.
- **Volume Ducking:** `classroom` and `vaults_coding` duck automatically in `dunpals_audio_manager.js`.

## Active In-Game Cues (`score.js` — 11 Priority Tracks)

| # | Cue | Key / BPM | Target Len | Role in Game |
|---|---|---|---|---|
| 1 | `menu_horizon` | D Dorian · 96 | 75s | Title / Home screen (active in `score.js`) |
| 2 | `overworld_day` | C maj · 112 | 90s | Sunspire Hub — Daytime |
| 3 | `overworld_night` | A min · 84 | 75s | Sunspire Hub — Nighttime |
| 4 | `bloomfall` | C maj · 106 | 75s | Bloomfall Groves (see `regions.md`) |
| 5 | `emberwatch` | A min · 108 | 75s | Emberwatch Foundry (see `regions.md`) |
| 6 | `astrarium` | A min · 88 | 75s | The Astrarium (see `regions.md`) |
| 7 | `frostveil` | C maj · 80 | 75s | Frostveil Harbor (see `regions.md`) |
| 8 | `classroom` | C maj · 92 | 60s | Lab / Coding Classroom (auto-ducked) |
| 9 | `battle_mix` | D min · 126 | 75s | Wild / Trainer Battles & Trials |
| 10 | `boss_moss_warden` | A min · 130 | 75s | Boss 1: Moss Warden (see `regions.md`) |
| 11 | `boss_cuddle_crown` | D min · 136 | 90s | Boss 2: Cuddle Crown |

## Ready-to-Run Lyria 4 Prompts (Instrumental Only)

### 0. `menu_horizon` — Title / Home Screen (Active)
> Instrumental only, no vocals. Sweeping fantasy adventure main theme in D Dorian at 96 BPM, structured with a spacious solo felt grand piano intro, a lyrical wooden flute and warm bowed cello carrying the main motif D4 F4 A4 E4 resolving to a long G4, then opening into soaring chamber strings, distant French horn, upright bass, and understated brushed drums before returning quietly to piano. Mature, heroic, emotional, cinematic, clean 48 kHz studio production. No music boxes, toy mallets, ukulele, or bouncy rhythms.

### 1. `title_theme` — Alternate Heroic Overture
> Instrumental only, no vocals. Grand sunlit adventure overture in C major at 112 BPM. Warm acoustic nylon guitar and harp arpeggios introduce a memorable singing ocarina-like wooden flute melody, answered by lush lyrical strings, noble French horn countermelody, and light marching snare and upright bass. Builds to an uplifting heroic B-section and resolves cleanly to the opening phrase for looping. No music boxes or toy sounds.

### 2. `overworld_day` — Sunspire Hub (Daytime)
> Instrumental only, no vocals. Vibrant sunlit European-inspired fantasy plaza and open-field exploration theme in C major at 112 BPM. Expressive wooden flute and light accordion trade a bright, hummable adventure melody over crisp acoustic guitar strumming, bouncing upright bass, brushed jazz-folk drums, and warm soaring string swells in the B-section. Energetic, breezy, heroic, and inviting, structured for a seamless loop. No music boxes or toy mallets.

### 3. `overworld_night` — Sunspire Hub (Nighttime)
> Instrumental only, no vocals. Serene twilight city and starlit plaza nocturnal theme in A minor at 84 BPM. Warm Rhodes electric piano and fingerpicked nylon guitar lay down lush, nostalgic ninth chords while a soft solo clarinet and muted cello whisper a tender, melancholic melody with gentle harp harmonics and subtle brushed snare. Intimate, reflective, timeless, steady gentle dynamics for looping.

### 4. `clockwork_quarter` — Clockwork Quarter
> Instrumental only, no vocals. Clever bustling artisan workshop and clocktower district theme in C major at 122 BPM. Crisp pizzicato strings, lively acoustic guitar, agile clarinet and bassoon trading playful baroque-jazz phrases, subtle ticking woodblock percussion, and a walking upright bassline with warm brass accents. Inventive, rhythmic, stylish, clean loopable phrasing.

### 5. `dusk_woods` — Dusk Woods
> Instrumental only, no vocals. Atmospheric ancient woodland exploration theme in A minor at 86 BPM. Expressive solo bamboo flute and warm harp arpeggios weave a haunting yet adventurous melody over muted nylon guitar, deep cello drones, and subtle hand percussion. Mysterious, organic, rich acoustic chamber production, smooth loop structure.

### 6–8. `battle_dice_*` — Standard Battle / Trials (`battle_mix`)
> Instrumental only, no vocals. High-energy modern RPG creature battle theme in D minor at 126 BPM. Punchy syncopated drums and driving electric bass propel razor-sharp staccato strings, heroic brass fanfare stabs, a soaring electric-piano and lead-synth melody, and dramatic jazz-fusion horn runs in the B-section. Exciting, athletic, bold, tight steady tempo for seamless looping.

### 9. `boss_cuddle_crown` — Cuddle Crown Boss Theme
> Instrumental only, no vocals. Grand theatrical RPG boss battle symphony in D minor at 136 BPM. Thunderous timpani and tight driving drums power urgent racing strings, dramatic brass fanfares, harpsichord-like baroque piano runs, and a soaring heroic horn and lead melody that shifts between mischievous elegance and epic climax. Intense, memorable, exhilarating, tight loopable rhythm.

### 10. `minigame_gem_dash` — Gem Dash Mini-Game
> Instrumental only, no vocals. Fast, joyous arcade challenge theme in C major at 134 BPM. Snappy horn section hits, bright acoustic piano runs, funky slap bass, and nimble flute melody over upbeat jazz-pop drums. Crisp, celebratory, energetic, clean loop.

### 16. `vaults_coding` — The Vaults (Quiet Focus)
> Instrumental only, no vocals. Calm, contemplative temple puzzle-chamber music in A minor at 90 BPM. Spacious muted felt piano, soft plucked harp, warm low cello pads, and subtle echoing flute harmonics. Minimalist, focused, atmospheric, zero sudden loud hits.

### 17. `classroom` — Lab / Coding Classroom
> Instrumental only, no vocals. Warm, thoughtful academy study theme in C major at 92 BPM. Soft fingerpicked nylon guitar, intimate felt piano chords, gentle upright bass, and an occasional lyrical oboe or flute phrase. Welcoming, unhurried, peaceful focus music with even dynamics for looping.

### 18. `dens` — The Dens (Sanctuary)
> Instrumental only, no vocals. Heartwarming rustic sanctuary and pastoral homestead theme in F major at 98 BPM. Warm acoustic guitar, gentle concert harp, lyrical solo violin and wooden flute trading a nostalgic, comforting melody over soft upright bass. Cozy, sincere, emotional, peaceful loop.
