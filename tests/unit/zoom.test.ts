import { describe, expect, it } from 'vitest';
import { zoomToCover } from '../../src/animation/zoom.ts';

const frame = { width: 1000, height: 800 };

describe('zoomToCover', () => {
  it('zooms from the stroke centre until the stroke covers the farthest edge', () => {
    const zoom = zoomToCover(frame, { left: 480, top: 200, width: 40, height: 400 });
    expect(zoom.originX).toBe(500);
    expect(zoom.originY).toBe(400);
    // Farthest edge 500 px away, half stroke 20 px wide: 25 × 1.05.
    expect(zoom.scale).toBeCloseTo(26.25, 5);
  });

  it('uses the farther edge when the stroke is off-centre', () => {
    const zoom = zoomToCover(frame, { left: 100, top: 200, width: 40, height: 400 });
    expect(zoom.originX).toBe(120);
    expect(zoom.scale).toBeCloseTo((880 / 20) * 1.05, 5);
  });

  it('covers the tighter axis of a wide stroke', () => {
    const zoom = zoomToCover(frame, { left: 0, top: 380, width: 1000, height: 40 });
    expect(zoom.scale).toBeCloseTo((400 / 20) * 1.05, 5);
  });
});
