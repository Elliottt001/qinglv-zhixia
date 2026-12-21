import * as T from 'three';

// Cross-sections are drawn in millimetres with the seal's face towards +Z.
function riverBend() {
  const path = new T.Path();
  path.moveTo(21, 55);
  path.bezierCurveTo(22, 38, 3, 38, 3, 23);
  path.bezierCurveTo(3, 6, 41, 13, 46, -5);
  path.bezierCurveTo(52, -26, 17, -23, 17, -42);
  path.quadraticCurveTo(17, -50, 23, -55);
  return path.getPoints(10);
}

function offsetBend(points, distance) {
  return points.map((p, i) => {
    const d = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(i - 1, 0)]).normalize();
    return new T.Vector2(p.x - distance * d.y, p.y + distance * d.x);
  });
}

function traceBend(path, points) {
  path.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) path.lineTo(p.x, p.y);
}

function jade(base, pale, seed) {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const phase = 8 * u - 6 * v + seed + 1.1 * Math.sin(5.3 * v + seed) + .35 * Math.sin(14 * u + 19 * v);
      const fibre = Math.exp(-16 * Math.abs(Math.sin(phase + .08 * Math.sin(49 * v))));
      const cloud = (.5 + .5 * Math.sin(phase * 1.75 + Math.sin(10 * u - 7 * v))) ** 2;
      const fleck = Math.sin(78 * x + 29 * y) * .018;
      const colour = .08 + .48 * cloud + .32 * fibre + fleck;
      const i = 4 * (y * size + x);
      for (let k = 0; k < 3; k++) data[i + k] = base[k] + (pale[k] - base[k]) * colour;
      data[i + 3] = 255;
    }
  }
  const map = new T.DataTexture(data, size, size);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return new T.MeshStandardMaterial({map, roughness: .32, metalness: .06});
}

function relief(parent, name, outlines, material, base, depth, bevel) {
  const geom = new T.ExtrudeGeometry(outlines, {
    depth, steps: 1, curveSegments: 16, bevelEnabled: bevel > 0,
    bevelSize: bevel, bevelThickness: bevel, bevelSegments: bevel >= 1 ? 3 : 1
  });
  const {position, uv} = geom.attributes;
  for (let i = 0; i < position.count; i++) {
    const z = base + position.getZ(i);
    uv.setXY(i, (position.getX(i) + 205 + z * .48) / 317, (position.getY(i) + 124 + z * .36) / 250);
  }
  geom.translate(0, 0, base);
  geom.scale(.001, .001, .001);
  const mesh = new T.Mesh(geom, material);
  mesh.name = name;
  parent.add(mesh);
}

// Broad, flush ribbons keep the inlay readable even at grazing angles.
function ribbon(coords, width) {
  const curve = new T.SplineCurve(coords.map(([x, y]) => new T.Vector2(x, y)));
  const pts = curve.getPoints(Math.min(64, Math.max(12, coords.length * 4)));
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const tangent = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
    const normal = new T.Vector2(-tangent.y, tangent.x).multiplyScalar(width * .5);
    left.push(pts[i].clone().add(normal));
    right.push(pts[i].clone().sub(normal));
  }
  return new T.Shape([...left, ...right.reverse()]);
}

export function createSeal() {
  const group = new T.Group();
  group.name = 'Wenyu forehead fitting';
  const half = new T.Group(), ring = new T.Group();
  half.name = 'Rigid jade half seal';
  ring.name = 'Ink jade thumb ring';
  group.add(half, ring);

  const bend = riverBend();
  const shoulder = new T.Shape();
  traceBend(shoulder, offsetBend(bend, -1.65));
  shoulder.lineTo(-39, -55);
  shoulder.quadraticCurveTo(-47, -55, -47, -47);
  shoulder.lineTo(-47, 47);
  shoulder.quadraticCurveTo(-47, 55, -39, 55);
  shoulder.closePath();

  const band = new T.Shape();
  band.absellipse(-55, 0, 138, 98, 0, 2 * Math.PI, false);
  const bore = new T.Path();
  const innerShoulder = offsetBend(bend, 1.65);
  traceBend(bore, innerShoulder);
  bore.bezierCurveTo(29, -66, -26, -76, -55, -75);
  bore.bezierCurveTo(-113, -75, -166, -52, -166, 0);
  bore.bezierCurveTo(-166, 47, -115, 75, -55, 75);
  bore.bezierCurveTo(-26, 75, 8, 74, innerShoulder[0].x, innerShoulder[0].y);
  bore.closePath();
  band.holes.push(bore);

  const nephrite = jade([49, 108, 102], [195, 225, 202], .8);
  const inkJade = jade([17, 39, 40], [77, 115, 97], 4.4);
  const incised = new T.MeshStandardMaterial({color: 0x304f44, roughness: .52});
  const vermilion = new T.MeshStandardMaterial({color: 0xa62d21,roughness: .27});
  const oldGold = new T.MeshStandardMaterial({color: 0xd5b675, roughness: .37, metalness: .34});
  relief(half, 'Polished broken seal', shoulder, nephrite, -17, 34, 1);
  relief(ring, 'Bored and bevelled thumb guard', band, inkJade, -35, 50, 1.15);

  // The broken border and watercourses form an original nonverbal seal device.
  const cornerMarks = [
    [[-31, 28], [-31, 38], [-22, 38]],
    [[-31, -27], [-31, -38], [-21, -38]]
  ];
  // Keep the long sides of the cartouche straight between rounded corners.
  const squaredBorder = new T.Shape();
  squaredBorder.moveTo(12, 49);
  squaredBorder.lineTo(-35, 49);
  squaredBorder.quadraticCurveTo(-41, 49, -41, 43);
  squaredBorder.lineTo(-41, -42);
  squaredBorder.quadraticCurveTo(-41, -49, -34, -49);
  squaredBorder.lineTo(9, -49);
  squaredBorder.lineTo(9, -46);
  squaredBorder.lineTo(-34, -46);
  squaredBorder.quadraticCurveTo(-38, -46, -38, -42);
  squaredBorder.lineTo(-38, 43);
  squaredBorder.quadraticCurveTo(-38, 46, -34, 46);
  squaredBorder.lineTo(12, 46);
  squaredBorder.closePath();
  const streams = [
    [[-11, 41], [-15, 27], [-21, 13], [-20, 2], [-7, -7], [6, -15], [5, -25], [-4, -40]],
    [[-25, 21], [-29, 12], [-30, 2], [-24, -7], [-15, -13], [-8, -20], [-10, -28]],
    [[-4, 11], [-7, 4], [-2, 0], [14, -4], [23, -10], [21, -16]]
  ];
  relief(half, 'Broken cartouche and carved channels',
    [squaredBorder, ...cornerMarks.map(s => ribbon(s, 2.6)), ...streams.map(s => ribbon(s, 4.5))],
    incised, 17.94, .36, .06);
  relief(half, 'Mineral inlay in watercourses', streams.map(s => ribbon(s, 1.9)), oldGold, 18.29, .3, .08);

  // A peach-stone shaped inset marks the river source. The stepped gold
  // lip catches the light along its edge while the red centre stays legible.
  function sourceStone(radius){
    const shape=new T.Shape(),x=-9,y=18;
    shape.moveTo(x,y+radius*1.55);
    shape.bezierCurveTo(x+radius*.20,y+radius*.84,x+radius,y+radius*.23,x+radius,y-radius*.24);
    shape.bezierCurveTo(x+radius,y-radius*1.30,x-radius,y-radius*1.30,x-radius,y-radius*.24);
    shape.bezierCurveTo(x-radius,y+radius*.23,x-radius*.20,y+radius*.84,x,y+radius*1.55);
    return shape;
  }
  relief(half,'Dark setting at river source',sourceStone(12),incised,18.9,1.35,.55);
  relief(half,'Burnished gold bezel',sourceStone(10.7),oldGold,20.65,1.45,.50);
  relief(half,'Vermilion river source',sourceStone(8.9),vermilion,22.35,2.2,.95);
  relief(half,'Gilt seal border',squaredBorder,oldGold,18.38,.70,.16);

  const bendMark = offsetBend(bend, -4.4).slice(1, -1).map(p => [p.x, p.y]);
  relief(half, 'Inlaid edge of the river key', ribbon(bendMark, 1.4), oldGold, 17.97, .4, .07);
  const rimLines = [1, -1].map(sign =>
    ribbon([[-163, 53], [-135, 72], [-100, 83], [-60, 87], [-19, 84], [13, 74]]
      .map(([x, y]) => [x, y * sign]), 1.5));
  relief(ring, 'Twin gold threads on ring lip', rimLines, oldGold, 16.12, .4, .07);

  function setFit(amount = 0, showRing = false) {
    ring.visible = showRing;
    const remaining = 1 - T.MathUtils.clamp(amount, 0, 1);
    // Once centred over the bore, the last part of the approach is straight
    // along the finger axis, so the keyed edges never need to pass through jade.
    const slide = T.MathUtils.smoothstep(remaining, .32, 1);
    ring.position.set(-.19 * slide, -.105 * slide, .13 * Math.min(1, remaining / .32) + .04 * slide);
    ring.rotation.set(-.36 * slide, .28 * slide, .23 * slide);
  }
  setFit();
  return {group, setFit};
}
