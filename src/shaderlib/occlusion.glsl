// Occlusion measured in the scene itself, with rays or with the distance field. Include after a scene.

// How much one ray is blocked: 1 by something near, fading to 0 at the end of its reach.
float blocking(vec3 p, vec3 dir, float reach) {
  float t = 0.02;
  for (int i = 0; i < 40; i++) {
    float d = map(p + dir * t).x;
    if (d < 0.004) return reachFade(t, reach);
    t += d;
    if (t > reach) break;
  }
  return 0.0;
}

const int OCCLUSION_RAYS = 4;

// The share of short rays that get away. 1 is fully open. A few rays each frame: the frames are averaged.
// "key" says whose rays these are, most often the pixel.
float tracedOpenness(vec3 p, vec3 n, float reach, vec2 key) {
  float open = 0.0;
  for (int i = 0; i < OCCLUSION_RAYS; i++) {
    open += 1.0 - blocking(p + n * 0.01, cosineDirection(n, rand2(key, u_frame, i, OCCLUSION_RAYS)), reach);
  }
  return open / float(OCCLUSION_RAYS);
}

// The same, and the average direction of the rays that got away: the bent normal.
float tracedOpenness(vec3 p, vec3 n, float reach, vec2 key, out vec3 bent) {
  const int RAYS = 16;
  float open = 0.0;
  bent = vec3(0.0);
  for (int i = 0; i < RAYS; i++) {
    vec3 dir = cosineDirection(n, rand2(key, u_frame, i, RAYS));
    float clear = 1.0 - blocking(p + n * 0.01, dir, reach);
    open += clear;
    bent += dir * clear;
  }
  bent = open > 0.0 ? normalize(bent) : n;
  return open / float(RAYS);
}

// Openness from the distance field: step out along the normal and see how much nearer other surfaces are
// than they would be on open ground. No rays and no noise.
float fieldOpenness(vec3 p, vec3 n) {
  float closed = 0.0;
  float weight = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.03 + 0.14 * float(i);
    closed += (h - map(p + n * h).x) * weight;
    weight *= 0.7;
  }
  return saturate(1.0 - 2.2 * closed);
}
