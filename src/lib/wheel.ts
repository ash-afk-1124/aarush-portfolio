type WheelLike = { deltaMode: number; deltaY: number; wheelDeltaY?: number };

/**
 * True for a notched mouse wheel, false for a trackpad or anything uncertain.
 * Trackpads already carry the system's momentum, so they must never be smoothed twice.
 */
export function isNotchedWheel({ deltaMode, deltaY, wheelDeltaY = 0 }: WheelLike): boolean {
  // Firefox reports wheels in lines and trackpads in pixels.
  if (deltaMode !== 0) return true;
  // Chrome and Edge on Windows and Linux: whole notches of 120, unrelated to the pixel distance.
  if (wheelDeltaY !== 0 && wheelDeltaY % 120 === 0 && Math.abs(wheelDeltaY + deltaY * 3) > 0.01) return true;
  // macOS: wheels arrive as 40 times a 16.16 fixed-point number, such as 4.000244140625.
  // Trackpads send whole pixels or simple fractions of one.
  const isSimpleFraction = Number.isInteger(deltaY * 16);
  const steps = (deltaY * 65536) / 40;
  return !isSimpleFraction && Math.abs(steps - Math.round(steps)) < 1e-6;
}
