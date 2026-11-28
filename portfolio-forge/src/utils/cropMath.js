// Geometry for the profile-picture cropper. Offsets are fractions of the output size, in screen space.
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

export const rotatedSize = (w, h, rotation) => (rotation % 180 === 0 ? { rw: w, rh: h } : { rw: h, rh: w });

// Scale that makes the (rotated) image just cover a square of `size`, times the user's zoom.
export function coverScale(w, h, rotation, size, zoom) {
  const { rw, rh } = rotatedSize(w, h, rotation);
  return (size / Math.min(rw, rh)) * Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

// Keeps the image covering the whole square so no empty edge can appear.
export function clampOffset({ w, h, rotation, size, zoom, ox, oy }) {
  const { rw, rh } = rotatedSize(w, h, rotation);
  const s = coverScale(w, h, rotation, size, zoom);
  const maxX = Math.max(0, (rw * s - size) / 2 / size);
  const maxY = Math.max(0, (rh * s - size) / 2 / size);
  return { ox: Math.min(maxX, Math.max(-maxX, ox)), oy: Math.min(maxY, Math.max(-maxY, oy)) };
}
