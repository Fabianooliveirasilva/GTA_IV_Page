import { afterEach, describe, expect, it, vi } from 'vitest';
import { measureStroke, zoomToCover } from '../../src/animation/zoom.ts';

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

describe('measureStroke', () => {
  const frame = { width: 1440, height: 900 };

  function windowWithLetters() {
    document.body.innerHTML =
      '<svg><mask><text style="transform: translateX(201.6px); font-size: 540px">VI</text></mask></svg>';
    return document.querySelector('svg')!;
  }

  /** The numbers Chromium reports for "VI" and "I" in Big Shoulders Display 900 at 540 px. */
  function stubCanvas(metrics: Record<string, Partial<TextMetrics>> | null) {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () =>
        (metrics && {
          font: '',
          measureText: (text: string) => metrics[text],
        }) as unknown as RenderingContext,
    );
    vi.stubGlobal(
      'DOMMatrix',
      class {
        m41: number;
        constructor(value: string) {
          this.m41 = Number(/translateX\(([\d.]+)px\)/.exec(value)?.[1] ?? 0);
        }
      },
    );
  }

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('places the I the way the stylesheet places the letters, then narrows it for safety', () => {
    stubCanvas({
      VI: {
        width: 391,
        actualBoundingBoxRight: 377,
        fontBoundingBoxAscent: 531,
        fontBoundingBoxDescent: 115,
      },
      I: {
        width: 126,
        actualBoundingBoxLeft: -16,
        actualBoundingBoxRight: 110,
        actualBoundingBoxAscent: 439,
        actualBoundingBoxDescent: 0,
      },
    });
    const stroke = measureStroke(windowWithLetters(), frame);

    // Ink 94 px wide centred on 1056.1 (720 + 201.6 shift − 195.5 + 377 − 47), cap height 439 px.
    const centreX = stroke.left + stroke.width / 2;
    expect(centreX).toBeCloseTo(1056.1, 1);
    expect(stroke.width).toBeCloseTo(94 * 0.75, 5);
    expect(stroke.top + stroke.height / 2).toBeCloseTo(586 - 439 / 2, 5);
    expect(stroke.height).toBeCloseTo(439 * 0.9, 5);
  });

  it('stays inside the letter when the canvas reports the advance box as ink', () => {
    // WebKit on Linux, Big Shoulders Display 900 at 420 px: both bounds are the advance box,
    // while the painted "I" is about 63 px wide.
    stubCanvas({
      VI: {
        width: 304,
        actualBoundingBoxRight: 304,
        fontBoundingBoxAscent: 413,
        fontBoundingBoxDescent: 90,
      },
      I: {
        width: 96.6,
        actualBoundingBoxLeft: 0,
        actualBoundingBoxRight: 96.6,
        actualBoundingBoxAscent: 342,
        actualBoundingBoxDescent: 0,
      },
    });
    expect(measureStroke(windowWithLetters(), frame).width).toBeLessThan(63);
  });

  it('falls back to a centred stroke where there is no canvas', () => {
    stubCanvas(null);
    const stroke = measureStroke(windowWithLetters(), frame);
    expect(stroke.left + stroke.width / 2).toBeCloseTo(720, 5);
    expect(stroke.width).toBeGreaterThan(0);
  });

  it('falls back when the letter has no ink', () => {
    stubCanvas({
      VI: { width: 0, fontBoundingBoxAscent: 0, fontBoundingBoxDescent: 0 },
      I: { actualBoundingBoxLeft: 0, actualBoundingBoxRight: 0 },
    });
    expect(measureStroke(windowWithLetters(), frame).width).toBeCloseTo(1440 * 0.04, 5);
  });
});
