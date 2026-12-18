const FILES = [
  ..."J01 J02 J03 J04 J05 J06 J07 J08 J09 J10 J11 J12 J13 J14".split(" "),
  ..."M01 M02 M03 M04 M05".split(" "),
  ..."T_JOANINHA T_FOLHA T_PEIXE T_COGUMELO T_PASSARO T_BALAO T_PEIXE_ESCURO T_BORBOLETA_MEIO T_MACA_BALAO T_COGUMELO_FRIO T_PEIXE_PASSARO".split(" "),
  ..."MUS01 MUS02 MUS03 MUS04 MUS05".split(" "),
  ..."E01 E02 E03 E04 E05 E06 E07 E08 E09 E10 E11".split(" "),
];

const MUSIC = new Set(["MUS01", "MUS02", "MUS03", "MUS04", "MUS05"]);

export class AudioBus {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.fetched = new Map();
    this.musicName = "";
    this.musicSrc = null;
    this.musicGain = null;
    this.duckGain = null;
    this.modeGain = null;
    this.sfxGain = null;
    this.voiceGain = null;
    this.master = null;
    this.sound = "all";
    this.calm = false;
    this._voiceStop = null;
    this.unlocked = false;
  }

  async fetchAll(onStep) {
    let done = 0;
    await Promise.all(
      FILES.map(async (id) => {
        try {
          const res = await fetch(`assets/audio/${id}.mp3`);
          if (res.ok) this.fetched.set(id, await res.arrayBuffer());
        } catch {
          /* segue sem esse som */
        }
        done += 1;
        onStep?.(done / FILES.length);
      })
    );
  }

  ensure() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.modeGain = this.ctx.createGain();
    this.duckGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.voiceGain = this.ctx.createGain();
    this.modeGain.connect(this.duckGain);
    this.duckGain.connect(this.master);
    this.sfxGain.connect(this.master);
    this.voiceGain.connect(this.master);
    this.master.connect(this.ctx.destination);
    this.applySound(this.sound);
  }

  async decodeAll() {
    this.ensure();
    await Promise.all(
      [...this.fetched.entries()].map(async ([id, arr]) => {
        if (this.buffers.has(id)) return;
        const copy = arr.slice(0);
        const buf = await this.ctx.decodeAudioData(copy);
        this.buffers.set(id, buf);
      })
    );
  }

  async unlock() {
    this.ensure();
    this.unlocked = true;
    if (this.ctx.state !== "running") await this.ctx.resume();
  }

  applySound(mode) {
    this.sound = mode;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const music = mode === "all" ? 1 : 0;
    const sfx = mode === "off" ? 0 : this.calm ? 0.45 : mode === "voice" ? 0.4 : 1;
    const voice = mode === "off" ? 0 : 1;
    this.modeGain.gain.setTargetAtTime(music, t, 0.05);
    this.sfxGain.gain.setTargetAtTime(sfx, t, 0.03);
    this.voiceGain.gain.setTargetAtTime(voice, t, 0.03);
  }

  setCalm(on) {
    this.calm = on;
    this.applySound(this.sound);
  }

  duck(on) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.duckGain.gain.cancelScheduledValues(t);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, t);
    this.duckGain.gain.linearRampToValueAtTime(on ? 0.3 : 1, t + 0.28);
  }

  sfx(id) {
    if (!this.unlocked || !this.buffers.has(id) || this.sound === "off") return;
    this._spawn(id, this.sfxGain, false, this.calm ? 0.7 : 1);
  }

  music(id) {
    if (!this.ctx || !this.buffers.has(id)) return;
    if (this.musicName === id && this.musicSrc) return;
    const prev = this.musicGain;
    const prevSrc = this.musicSrc;
    const node = this._spawn(id, this.modeGain, MUSIC.has(id) && id !== "MUS05", 0);
    this.musicName = id;
    this.musicSrc = node.src;
    this.musicGain = node.gain;
    const t = this.ctx.currentTime;
    node.gain.gain.setValueAtTime(0, t);
    node.gain.gain.linearRampToValueAtTime(1, t + 0.5);
    if (prev) {
      prev.gain.cancelScheduledValues(t);
      prev.gain.setValueAtTime(prev.gain.value, t);
      prev.gain.linearRampToValueAtTime(0, t + 0.45);
      const stop = prevSrc;
      setTimeout(() => {
        try { stop.stop(); } catch { /* já parou */ }
      }, 520);
    }
  }

  stopMusic() {
    if (!this.musicSrc) return;
    try { this.musicSrc.stop(); } catch { /* já parou */ }
    this.musicSrc = null;
    this.musicGain = null;
    this.musicName = "";
  }

  /** Toca uma fala gravada e resolve quando ela termina ou é interrompida. */
  playLine(id, _text, ms) {
    this.stopVoice();
    if (this.buffers.has(id) && this.unlocked && this.sound !== "off") {
      return this._playBuffer(id, ms);
    }
    return this._wait(ms);
  }

  stopVoice() {
    if (this._voiceStop) this._voiceStop();
  }

  _playBuffer(id, ms) {
    const node = this._spawn(id, this.voiceGain, false, 1);
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        this._voiceStop = null;
        resolve();
      };
      node.src.onended = finish;
      this._voiceStop = () => {
        try { node.src.stop(); } catch { /* já parou */ }
        finish();
      };
      setTimeout(finish, (ms || 4000) + 600);
    });
  }

  _wait(ms) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        this._voiceStop = null;
        resolve();
      };
      const timer = setTimeout(finish, ms || 400);
      this._voiceStop = () => {
        clearTimeout(timer);
        finish();
      };
    });
  }

  _spawn(id, dest, loop, volume) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.get(id);
    src.loop = !!loop;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(dest);
    src.start();
    return { src, gain };
  }
}
