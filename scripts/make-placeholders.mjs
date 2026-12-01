// Deterministic, original gradient images used in CI and visual tests. No text (system fonts
// differ between machines) and no third-party artwork.
const SKIES = [
  ['#1E9FC2', '#FF9A4D'],
  ['#FF9A4D', '#FF7A93'],
  ['#FF7A93', '#5A2E6E'],
  ['#7B4BF0', '#0B1433'],
  ['#0B1433', '#1C1A29'],
];

/**
 * @param {number} index picks the colour pair
 * @param {number} width
 * @param {number} height
 * @returns {Buffer} SVG source
 */
export function placeholderSource(index, width, height) {
  const [top, bottom] = /** @type {[string, string]} */ (SKIES[index % SKIES.length]);
  const sunX = Math.round(width * (0.2 + (index % 4) * 0.2));
  const horizon = Math.round(height * 0.68);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
      `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>` +
      `</linearGradient></defs>` +
      `<rect width="${width}" height="${height}" fill="url(#sky)"/>` +
      `<circle cx="${sunX}" cy="${horizon}" r="${Math.round(Math.min(width, height) * 0.18)}" fill="#FBF1EC" opacity="0.7"/>` +
      `<rect y="${horizon}" width="${width}" height="${height - horizon}" fill="#0B1433" opacity="0.75"/>` +
      `</svg>`,
  );
}
