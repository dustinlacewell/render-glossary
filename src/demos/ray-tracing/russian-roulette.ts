import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/lamproom',
  camera: {
    target: [0, 1.5, 0],
    distance: 6.2,
    focal: 2.2,
    yaw: 0.2,
    pitch: 0.16,
    yawRange: [-0.45, 0.45],
    pitchRange: [0.0, 0.5],
  },
  compare: { control: 'end', off: 0 },
  caption: { control: 'view', value: 1, text: 'Blue is a short path. Red is a path of eight surfaces or more.' },
  controls: [
    { kind: 'choice', id: 'end', label: 'A path ends', options: ['At a fixed count', 'By Russian roulette'], value: 1 },
    { kind: 'slider', id: 'limit', label: 'Fixed count of bounces', min: 1, max: 6, step: 1, value: 2 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Picture', 'Path lengths'], value: 0 },
  ],
  shade: `
    // A fixed count throws away the light of every longer path, so the picture comes out too dark.
    // Roulette ends a path with a chance that grows as the path gets dim. A path that survives is
    // scaled up by one over its chance. No light is lost on average.
    PathOptions fixedCount = PathOptions(int(u_limit), true, false, true, vec3(0.0), false, 0.0);
    PathOptions roulette = PathOptions(MOST_BOUNCES, true, false, true, vec3(0.0), true, 0.0);
    float met;
    if (u_end > 0.5) col = pathLight(ro, rd, roulette, key, u_frame, met);
    else col = pathLight(ro, rd, fixedCount, key, u_frame, met);
    if (u_view > 0.5) col = heat(met / 8.0);`,
  output: 'fragColor = vec4(col, u_view > 0.5 ? 0.0 : 1.0);',
});
