// Lengths are CSS pixels, speeds are pixels per second.
export const snowConfig = {
  maxPixelRatio: 2,
  maxArea: 2_800_000,
  cursorRadius: 105,
  cursorSpeed: 42,
  layers: [
    { depth: 'background', perMegapixel: 135, radius: [0.45, 1], speed: [9, 21], opacity: [0.18, 0.42], drift: 5, softness: 0.7 },
    { depth: 'midground', perMegapixel: 78, radius: [1, 1.9], speed: [21, 39], opacity: [0.38, 0.75], drift: 12, softness: 0.5 },
    { depth: 'foreground', perMegapixel: 25, radius: [2, 4.4], speed: [38, 62], opacity: [0.32, 0.68], drift: 16, softness: 0.12 },
  ],
} as const
