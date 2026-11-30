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

/** Lock screen: a dawn-sky wallpaper — the same sky the page is set in. */
export function lockScreen(store: string) {
  const [c, g] = base();
  const bg = g.createLinearGradient(0, 0, 0, SH);
  bg.addColorStop(0, "#090e2e");
  bg.addColorStop(0.42, "#2a3a9e");
  bg.addColorStop(0.78, "#b57fc4");
  bg.addColorStop(1, "#ffb9ae");
  g.fillStyle = bg;
  g.fillRect(0, 0, SW, SH);
  glow(g, 160, 1150, 620, "rgba(170,195,255,0.35)");
  glow(g, 600, 1380, 520, "rgba(255,170,190,0.45)");
  glow(g, 360, 300, 420, "rgba(120,140,255,0.25)");
  island(g);
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.textAlign = "center";
  g.font = `400 34px ${font()}`;
  g.fillText(store, SW / 2, 250);
  g.fillStyle = "#fff";
  g.font = `300 236px ${font()}`;
  g.fillText("9:41", SW / 2, 480);
  for (const x of [118, SW - 118]) {
    g.fillStyle = "rgba(255,255,255,0.16)";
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
  g.fillStyle = "#0b0b0e";
  g.fillRect(0, 0, SW, SH);
  glow(g, SW / 2, 380, 520, "rgba(255,59,48,0.16)");
  island(g);
  g.textAlign = "left";
  g.fillStyle = "#ff3b30";
  g.beginPath();
  g.arc(70, 250, 9, 0, 7);
  g.fill();
  g.font = `400 26px ${mono()}`;
  g.letterSpacing = "4px";
  g.fillText("CERTIFIED RENEWED", 94, 259);
  g.letterSpacing = "0px";
  g.fillStyle = "#fff";
  g.font = `400 150px ${font()}`;
  g.fillText("Superb", 56, 420);
  g.fillStyle = "#8a8a8f";
  g.font = `400 30px ${font()}`;
  g.fillText("Battery health", 60, 525);
  g.textAlign = "right";
  g.fillStyle = "#fff";
  g.fillText("94%", SW - 60, 525);
  g.fillStyle = "#232328";
  g.beginPath();
  g.roundRect(60, 555, SW - 120, 14, 7);
  g.fill();
  const bar = g.createLinearGradient(60, 0, SW - 60, 0);
  bar.addColorStop(0, "#2e5bff");
  bar.addColorStop(1, "#ff3b30");
  g.fillStyle = bar;
  g.beginPath();
  g.roundRect(60, 555, (SW - 120) * 0.94, 14, 7);
  g.fill();
  ["Display", "Battery", "Cameras", "Audio", "Sensors", "Body & ports"].forEach((t, i) => {
    const y = 700 + i * 112;
    g.fillStyle = "rgba(255,255,255,0.1)";
    g.fillRect(60, y - 62, SW - 120, 1.5);
    g.textAlign = "left";
    g.fillStyle = "#fff";
    g.font = `400 40px ${font()}`;
    g.fillText(t, 60, y);
    g.textAlign = "right";
    g.fillStyle = "#8a8a8f";
    g.font = `400 30px ${font()}`;
    g.fillText("Passed", SW - 60, y);
  });
  g.textAlign = "center";
  g.fillStyle = "#8a8a8f";
  g.font = `400 28px ${mono()}`;
  g.fillText("32 / 32 CHECKS", SW / 2, SH - 120);
  return c;
}

/** Final screen: the store greets its new owner. */
export function welcomeScreen(store: string) {
  const [c, g] = base();
  const bg = g.createLinearGradient(0, 0, 0, SH);
  bg.addColorStop(0, "#f4f1ec");
  bg.addColorStop(1, "#f3dedd");
  g.fillStyle = bg;
  g.fillRect(0, 0, SW, SH);
  glow(g, SW / 2, 760, 560, "rgba(46,91,255,0.12)");
  island(g);
  g.textAlign = "center";
  g.fillStyle = "#0a0a0b";
  g.font = `400 118px ${font()}`;
  const words = store.split(" ");
  const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [store];
  lines.forEach((l, i) => g.fillText(l, SW / 2, 700 + i * 122 - (lines.length - 1) * 61));
  g.fillStyle = "#6b6a66";
  g.font = `400 36px ${font()}`;
  g.fillText("Welcome home.", SW / 2, 900);
  g.fillStyle = "rgba(10,10,11,0.75)";
  g.beginPath();
  g.roundRect(SW / 2 - 120, SH - 34, 240, 10, 5);
  g.fill();
  return c;
}
