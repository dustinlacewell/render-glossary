// An overcast day: bright even sky, weak sun. Ambient occlusion shows best in this light,
// because nearly all the light is sky light. Include this before "sky".
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.4, 0.85, 0.5))
#endif
#ifndef SUN_COL
#define SUN_COL vec3(0.4, 0.39, 0.36)
#endif
#define SKY_ZENITH vec3(0.6, 0.63, 0.67)
#define SKY_HORIZON vec3(0.55, 0.56, 0.58)
#define SKY_GROUND vec3(0.27, 0.27, 0.26)
