// How a light sees the scene. A shadow map is the scene's depth drawn from the light.
// Include this after a scene. Before the include, define SHADOW_COLS and SHADOW_ROWS:
// the shadow texture is an atlas of that many views. After it, define lightView(tile).
struct LightView {
  // Orthographic (the sun): the centre of the plane the light looks from. Perspective (a lamp): the lamp.
  vec3 origin;
  // Columns are right, up, and the way the light looks.
  mat3 basis;
  // Orthographic: half the width of the view, in metres. Perspective: the tangent of half the field of view.
  float extent;
  // The farthest distance the map can store.
  float range;
  bool ortho;
};

LightView lightView(int tile);

mat3 lookBasis(vec3 forward) {
  vec3 right = normalize(abs(forward.y) < 0.99 ? cross(forward, vec3(0.0, 1.0, 0.0)) : cross(forward, vec3(1.0, 0.0, 0.0)));
  return mat3(right, cross(right, forward), forward);
}

// The sun's view of a square of ground around a point.
LightView sunView(vec3 focus, float halfSize, float range) {
  return LightView(focus + SUN_DIR * range * 0.5, lookBasis(-SUN_DIR), halfSize, range, true);
}

// A lamp's view toward a target.
LightView lampView(vec3 lamp, vec3 forward, float tanHalfAngle, float range) {
  return LightView(lamp, lookBasis(forward), tanHalfAngle, range, false);
}

vec2 atlasGrid() { return vec2(float(SHADOW_COLS), float(SHADOW_ROWS)); }

// The ray a light sends through one point of its view. xy runs from -1 to 1.
void lightRay(LightView view, vec2 xy, out vec3 ro, out vec3 rd) {
  if (view.ortho) {
    ro = view.origin + (view.basis[0] * xy.x + view.basis[1] * xy.y) * view.extent;
    rd = view.basis[2];
  } else {
    ro = view.origin;
    rd = normalize(view.basis * vec3(xy * view.extent, 1.0));
  }
}

// What one texel of a shadow map stores: how far the light gets through that point, from 0 to 1 of its range.
float lightDepthThrough(LightView view, vec2 xy) {
  vec3 ro;
  vec3 rd;
  lightRay(view, xy, ro, rd);
  int id;
  float t = trace(ro, rd, id);
  if (t < 0.0) return 1.0;
  // The march stops a little short on a surface the light only grazes, and the gap wanders in bands.
  // Step by the gap divided by how squarely the ray meets the surface. On a flat face that lands on it.
  for (int k = 0; k < 2; k++) {
    vec3 p = ro + rd * t;
    t += map(p).x / max(-dot(normalAt(p), rd), 0.08);
  }
  return min(t / view.range, 1.0);
}

// A world point in a light's view: xy from 0 to 1 across the view, z its depth from 0 to 1. z below 0 is behind the light.
vec3 toLight(LightView view, vec3 p) {
  vec3 d = p - view.origin;
  if (view.ortho) {
    return vec3(vec2(dot(d, view.basis[0]), dot(d, view.basis[1])) / view.extent * 0.5 + 0.5, dot(d, view.basis[2]) / view.range);
  }
  vec3 local = d * view.basis;
  if (local.z <= 0.0) return vec3(0.5, 0.5, -1.0);
  return vec3(local.xy / (local.z * view.extent) * 0.5 + 0.5, length(d) / view.range);
}

bool outsideLight(vec3 l) {
  return l.z < 0.0 || l.z > 1.0 || l.x < 0.0 || l.x > 1.0 || l.y < 0.0 || l.y > 1.0;
}

// The whole atlas. The shadow pass draws this.
float shadowAtlasTexel(vec2 uv) {
  vec2 across = uv * atlasGrid();
  vec2 cell = floor(across);
  return lightDepthThrough(lightView(int(cell.x) + int(cell.y) * SHADOW_COLS), fract(across) * 2.0 - 1.0);
}
