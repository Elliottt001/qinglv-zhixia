import { ExtrudeGeometry, Path, Shape } from 'three';
import { outlines, unitsPerEm } from './outlines.js';

export const chars = Object.keys(outlines).join('');

function drawContour(path, commands) {
  for (const [op, x, y, x2, y2, x3, y3] of commands) {
    if (op === 'M') path.moveTo(x, y);
    if (op === 'L') path.lineTo(x, y);
    if (op === 'C') path.bezierCurveTo(x, y, x2, y2, x3, y3);
  }
  path.closePath();
  return path;
}

/** One font em per world unit. Front reads upright from +Z. Origin is the ink-box center. */
export function glyphGeometry(char, thickness = 0.025) {
  if (!Object.prototype.hasOwnProperty.call(outlines, char)) throw new RangeError(`Missing outline for ${char}`);
  if (!(Number.isFinite(thickness) && thickness > 0)) throw new RangeError('Expected positive thickness');
  const shapes = outlines[char].map(([outer, ...holes]) => {
    const shape = drawContour(new Shape(), outer);
    shape.holes = holes.map(hole => drawContour(new Path(), hole));
    return shape;
  });
  const geometry = new ExtrudeGeometry(shapes, {
    depth: thickness, steps: 1, bevelEnabled: false, curveSegments: 4,
  });
  geometry.scale(1 / unitsPerEm, 1 / unitsPerEm, 1);
  return geometry.center();
}
