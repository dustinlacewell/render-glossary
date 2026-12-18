// The light on one surface point from one random path, as a real-time ray tracer gets it: far too
// few rays, so the result is noise. Include after a scene of exact shapes and "pathtrace".
// The surface's own colour is left out. The caller keeps it apart and multiplies it back in after
// the light has been cleaned.
#ifndef SIGHT_BOUNCES
#define SIGHT_BOUNCES 3
#endif
// The most light one path may bring back. Zero for no limit.
#ifndef SIGHT_MOST
#define SIGHT_MOST 0.0
#endif

// "reach" gets how far the first ray from the surface went before it met something.
vec3 noisyLight(vec3 p, vec3 n, vec3 rd, Matter m, vec2 key, float number, out float reach) {
  reach = 0.0;
  if (m.kind == LAMP) return m.colour;
  PathOptions o = PathOptions(SIGHT_BOUNCES, true, false, true, vec3(0.0), false, SIGHT_MOST);
  vec3 from = p + n * 1e-3;
  vec3 dir = m.kind == MATTE ? cosineDirection(n, pathRandom(key, number, 0, 0)) : reflect(rd, n);
  Hit h = intersect(from, dir);
  reach = h.t < 0.0 ? 100.0 : h.t;
  // A mirror has no colour of its own to keep apart: what it shows is all there is.
  if (m.kind != MATTE) return m.colour * pathLight(from, dir, o, key + 19.0, number);
  vec3 light = directLight(p, n, pathRandom(key, number, 0, 1));
  // A lamp that the bounce runs into was already counted by the ray sent to the lamp.
  bool lamp = h.t > 0.0 && matterOf(h.id, from + dir * h.t).kind == LAMP;
  if (!lamp) light += pathLight(from, dir, o, key + 19.0, number);
  return light;
}
