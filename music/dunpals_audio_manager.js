/**
 * DunPalsAudio — Drop-in Browser Audio Manager for DunPals.html
 * - Classroom-friendly "Sound on?" prompt (defaults to 35% volume)
 * - Separate sliders for Music, SFX, and Mr. Cam's Blips + always-visible Mute
 * - Opus-first with automatic MP3 fallback
 * - Lazy-loading + LRU cap of 2 decoded tracks (safe for 4 GB Chromebooks)
 * - Auto-ducking in quiet zones (Vaults, Classroom)
 * - Built-in Web Audio 6-note motif stingers (works even before audio files exist)
 */
(function (global) {
  if (!global.document?.createElement) return;
  const STORAGE_KEY = 'dunpals_audio_prefs_v1';
  const MAX_CACHED_TRACKS = 2;
  const QUIET_CUES = new Set(['vaults_coding', 'classroom']);

  // Scale individual tracks before crossfading so the outgoing music
  // never jumps to the incoming scene's level. Preserve saved slider values.
  function mixLevel(id) {
    if (QUIET_CUES.has(id)) return .20;
    if (id==='emberwatch') return .18;
    if (id==='bloomfall') return .22;
    if (id==='menu_horizon') return .39;
    if (id==='title_theme') return .52;
    if (id.startsWith('boss_') || id==='battle_mix') return .44;
    return id==='overworld_night' ? .22 : .27;
  }

  const DEFAULT_PREFS = {
    music: 0.35,
    sfx: 0.55,
    footsteps: 0,
    nature: .28,
    fieldMusic: 2,
    blips: 0.50,
    muted: false,
  };

  function loadPrefs() {
    try {
      return Object.assign({}, DEFAULT_PREFS, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch (_) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function supportsOpus() {
    const a = document.createElement('audio');
    return Boolean(a.canPlayType && (a.canPlayType('audio/ogg; codecs="opus"') || a.canPlayType('audio/webm; codecs="opus"')));
  }

  class DunPalsAudioManager {
    constructor(options = {}) {
      this.basePath = (options.basePath || 'audio').replace(/\/$/, '');
      this.useOpus = supportsOpus();
      this.prefs = loadPrefs();
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.blipGain = null;

      // LRU Map<cueId, AudioBuffer>
      this.bufferCache = new Map();
      this.currentCueId = null;
      this.currentSource = null;
      this.currentTrackGain = null;
      this.battleLayers = null; // { calm, tense, winning }
      this.initialized = false;
    }

    initAudioContext() {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        this.ctx = new AC();

        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.blipGain = this.ctx.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.blipGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.applyVolumes();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.initialized = true;
    }

    applyVolumes() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const duck = this.dialogue ? .48 : 1;
      this.masterGain.gain.setTargetAtTime(this.prefs.muted || this.quiet ? 0 : 1, now, 0.03);
      this.musicGain.gain.setTargetAtTime(this.prefs.music * duck, now, 0.18);
      this.sfxGain.gain.setTargetAtTime(this.prefs.sfx, now, 0.03);
      this.blipGain.gain.setTargetAtTime(this.prefs.blips, now, 0.03);
    }

    setVolume(channel, value) {
      const max = channel === 'fieldMusic' ? 2 : 1;
      const clamped = Math.max(0, Math.min(max, Number(value)));
      if (channel in this.prefs) {
        this.prefs[channel] = clamped;
        savePrefs(this.prefs);
        this.applyVolumes();
      }
    }

    setMuted(isMuted) {
      this.prefs.muted = Boolean(isMuted);
      savePrefs(this.prefs);
      this.applyVolumes();
      this._syncMuteButton();
    }

    toggleMute() {
      this.setMuted(!this.prefs.muted);
    }

    getTrackUrl(cueId) {
      const ext = this.useOpus ? 'opus' : 'mp3';
      return `${this.basePath}/${ext}/${cueId}.${ext}`;
    }

    async loadBuffer(cueId) {
      this.initAudioContext();
      if (this.bufferCache.has(cueId)) {
        // Refresh LRU order
        const buf = this.bufferCache.get(cueId);
        this.bufferCache.delete(cueId);
        this.bufferCache.set(cueId, buf);
        return buf;
      }

      let decoded;
      this.catalog ??= fetch('audio/catalog.json',{cache:'no-store'})
        .then(r=>r.json()).catch(()=>null);
      const available = await this.catalog;
      for (const ext of this.useOpus ? ['opus','mp3'] : ['mp3']) {
        const url = this.basePath+'/'+ext+'/'+cueId+'.'+ext;
        if (available && !available.includes(url)) continue;
        try {
          const res = await fetch(url);
          if (res.ok) {
            decoded = await this.ctx.decodeAudioData(await res.arrayBuffer());
            break;
          }
        } catch (_) { /* Try the next format or the local score. */ }
      }
      if (!decoded) decoded = motifLoop(this.ctx,cueId);
      else this.blendSeam(decoded,cueId);

      // Evict oldest track if over Chromebook memory cap
      while (this.bufferCache.size >= MAX_CACHED_TRACKS) {
        const oldestKey = this.bufferCache.keys().next().value;
        if (oldestKey === this.currentCueId) {
          // Skip active track, evict next oldest
          const keys = Array.from(this.bufferCache.keys()).filter(k => k !== this.currentCueId);
          if (keys.length) this.bufferCache.delete(keys[0]);
          else break;
        } else {
          this.bufferCache.delete(oldestKey);
        }
      }
      this.bufferCache.set(cueId, decoded);
      return decoded;
    }

    // Fold the head into the tail once at decode time. Start playback at
    // the original beginning, then loop past the already blended intro.
    blendSeam(buffer,id) {
      // Beyond the Rift starts its next piano phrase during the final second.
      // Finish the string cadence first, then return to the full opening.
      if(id==='menu_horizon' && Math.abs(buffer.length/buffer.sampleRate-30.77)<.2){
        const end=Math.round(29.65*buffer.sampleRate);
        const release=Math.round(2*buffer.sampleRate),attack=Math.round(.25*buffer.sampleRate);
        this.loopEnds ??= new WeakMap();
        this.loopEnds.set(buffer,end/buffer.sampleRate);
        for(let c=0;c<buffer.numberOfChannels;c++){
          const samples=buffer.getChannelData(c);
          for(let i=0;i<release;i++)samples[end-1-i]*=Math.sin(i*Math.PI/(2*release))**2;
          for(let i=0;i<attack;i++)samples[i]*=Math.sin(i*Math.PI/(2*attack))**2;
        }
        return;
      }
      const seconds = {classroom:1.2,bloomfall:1.2,title_theme:.65,emberwatch:.65}[id]||.36;
      // The current classroom recording has four seconds of trailing decay.
      let end=id==='classroom' && Math.abs(buffer.length/buffer.sampleRate-30.33)<.2
        ? Math.round(26.1*buffer.sampleRate) : buffer.length;
      this.loopEnds ??= new WeakMap();
      // Align the returning downbeat to whole bars in these recordings.
      // The remaining material is the overlap, independent of sample rate.
      const bars = {
        battle_mix:[120,14,.22],boss_cuddle_crown:[132,16,.32],boss_moss_warden:[128,16,.22],
        frostveil:[80,10],emberwatch:[110,13,.32],bloomfall:[105,12],
        overworld_day:[112,14],overworld_night:[84,10,.52],astrarium:[90,11]
      }[id];
      const period=bars?Math.round(240*bars[1]*buffer.sampleRate/bars[0]):0;
      const overlap=end-period;
      const aligned=bars && overlap>.1*buffer.sampleRate && overlap<3*buffer.sampleRate;
      const n=aligned
        ? Math.min(overlap,Math.round((bars[2]??3)*buffer.sampleRate)) : Math.min(Math.floor(end/4),Math.round(seconds*buffer.sampleRate));
      if(aligned)end=period+n;
      this.loopEnds.set(buffer,end/buffer.sampleRate);
      if(!n)return;
      this.loopOffsets ??= new WeakMap();
      this.loopOffsets.set(buffer,n/buffer.sampleRate);
      for(let channel=0;channel<buffer.numberOfChannels;channel++){
        const samples=buffer.getChannelData(channel),start=end-n;
        for(let i=0;i<n;i++){
          const angle=(i+1)*Math.PI/(2*n);
          samples[start+i]=samples[start+i]*Math.cos(angle)+samples[i]*Math.sin(angle);
        }
      }
    }

    async playMusic(cueId, fadeSec = 0.8) {
      const ticket = this.pending = (this.pending || 0)+1;
      if (this.currentCueId === cueId && this.currentSource) return;
      this.stopBattleLayers(fadeSec);

      let buffer;
      try {
        buffer = await this.loadBuffer(cueId);
      } catch (err) {
        console.warn('[DunPalsAudio]', err.message);
        return;
      }

      const now = this.ctx.currentTime;

      if (ticket !== this.pending) return;
      // Fade out previous track
      if (this.currentSource && this.currentTrackGain) {
        const oldSource = this.currentSource;
        const oldGain = this.currentTrackGain;
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        oldSource.stop(now + fadeSec + 0.05);
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loopStart=this.loopOffsets?.get(buffer)||0;
      source.loopEnd=this.loopEnds?.get(buffer)||buffer.duration;
      source.loop = true;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(mixLevel(cueId), now + fadeSec);

      source.connect(gain).connect(this.musicGain);
      source.start(now);

      this.currentCueId = cueId;
      this.currentSource = source;
      this.currentTrackGain = gain;
      this.applyVolumes();
    }

    stopMusic(fadeSec = 0.5) {
      this.pending = (this.pending || 0)+1;
      if (!this.ctx || !this.currentSource) return;
      const now = this.ctx.currentTime;
      const src = this.currentSource;
      const g = this.currentTrackGain;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      src.stop(now + fadeSec + 0.05);
      this.currentSource = null;
      this.currentTrackGain = null;
      this.currentCueId = null;
    }

    // Start all 3 synced dice-battle layers simultaneously at sample-accurate t0
    async startBattleLayers(fadeSec = 0.6) {
      this.stopMusic(fadeSec);
      this.stopBattleLayers(0.1);
      try {
        const [calmBuf, tenseBuf, winBuf] = await Promise.all([
          this.loadBuffer('battle_dice_calm'),
          this.loadBuffer('battle_dice_tense'),
          this.loadBuffer('battle_dice_winning'),
        ]);
        const t0 = this.ctx.currentTime + 0.05;
        const makeLayer = (buf, initialGain) => {
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(initialGain, t0);
          src.connect(g).connect(this.musicGain);
          src.start(t0);
          return { src, g };
        };
        this.battleLayers = {
          calm: makeLayer(calmBuf, 1.0),
          tense: makeLayer(tenseBuf, 0.0),
          winning: makeLayer(winBuf, 0.0),
        };
        this.currentCueId = 'battle_dice_calm';
        this.applyVolumes();
      } catch (err) {
        console.warn('[DunPalsAudio] Battle layers unavailable:', err.message);
      }
    }

    // Smoothly fade in layers: 'calm' | 'tense' | 'winning'
    setBattleLayer(state, fadeSec = 0.6) {
      if (!this.battleLayers || !this.ctx) return;
      const now = this.ctx.currentTime;
      const targets = {
        calm: 1.0,
        tense: state === 'tense' || state === 'winning' ? 1.0 : 0.0,
        winning: state === 'winning' ? 1.0 : 0.0,
      };
      for (const [key, level] of Object.entries(targets)) {
        const g = this.battleLayers[key].g.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(level, now + fadeSec);
      }
    }

    stopBattleLayers(fadeSec = 0.5) {
      if (!this.battleLayers || !this.ctx) return;
      const now = this.ctx.currentTime;
      for (const layer of Object.values(this.battleLayers)) {
        layer.g.gain.cancelScheduledValues(now);
        layer.g.gain.setValueAtTime(layer.g.gain.value, now);
        layer.g.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        layer.src.stop(now + fadeSec + 0.05);
      }
      this.battleLayers = null;
    }

    // Mr. Cam's dialogue blip (routed to dedicated blip slider)
    playMrCamBlip(pitchHz = 480) {
      this.initAudioContext();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitchHz + (Math.random() * 35 - 17), now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(g).connect(this.blipGain);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    // Built-in 6-note motif stingers: 'win' | 'lose' | 'newpal' | 'menu'
    playStinger(type) {
      this.initAudioContext();
      const F = { A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5 };
      const patterns = {
        win:    { bpm: 148, wave: 'triangle', notes: [[F.C5,0,1],[F.D5,1,1],[F.E5,2,1],[F.G5,3,1],[F.A5,4,1],[F.G5,5,1],[F.C6,6,3]] },
        newpal: { bpm: 136, wave: 'sine',     notes: [[F.C5,0,1],[F.E5,1,1],[F.G5,2,1],[F.C6,3,3]] },
        lose:   { bpm: 92,  wave: 'sine',     notes: [[F.G5,0,1.5],[F.E5,1.5,1.5],[F.D5,3,1.5],[F.C5,4.5,1.5],[F.A4,6,3]] },
        menu:   { bpm: 180, wave: 'square',   notes: [[F.E5,0,0.8],[F.G5,0.9,1.4]] },
      };
      const pat = patterns[type];
      if (!pat) return;
      const step = 60 / pat.bpm / 2;
      const now = this.ctx.currentTime + 0.02;
      pat.notes.forEach(([freq, start, dur]) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = pat.wave;
        osc.frequency.setValueAtTime(freq, now + start * step);
        const t0 = now + start * step;
        const t1 = t0 + dur * step;
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(pat.wave === 'square' ? 0.045 : 0.12, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t1);
        osc.connect(g).connect(this.musicGain);
        osc.start(t0);
        osc.stop(t1 + 0.03);
      });
    }

    // Mounts the classroom "Sound on?" prompt + always-visible Mute & Sliders HUD
    mountUI({ startCue = 'title_theme', showPrompt = true } = {}) {
      const style = document.createElement('style');
      style.textContent = `
        #dp-audio-hud { position:fixed; top:12px; right:12px; z-index:9999; font-family:system-ui,sans-serif; display:flex; gap:6px; align-items:center; }
        #dp-audio-hud button { cursor:pointer; border:1px solid #3c425e; background:#1e2233; color:#eef1f8; border-radius:8px; padding:7px 11px; font-size:13px; font-weight:600; }
        #dp-audio-hud button.muted { background:#4a232e; border-color:#f7768e; color:#ffd5dc; }
        #dp-audio-panel { position:fixed; top:52px; right:12px; z-index:9999; width:230px; background:#1e2233; border:1px solid #3c425e; border-radius:12px; padding:12px; color:#eef1f8; font-family:system-ui,sans-serif; font-size:13px; display:none; box-shadow:0 8px 24px rgba(0,0,0,0.4); }
        #dp-audio-panel.open { display:block; }
        #dp-audio-panel label { display:flex; justify-content:space-between; margin:8px 0 4px; color:#b6bfd6; }
        #dp-audio-panel input[type=range] { width:100%; accent-color:#7bd88f; }
        #dp-sound-prompt { position:fixed; inset:0; z-index:10000; background:rgba(16,18,28,0.82); display:flex; align-items:center; justify-content:center; font-family:system-ui,sans-serif; }
        #dp-sound-card { background:#212434; border:1px solid #3c425e; border-radius:16px; padding:24px; max-width:340px; text-align:center; color:#eef1f8; }
        #dp-sound-card h3 { margin:0 0 8px; }
        #dp-sound-card p { margin:0 0 16px; color:#a4aec9; font-size:14px; }
        #dp-sound-card .row { display:flex; gap:10px; justify-content:center; }
        #dp-sound-card button { cursor:pointer; border-radius:10px; padding:10px 16px; font-weight:600; border:1px solid #3c425e; background:#2a2f45; color:#eef1f8; }
        #dp-sound-card button.yes { background:#234032; border-color:#7bd88f; color:#d9ffe1; }
      `;
      document.head.appendChild(style);

      const hud = document.createElement('div');
      hud.id = 'dp-audio-hud';
      hud.innerHTML = `
        <button id="dp-mute-btn" title="Mute / Unmute">Sound: ON</button>
        <button id="dp-mixer-btn" title="Audio Sliders">Mixer</button>
      `;
      document.body.appendChild(hud);

      const panel = document.createElement('div');
      panel.id = 'dp-audio-panel';
      panel.innerHTML = `
        <label>Music <span id="dp-val-music">${Math.round(this.prefs.music * 100)}%</span></label>
        <input id="dp-sl-music" type="range" min="0" max="100" value="${Math.round(this.prefs.music * 100)}">
        <label>Sound Effects <span id="dp-val-sfx">${Math.round(this.prefs.sfx * 100)}%</span></label>
        <input id="dp-sl-sfx" type="range" min="0" max="100" value="${Math.round(this.prefs.sfx * 100)}">
        <label>Mr. Cam's Blips <span id="dp-val-blips">${Math.round(this.prefs.blips * 100)}%</span></label>
        <input id="dp-sl-blips" type="range" min="0" max="100" value="${Math.round(this.prefs.blips * 100)}">
      `;
      document.body.appendChild(panel);

      this._muteBtn = hud.querySelector('#dp-mute-btn');
      this._muteBtn.addEventListener('click', () => {
        this.initAudioContext();
        this.toggleMute();
      });
      hud.querySelector('#dp-mixer-btn').addEventListener('click', () => {
        panel.classList.toggle('open');
      });

      ['music', 'sfx', 'blips'].forEach(ch => {
        const sl = panel.querySelector(`#dp-sl-${ch}`);
        const val = panel.querySelector(`#dp-val-${ch}`);
        sl.addEventListener('input', () => {
          val.textContent = sl.value + '%';
          this.setVolume(ch, Number(sl.value) / 100);
        });
      });

      this._syncMuteButton();

      if (showPrompt) {
        const prompt = document.createElement('div');
        prompt.id = 'dp-sound-prompt';
        prompt.innerHTML = `
          <div id="dp-sound-card">
            <h3>Sound on?</h3>
            <p>Music starts at 35% volume for classroom play. You can mute anytime in the top-right corner.</p>
            <div class="row">
              <button class="yes" id="dp-yes">Sound On (35%)</button>
              <button id="dp-no">Start Muted</button>
            </div>
          </div>
        `;
        document.body.appendChild(prompt);
        prompt.querySelector('#dp-yes').addEventListener('click', () => {
          this.initAudioContext();
          this.setMuted(false);
          prompt.remove();
          if (startCue) this.playMusic(startCue);
        });
        prompt.querySelector('#dp-no').addEventListener('click', () => {
          this.initAudioContext();
          this.setMuted(true);
          prompt.remove();
        });
      }
    }

    _syncMuteButton() {
      if (!this._muteBtn) return;
      this._muteBtn.textContent = this.prefs.muted ? 'Sound: MUTED' : 'Sound: ON';
      this._muteBtn.classList.toggle('muted', this.prefs.muted);
    }
  }

  global.DunPalsAudio = new DunPalsAudioManager();
})(globalThis);
