/**
 * Halftone dot field on a <canvas>. Draws a photo as a grid of dots sized by tone.
 * Animate the public fields (intro, scatter, fade, ink, focus) and call draw() — or let start() keep it live.
 */
type Cell = { x: number; y: number; r: number; c: string; d: number; vx: number; vy: number };

export class Halftone {
  intro = 0; // 0..1 dots grow outward from the centre
  scatter = 0; // 0..1 dots drift apart
  fade = 0; // 0..1 dots disappear
  ink = 0; // 0 light dots (for dark grounds) → 1 dark dots (for light grounds)
  colour = false; // use the photo's own colours
  breathe = true;
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private src: CanvasImageSource | null = null;
  private cells: Cell[] = [];
  private step = 10;
  private px = -1e4;
  private py = -1e4;
  private raf = 0;
  private alive = false;
  private ro: ResizeObserver;

  constructor(canvas: HTMLCanvasElement, private fit = 0.78) {
    this.cv = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.ro = new ResizeObserver(() => this.layout());
    this.ro.observe(canvas);
  }

  load(url?: string) {
    if (!url) {
      this.src = silhouette();
      this.layout();
      return;
    }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      this.src = img;
      this.layout();
    };
    img.onerror = () => this.load();
    img.src = url;
  }

  pointer(x: number, y: number) {
    const r = this.cv.getBoundingClientRect();
    this.px = (x - r.left) * this.dpr;
    this.py = (y - r.top) * this.dpr;
  }

  start() {
    if (this.alive) return;
    this.alive = true;
    const loop = (t: number) => {
      this.draw(t);
      if (this.alive) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
  }
  destroy() {
    this.stop();
    this.ro.disconnect();
  }

  private get dpr() {
    return Math.min(devicePixelRatio || 1, 2);
  }

  /** Sample the source once per size: one cell per grid point, keyed-out background skipped. */
  private layout() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight;
    if (!w || !h || !this.src) return;
    const dpr = this.dpr;
    this.cv.width = w * dpr;
    this.cv.height = h * dpr;
    // ~190 dots across the short side, never smaller than 4 css px
    this.step = Math.max(4, Math.min(w, h * 1.4) / 190) * dpr;
    const cols = Math.floor(this.cv.width / this.step), rows = Math.floor(this.cv.height / this.step);
    const sw = (this.src as HTMLImageElement).naturalWidth || (this.src as HTMLCanvasElement).width;
    const sh = (this.src as HTMLImageElement).naturalHeight || (this.src as HTMLCanvasElement).height;
    const s = Math.min((cols * this.fit) / sw, (rows * this.fit) / sh);
    const dw = sw * s, dh = sh * s;
    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const o = off.getContext("2d", { willReadFrequently: true })!;
    o.drawImage(this.src, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
    const data = o.getImageData(0, 0, cols, rows).data;
    const cx = cols / 2, cy = rows / 2, maxD = Math.hypot(cx, cy);
    this.cells = [];
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, a = data[i + 3] / 255;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
        if (a < 0.2 || (l > 0.9 && sat < 0.08)) continue; // transparent or white studio background
        const ang = Math.random() * Math.PI * 2, sp = 0.4 + Math.random();
        this.cells.push({
          x: (x + 0.5) * this.step,
          y: (y + 0.5) * this.step,
          r: 0.28 + 0.72 * Math.pow(l, 0.85),
          c: `${Math.min(255, r * 1.15) | 0},${Math.min(255, g * 1.15) | 0},${Math.min(255, b * 1.15) | 0}`,
          d: Math.hypot(x - cx, y - cy) / maxD,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
        });
      }
    this.draw(performance.now());
  }

  draw(t = performance.now()) {
    const { ctx, cv, step } = this;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (this.fade >= 1) return;
    const R = step * 0.5, reach = step * 9, spread = Math.max(cv.width, cv.height) * 0.6;
    const light = Math.round(255 - this.ink * 245);
    const mono = `${light},${light},${light + Math.round(this.ink * 2)}`;
    const alpha = 1 - this.fade;
    for (const c of this.cells) {
      const g = Math.min(1, Math.max(0, (this.intro * 1.35 - c.d) / 0.35));
      if (g <= 0) continue;
      let x = c.x + c.vx * this.scatter * spread, y = c.y + c.vy * this.scatter * spread;
      let r = R * c.r * g;
      if (this.breathe) r *= 0.92 + 0.08 * Math.sin(t / 900 + c.d * 9);
      const dx = x - this.px, dy = y - this.py, dist = Math.hypot(dx, dy);
      if (dist < reach) {
        const f = 1 - dist / reach;
        x += (dx / (dist || 1)) * f * step * 2.2;
        y += (dy / (dist || 1)) * f * step * 2.2;
        r *= 1 + f * 0.5;
      }
      ctx.fillStyle = `rgba(${this.colour ? c.c : mono},${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.min(r, R * 1.05), 0, 6.2832);
      ctx.fill();
    }
  }
}

/** Fallback subject until the store uploads photos: the back of a phone, drawn in greys. */
function silhouette() {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 800;
  const g = c.getContext("2d")!;
  const body = g.createLinearGradient(0, 0, 400, 800);
  body.addColorStop(0, "#b9b9be");
  body.addColorStop(0.5, "#5d5d63");
  body.addColorStop(1, "#2b2b30");
  g.fillStyle = body;
  g.beginPath();
  g.roundRect(20, 20, 360, 760, 62);
  g.fill();
  g.fillStyle = "#86868c";
  g.beginPath();
  g.roundRect(46, 46, 170, 170, 44);
  g.fill();
  for (const [x, y] of [
    [92, 92],
    [92, 170],
    [170, 131],
  ]) {
    g.fillStyle = "#1d1d21";
    g.beginPath();
    g.arc(x, y, 30, 0, 7);
    g.fill();
    g.fillStyle = "#d8d8dc";
    g.beginPath();
    g.arc(x - 8, y - 8, 6, 0, 7);
    g.fill();
  }
  return c;
}
