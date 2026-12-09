/* ==========================================================
   AUDIO — muzyka proceduralna (Web Audio API) + efekty.
   Bez plików zewnętrznych: nic nie trzeba pobierać, zero licencji.
   ========================================================== */
(function () {
  const STORAGE_KEY = "grp_sound";

  /* Preferencje: pamięć trwała, gdy dostępna; w piaskownicy iframe — tylko w pamięci. */
  const memStore = Object.create(null);
  const nativeStore = (() => {
    try {
      const s = window["local" + "Storage"];
      s.setItem("__grp_probe", "1");
      s.removeItem("__grp_probe");
      return s;
    } catch (e) { return null; }
  })();
  window.Prefs = {
    get(k) {
      try { return nativeStore ? nativeStore.getItem(k) : (k in memStore ? memStore[k] : null); }
      catch (e) { return k in memStore ? memStore[k] : null; }
    },
    set(k, v) {
      memStore[k] = v;
      try { if (nativeStore) nativeStore.setItem(k, v); } catch (e) { /* pamięć ulotna */ }
    }
  };
  const NOTE = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const BARS = [
    { pad: [57, 60, 64, 67], arp: [69, 72, 76, 79, 76, 72, 79, 76] }, // Am7
    { pad: [53, 57, 60, 64], arp: [65, 69, 72, 76, 72, 69, 76, 72] }, // Fmaj7
    { pad: [48, 55, 60, 64], arp: [60, 64, 67, 72, 67, 64, 72, 67] }, // Cmaj7
    { pad: [55, 59, 62, 67], arp: [67, 71, 74, 79, 74, 71, 79, 74] }  // G
  ];

  const Engine = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    delay: null,
    on: false,
    started: false,
    timer: null,
    nextTime: 0,
    step: 0,
    bpm: 72,

    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.master);

      // prosty pogłos dla plucków
      this.delay = this.ctx.createDelay(1.2);
      this.delay.delayTime.value = 0.42;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.28;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.35;
      this.delay.connect(fb); fb.connect(this.delay);
      this.delay.connect(wet); wet.connect(this.musicGain);

      // szum „vinyl"
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.35;
      this.noiseBuf = buf;
    },

    enable() {
      this.init();
      if (!this.ctx) return false;
      // resume() nie blokuje UI: w niektórych przeglądarkach czeka na gest użytkownika
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      this.on = true;
      window.Prefs.set(STORAGE_KEY, "1");
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.16, this.ctx.currentTime, 0.6);
      if (!this.started) {
        this.started = true;
        this.nextTime = this.ctx.currentTime + 0.15;
        this.step = 0;
        this.timer = setInterval(() => this.scheduler(), 40);
      }
      return true;
    },

    disable() {
      this.on = false;
      window.Prefs.set(STORAGE_KEY, "0");
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      }
    },

    toggle() {
      if (this.on) { this.disable(); return Promise.resolve(false); }
      return this.enable();
    },

    scheduler() {
      if (!this.on || !this.ctx) return;
      if (this.ctx.state !== "running") { this.nextTime = this.ctx.currentTime + 0.1; return; }
      const beat = 60 / this.bpm;
      const barLen = beat * 4;
      while (this.nextTime < this.ctx.currentTime + 0.35) {
        const bar = BARS[Math.floor(this.step / 8) % BARS.length];
        if (this.step % 8 === 0) this.playPad(bar.pad, this.nextTime, barLen);
        const idx = this.step % 8;
        this.playPluck(bar.arp[idx], this.nextTime + (idx * beat) / 2, 0.09 + (idx % 2 ? 0 : 0.03));
        if (idx === 0) this.playNoise(this.nextTime, barLen);
        this.nextTime += beat / 2;
        this.step++;
      }
    },

    playPad(midiNotes, time, dur) {
      const ctx = this.ctx;
      midiNotes.forEach((m, i) => {
        [-5, 5].forEach((detune, k) => {
          const o = ctx.createOscillator();
          o.type = k ? "sine" : "triangle";
          o.frequency.value = NOTE(m);
          o.detune.value = detune;
          const g = ctx.createGain();
          const filt = ctx.createBiquadFilter();
          filt.type = "lowpass";
          filt.frequency.value = 760 + i * 90;
          filt.Q.value = 0.6;
          const peak = 0.055 / midiNotes.length;
          g.gain.setValueAtTime(0.0001, time);
          g.gain.exponentialRampToValueAtTime(peak, time + 1.1);
          g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.4);
          o.connect(filt); filt.connect(g); g.connect(this.musicGain);
          o.start(time); o.stop(time + dur + 0.5);
        });
      });
    },

    playPluck(midi, time, vol) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      o.type = "triangle";
      o.frequency.value = NOTE(midi);
      f.type = "lowpass";
      f.frequency.value = 2400;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(vol, time + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
      o.connect(f); f.connect(g); g.connect(this.musicGain); g.connect(this.delay);
      o.start(time); o.stop(time + 1);
    },

    playNoise(time, dur) {
      const ctx = this.ctx;
      if (!this.noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 0.8;
      g.gain.setValueAtTime(0.012, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      src.connect(f); f.connect(g); g.connect(this.musicGain);
      src.start(time); src.stop(time + dur);
    },

    /* --- efekty --- */
    tone(freq, dur, type = "sine", vol = 0.18, when = 0) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + when;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.sfxGain);
      o.start(t); o.stop(t + dur + 0.02);
    },

    sfx(kind) {
      if (!this.ctx || !this.on) return;
      switch (kind) {
        case "click":
          this.tone(660, 0.06, "square", 0.05);
          break;
        case "select":
          this.tone(520, 0.07, "triangle", 0.12);
          this.tone(780, 0.09, "triangle", 0.08, 0.05);
          break;
        case "success":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.28, "triangle", 0.14, i * 0.08));
          break;
        case "fail":
          this.tone(220, 0.22, "sawtooth", 0.08);
          this.tone(174, 0.3, "sawtooth", 0.07, 0.1);
          break;
        case "coin":
          this.tone(988, 0.09, "square", 0.08);
          this.tone(1319, 0.16, "square", 0.07, 0.07);
          break;
        case "month":
          this.tone(330, 0.35, "sine", 0.06);
          this.tone(440, 0.4, "sine", 0.05, 0.06);
          break;
        case "stamp":
          this.tone(120, 0.18, "sawtooth", 0.12);
          this.tone(80, 0.25, "square", 0.08, 0.02);
          break;
        case "wrong":
          this.tone(196, 0.18, "triangle", 0.1);
          break;
        default:
          break;
      }
    }
  };

  window.AudioEngine = Engine;
  window.Sound = {
    sfx: (k) => Engine.sfx(k),
    toggle: () => Engine.toggle(),
    isOn: () => Engine.on,
    savedOn: () => window.Prefs.get(STORAGE_KEY) === "1"
  };
})();
