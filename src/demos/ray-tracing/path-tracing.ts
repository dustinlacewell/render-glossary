import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/lamproom',
  camera: {
    target: [0, 1.4, 0],
    distance: 6.8,
    focal: 2.2,
    yaw: 0,
    pitch: 0.1,
    yawRange: [-0.45, 0.45],
    pitchRange: [0.0, 0.5],
  },
  compare: { control: 'method', off: 0 },
  controls: [{ kind: 'choice', id: 'method', label: 'Method', options: ['Classic ray tracing', 'Path tracing'], value: 1 }],
  shade: `
    // Classic ray tracing follows mirrors and glass only, treats the lamp as a point, and adds a flat fill.
    // Path tracing lets every surface send the path on in a random direction, and averages many paths.
    PathOptions classic = PathOptions(6, true, true, false, vec3(0.12), false, 0.0);
    PathOptions paths = PathOptions(6, true, false, true, vec3(0.0), false, 0.0);
    if (u_method > 0.5) col = pathLight(ro, rd, paths, key, u_frame);
    else col = pathLight(ro, rd, classic, key, u_frame);`,
});
