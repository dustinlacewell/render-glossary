import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/lamproom',
  camera: {
    target: [0, 1.3, 0],
    distance: 6.4,
    focal: 2.2,
    yaw: 0.12,
    pitch: 0.12,
    yawRange: [-0.45, 0.45],
    pitchRange: [0.0, 0.5],
  },
  compare: { control: 'spp', off: 0 },
  // The noise is the subject, so no frames are averaged.
  single: true,
  controls: [{ kind: 'choice', id: 'spp', label: 'Samples per pixel', options: ['1', '4', '16', '64'], value: 2 }],
  shade: `
    PathOptions o = PathOptions(4, true, false, true, vec3(0.0), false, 0.0);
    int samples = int(pow(4.0, u_spp) + 0.5);
    for (int s = 0; s < 64; s++) {
      if (s >= samples) break;
      col += pathLight(ro, rd, o, key, u_frame * float(samples) + float(s));
    }
    col /= float(samples);`,
});
