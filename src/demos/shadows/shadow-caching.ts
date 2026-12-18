import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  animate: true,
  scene: 'scenes/yard',
  camera: {
    target: [0.3, 0.6, 0.4],
    distance: 7,
    focal: 2.2,
    yaw: 0.3,
    pitch: 0.55,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'cache', off: 0 },
  caption: { control: 'view', value: 0, text: 'The shadow map. Red texels were drawn again this frame. Green ones were kept.' },
  controls: [
    { kind: 'toggle', id: 'cache', label: 'Shadow caching', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Map updates', 'Lit'], value: 0 },
  ],
  // Only the ball moves. Everything else in the yard stands still.
  before: 'moved = vec3(-1.2 + 1.2 * sin(u_time * 0.9), 0.0, -0.8 + 0.8 * cos(u_time * 0.9));',
  lightView: sunMap('vec3(0.0)', 5),
  helpers: `
// True for the part of the map that the moving ball can change: the patch around where the sun sees it.
bool redrawn(vec2 mapUv) {
  if (u_cache < 0.5) return true;
  vec3 ball = toLight(lightView(0), vec3(1.9, 0.4, 1.0) + moved);
  return distance(mapUv, ball.xy) < 0.075;
}`,
  lit: 'lit = shadowPCF(0, h.p + h.n * 0.03, 0.05, 448.0, 1);',
  output: `
  vec3 picture = shadowMapPicture(uv) * (redrawn(uv) ? vec3(1.0, 0.35, 0.3) : vec3(0.4, 0.9, 0.45));
  fragColor = u_view < 0.5 ? vec4(picture, 0.0) : vec4(col, 1.0);`,
});
