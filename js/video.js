/** Draws a white-background video onto a canvas with the white keyed out. */
export class KeyedPlayer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { willReadFrequently: true });
    this.video = null;
    this.running = false;
    this._raf = 0;
    this.onFrame = null;
  }

  attach(video) {
    this.video = video;
    const fit = () => {
      const crop = this.crop;
      const vw = (video.videoWidth || 480) * (crop?.w || 1);
      const vh = (video.videoHeight || 720) * (crop?.h || 1);
      const width = this.maxWidth || 420;
      this.canvas.width = width;
      this.canvas.height = Math.max(1, Math.round(width * (vh / vw)));
    };
    if (video.videoWidth) fit();
    else video.addEventListener("loadedmetadata", fit, { once: true });
  }

  start() {
    if (this.running) return;
    this.running = true;
    const step = () => {
      if (!this.running) return;
      this.draw();
      this._raf = requestAnimationFrame(step);
    };
    step();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this._raf);
  }

  draw() {
    const video = this.video;
    if (!video || video.readyState < 2 || !this.canvas.width) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const crop = this.crop;
    if (crop && video.videoWidth) {
      this.ctx.drawImage(
        video,
        crop.x * video.videoWidth,
        crop.y * video.videoHeight,
        crop.w * video.videoWidth,
        crop.h * video.videoHeight,
        0, 0, w, h
      );
    } else {
      this.ctx.drawImage(video, 0, 0, w, h);
    }
    const frame = this.ctx.getImageData(0, 0, w, h);
    const d = frame.data;
    const white = this.white || 236;
    const slack = this.whiteSlack || 18;
    const band = this.band || 8;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const min = r < g ? (r < b ? r : b) : g < b ? g : b;
      const max = r > g ? (r > b ? r : b) : g > b ? g : b;
      if (min > white && max - min < slack) {
        const over = min - white;
        d[i + 3] = over >= band ? 0 : (255 * (1 - over / band)) | 0;
      }
    }
    this.applyMask(d, w, h);
    this.ctx.putImageData(frame, 0, 0);
    if (this.onFrame) this.onFrame();
  }

  /** Softens a crop edge and fades the frame border so a white matte cannot show as a box. */
  applyMask(d, w, h) {
    const mask = this.mask;
    const inset = this.inset || 0;
    if (!mask && !inset) return;
    const left = (mask?.left || 0) * w;
    const right = (mask?.right || 0) * w;
    const bottom = (mask?.bottom || 0) * h;
    const edge = inset * Math.min(w, h);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        let m = 1;
        if (left > 0 && x < left) m *= smooth(x / left);
        if (right > 0 && x > w - right) m *= smooth((w - 1 - x) / right);
        if (bottom > 0 && y > h - bottom) m *= smooth((h - 1 - y) / bottom);
        if (edge > 0) {
          const near = Math.min(x, y, w - 1 - x, h - 1 - y);
          if (near < edge) m *= smooth(near / edge);
        }
        if (m < 1) {
          const i = (y * w + x) * 4 + 3;
          d[i] = (d[i] * m) | 0;
        }
      }
    }
  }
}

function smooth(t) {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * (3 - 2 * x);
}
