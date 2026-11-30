/** Screen artwork for the 3D phone, painted on 2D canvases (sized to the screen's real aspect). */
export const SW = 720;
export const SH = 1572;

function base() {
  const c = document.createElement("canvas");
  c.width = SW;
  c.height = SH;
  return [c, c.getContext("2d")!] as const;
}
const font = () => getComputedStyle(document.documentElement).getPropertyValue("--font-host").trim() || "system-ui, sans-serif";
const mono = () => getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace";

function island(g: CanvasRenderingContext2D) {
  g.fillStyle = "#000";
  g.beginPath();
  g.roundRect(SW / 2 - 118, 34, 236, 70, 35);
  g.fill();
}
function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) {
  const rg = g.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, col);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, SW, SH);
}

/** Lock screen: white melting into TMS red — the same light the page is set in. */
export function lockScreen(store: string) {
  const [c, g] = base();
  const bg = g.createLinearGradient(0, 0, 0, SH);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(0.45, "#fdeaea");
  bg.addColorStop(0.8, "#f08a8d");
  bg.addColorStop(1, "#e31e24");
  g.fillStyle = bg;
  g.fillRect(0, 0, SW, SH);
  glow(g, 180, 1200, 600, "rgba(227,30,36,0.35)");
  glow(g, 580, 1420, 520, "rgba(181,18,27,0.45)");
  glow(g, 360, 300, 420, "rgba(255,255,255,0.8)");
  island(g);
  g.fillStyle = "rgba(17,17,17,0.7)";
  g.textAlign = "center";
  g.font = `400 34px ${font()}`;
  g.fillText(store, SW / 2, 250);
  g.fillStyle = "#111";
  g.font = `300 236px ${font()}`;
  g.fillText("9:41", SW / 2, 480);
  for (const x of [118, SW - 118]) {
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.beginPath();
    g.arc(x, SH - 150, 52, 0, 7);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.beginPath();
  g.roundRect(SW / 2 - 120, SH - 34, 240, 10, 5);
  g.fill();
  return c;
}

/** Diagnostics screen: what "Certified Renewed" means, on the device itself. */
export function gradeScreen() {
  const [c, g] = base();
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, SW, SH);
  glow(g, SW / 2, 380, 520, "rgba(227,30,36,0.08)");
  island(g);
  g.textAlign = "left";
  g.fillStyle = "#e31e24";
  g.beginPath();
  g.arc(70, 250, 9, 0, 7);
  g.fill();
  g.font = `400 26px ${mono()}`;
  g.letterSpacing = "4px";
  g.fillText("CERTIFIED RENEWED", 94, 259);
  g.letterSpacing = "0px";
  g.fillStyle = "#111";
  g.font = `400 150px ${font()}`;
  g.fillText("Superb", 56, 420);
  g.fillStyle = "#666";
  g.font = `400 30px ${font()}`;
  g.fillText("Battery health", 60, 525);
  g.textAlign = "right";
  g.fillStyle = "#111";
  g.fillText("94%", SW - 60, 525);
  g.fillStyle = "#eeeeee";
  g.beginPath();
  g.roundRect(60, 555, SW - 120, 14, 7);
  g.fill();
  const bar = g.createLinearGradient(60, 0, SW - 60, 0);
  bar.addColorStop(0, "#b5121b");
  bar.addColorStop(1, "#e31e24");
  g.fillStyle = bar;
  g.beginPath();
  g.roundRect(60, 555, (SW - 120) * 0.94, 14, 7);
  g.fill();
  ["Display", "Battery", "Cameras", "Audio", "Sensors", "Body & ports"].forEach((t, i) => {
    const y = 700 + i * 112;
    g.fillStyle = "rgba(0,0,0,0.08)";
    g.fillRect(60, y - 62, SW - 120, 1.5);
    g.textAlign = "left";
    g.fillStyle = "#111";
    g.font = `400 40px ${font()}`;
    g.fillText(t, 60, y);
    g.textAlign = "right";
    g.fillStyle = "#e31e24";
    g.font = `400 30px ${font()}`;
    g.fillText("Passed", SW - 60, y);
  });
  g.textAlign = "center";
  g.fillStyle = "#666";
  g.font = `400 28px ${mono()}`;
  g.fillText("32 / 32 CHECKS", SW / 2, SH - 120);
  return c;
}

/** Final screen: the store greets its new owner. */
export function welcomeScreen(store: string, logo?: HTMLImageElement) {
  const [c, g] = base();
  const bg = g.createLinearGradient(0, 0, 0, SH);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(1, "#fbecec");
  g.fillStyle = bg;
  g.fillRect(0, 0, SW, SH);
  glow(g, SW / 2, 760, 560, "rgba(227,30,36,0.10)");
  island(g);
  if (logo?.complete && logo.naturalWidth) {
    // the store's logo, tinted TMS red
    const w = 440, h = (w * logo.naturalHeight) / logo.naturalWidth;
    const t = document.createElement("canvas");
    t.width = w;
    t.height = h;
    const tg = t.getContext("2d")!;
    tg.drawImage(logo, 0, 0, w, h);
    tg.globalCompositeOperation = "source-in";
    tg.fillStyle = "#e31e24";
    tg.fillRect(0, 0, w, h);
    g.drawImage(t, (SW - w) / 2, 330);
  }
  g.textAlign = "center";
  let y = 620;
  if (!logo?.naturalWidth) {
    // no logo image: write the name instead
    g.fillStyle = "#111";
    g.font = `400 92px ${font()}`;
    const words = store.split(" ");
    const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [store];
    lines.forEach((l, i) => g.fillText(l, SW / 2, 660 + i * 100));
    y = 680 + lines.length * 100;
  }
  g.fillStyle = "#111";
  g.font = `400 64px ${font()}`;
  g.fillText("Welcome home.", SW / 2, y + 60);
  g.fillStyle = "#666";
  g.font = `400 30px ${font()}`;
  g.fillText("Egra · Digha More", SW / 2, y + 120);
  g.fillStyle = "rgba(10,10,11,0.75)";
  g.beginPath();
  g.roundRect(SW / 2 - 120, SH - 34, 240, 10, 5);
  g.fill();
  return c;
}
