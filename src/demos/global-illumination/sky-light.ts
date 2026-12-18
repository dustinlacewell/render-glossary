import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/porch',
  defines: `
vec3 skyTop() {
  return u_sky < 0.5 ? vec3(0.75, 0.77, 0.8) : u_sky < 1.5 ? vec3(0.2, 0.42, 0.95) : vec3(0.15, 0.14, 0.4);
}
vec3 skyEdge() {
  return u_sky < 0.5 ? vec3(0.85, 0.86, 0.88) : u_sky < 1.5 ? vec3(0.8, 0.9, 1.0) : vec3(1.3, 0.6, 0.25);
}
#define SKY_ZENITH skyTop()
#define SKY_HORIZON skyEdge()
#define BOUNCE_RAYS 4`,
  camera: {
    target: [0, 1.1, 0],
    distance: 9,
    focal: 2.2,
    yaw: 0.35,
    pitch: 0.2,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.05, 1.0],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Light from the sky', options: ['One flat colour', 'Sky light'], value: 1 },
    { kind: 'choice', id: 'sky', label: 'Sky', options: ['Overcast', 'Clear', 'Dusk'], value: 0 },
  ],
  shade: `
    // The flat colour is the average of the sky, the same for every surface.
    // Sky light asks how much of the sky each point can see, and which part.
    vec3 flatSky = 0.5 * (SKY_ZENITH + SKY_HORIZON);
    col = h.s.albedo * (u_light > 0.5 ? gatheredLight(h.p, h.n, 2, key) : flatSky);`,
});
