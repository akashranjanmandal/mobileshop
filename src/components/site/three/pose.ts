/** Target pose for the 3D phone. GSAP scrubs these numbers on scroll; the scene eases toward them every frame. */
export const pose = {
  x: 1.55, // world units; centred on phones by the scene
  y: 0,
  my: -1.36, // vertical offset on phones: below the headline in the opening, above the captions after
  rx: 0.06,
  ry: -0.42,
  rz: 0.07,
  s: 1,
  screen: 0, // 0 lock → 1 diagnostics → 2 welcome
  scan: 0, // 0..1 scan band travelling down the phone
  scanOn: 0, // band opacity
};
export type Pose = typeof pose;

/** Asks the 3D scene for a new frame (phones render on demand, not 60 times a second). */
export const scene = { kick: () => {} };
