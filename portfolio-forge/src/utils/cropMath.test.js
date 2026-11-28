import { coverScale, clampOffset, rotatedSize } from './cropMath';

test('cover scale fills the square and rotation swaps the sides', () => {
  expect(coverScale(1000, 500, 0, 400, 1)).toBeCloseTo(0.8);   // short side 500 -> 400
  expect(coverScale(1000, 500, 90, 400, 1)).toBeCloseTo(0.8);  // still short side
  expect(rotatedSize(1000, 500, 90)).toEqual({ rw: 500, rh: 1000 });
  expect(coverScale(1000, 500, 0, 400, 2)).toBeCloseTo(1.6);
  expect(coverScale(1000, 500, 0, 400, 99)).toBeCloseTo(3.2);  // zoom is capped at 4x
});

test('offsets cannot expose an empty edge', () => {
  // 1000x500 at 400px: scaled width 800 -> can pan 200px each way = 0.5 of size; height cannot pan
  const r = clampOffset({ w: 1000, h: 500, rotation: 0, size: 400, zoom: 1, ox: 5, oy: 5 });
  expect(r.ox).toBeCloseTo(0.5);
  expect(r.oy).toBe(0);
  expect(clampOffset({ w: 1000, h: 500, rotation: 0, size: 400, zoom: 1, ox: -9, oy: 0 }).ox).toBeCloseTo(-0.5);
});
