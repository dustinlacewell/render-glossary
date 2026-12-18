import type { CameraSpec } from '../demos/types.ts';

/** Orbit camera angles, in radians. The shader chunk "camera" reads them as `u_cam`. */
export interface Orbit {
  yaw: number;
  pitch: number;
}

/** Used by a demo that names no camera. */
export const DEFAULT_CAMERA: CameraSpec = {
  target: [0, 0, 0],
  distance: 5,
  focal: 2.2,
  yaw: 0,
  pitch: 0.3,
  yawRange: [0, 0],
  pitchRange: [0.3, 0.3],
};

const clamp = (value: number, [min, max]: [number, number]): number => Math.min(max, Math.max(min, value));

export const startOrbit = (camera: CameraSpec): Orbit => ({ yaw: camera.yaw, pitch: camera.pitch });

/** Turn the camera inside the limits of its spec. */
export function turn(orbit: Orbit, dYaw: number, dPitch: number, camera: CameraSpec): Orbit {
  return {
    yaw: clamp(orbit.yaw + dYaw, camera.yawRange),
    pitch: clamp(orbit.pitch + dPitch, camera.pitchRange),
  };
}

const SWAY_SPEED = 0.6;

/** The yaw to draw with at a time: the orbit yaw plus the automatic swing. */
export const swayedYaw = (orbit: Orbit, camera: CameraSpec, seconds: number): number =>
  orbit.yaw + (camera.sway ?? 0) * Math.sin(seconds * SWAY_SPEED);
