interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ZoomTarget {
  originX: number;
  originY: number;
  scale: number;
}

/**
 * Scale and origin that grow a stroke until it covers the whole frame: the origin is the stroke's
 * centre, and the scale is whatever carries its nearest edges past the farthest frame edges.
 */
export function zoomToCover(frame: { width: number; height: number }, stroke: Box): ZoomTarget {
  const originX = stroke.left + stroke.width / 2;
  const originY = stroke.top + stroke.height / 2;
  const reachX = Math.max(originX, frame.width - originX);
  const reachY = Math.max(originY, frame.height - originY);
  const scale = Math.max(reachX / (stroke.width / 2), reachY / (stroke.height / 2)) * 1.05;
  return { originX, originY, scale };
}

/**
 * The box of the "I" stroke in the window's own coordinates. Text inside a <mask> has no layout
 * box, so the glyph is measured with the same font on a canvas and placed the way the stylesheet
 * places it: centred, shifted by the text's CSS transform, with the em box middle on 42% of the height.
 */
export function measureStroke(svg: SVGSVGElement, frame: { width: number; height: number }): Box {
  const letters = svg.querySelector<SVGTextElement>('mask text');
  const pen = document.createElement('canvas').getContext('2d');
  const fallback = {
    left: frame.width * 0.5 - frame.width * 0.02,
    top: frame.height * 0.22,
    width: frame.width * 0.04,
    height: frame.height * 0.4,
  };
  if (!letters || !pen) return fallback;

  const style = getComputedStyle(letters);
  pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const all = pen.measureText(letters.textContent);
  const stroke = pen.measureText('I');
  const shift =
    style.transform && style.transform !== 'none' ? new DOMMatrix(style.transform).m41 : 0;
  const centre = frame.width / 2 + shift;
  const inkRight = centre - all.width / 2 + all.actualBoundingBoxRight;
  const inkWidth = stroke.actualBoundingBoxLeft + stroke.actualBoundingBoxRight;
  const baseline =
    frame.height * 0.42 + (all.fontBoundingBoxAscent - all.fontBoundingBoxDescent) / 2;
  const height = stroke.actualBoundingBoxAscent + stroke.actualBoundingBoxDescent;

  if (!(inkWidth > 0) || !(height > 0)) return fallback;
  // The zoom multiplies any measuring error by its own scale (about 25), and the browser's glyph
  // placement differs from the canvas by a few pixels. Aiming at a narrower stroke than the
  // measured one keeps the whole screen inside the real letter.
  // WebKit on Linux reports the advance box as the ink, about half as wide again as the real stroke,
  // so the aim is also held to a share of the advance. Honest ink bounds stay under that cap.
  const narrow = Math.min(inkWidth * 0.75, stroke.width * 0.57);
  const short = height * 0.9;
  return {
    left: inkRight - inkWidth / 2 - narrow / 2,
    top: baseline - stroke.actualBoundingBoxAscent + (height - short) / 2,
    width: narrow,
    height: short,
  };
}
