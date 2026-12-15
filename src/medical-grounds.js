import { BufferGeometry, Float32BufferAttribute, LineBasicMaterial, LineSegments } from 'three'
import { mass } from './core-art.js'
import { box, cyl, white } from './art.js'
import { lotSpaces } from './route.js'

const blue = 0x387eab
const ochre = 0xf4bb40

// Use the same reserved spaces as the parking simulation. Draw the stripes
// and stops, leaving room to walk in the hatched strips between pairs.
function serviceBays(root) {
  function stripe(x, z, u, v, color = white) {
    box(root, color, (x + u) / 2, 0.071, (z + v) / 2, 0.108, 0.012, Math.hypot(u - x, v - z)).rotation.y =
      Math.atan2(u - x, v - z)
  }
  for (const { x, z, use, width } of lotSpaces) {
    if (!use || x < 1410 || x > 1447 || z < 451 || z > 471) continue
    const accessible = use === 'accessible'
    const color = accessible ? blue : white
    const dir = z > 460 ? 1 : -1
    for (const side of [-1, 1]) {
      const edge = x + (side * width) / 2
      stripe(edge, z - 2.8, edge, z + 2.8, color)
      if (accessible) stripe(edge + side * 0.12, z - 2.8, edge + side * 0.12, z + 2.8)
    }
    box(root, color, x, 0.115, z + dir * 2.19, 1.8, 0.16, 0.17)
    if (!accessible) continue
    // Wheelchair pavement stencil. The arc, seat and footrest share a
    // local frame so the stencil faces drivers approaching either row.
    const d = -dir
    const line = (a, b, c, e) => stripe(x + d * a, z + d * (b + 2.09), x + d * c, z + d * (e + 2.09))
    cyl(root, white, x - 0.1 * d, 0.07, z + d * 1.55, 0.122, 0.015)
    line(-0.1, -0.41, -0.03, 0.08)
    line(-0.03, 0.08, 0.27, 0.08)
    line(0.27, 0.08, 0.48, 0.42)
    line(0.48, 0.42, 0.63, 0.35)
    for (let i = 0; i < 8; i++) {
      const a = -2.03 - i * 0.48,
        b = a - 0.48
      line(
        -0.16 + 0.32 * Math.cos(a),
        0.23 + 0.32 * Math.sin(a),
        -0.16 + 0.32 * Math.cos(b),
        0.23 + 0.32 * Math.sin(b),
      )
    }
  }
  for (const [x, z] of [
    [1414.86, 451.84],
    [1420.57, 465.34],
    [1431.07, 465.34],
    [1441.57, 465.34],
  ]) {
    for (let j = 0; j < 5; j++) stripe(x, z + 1 + j, x + 1.06, z + 0.18 + j)
    stripe(x, z, x + 1.06, z)
    stripe(x, z + 5.4, x + 1.06, z + 5.4)
  }
  // Cross hatching in front of the loading dock stops at the access aisle.
  for (const [west, east] of [
    [1406.38, 1410.57],
    [1416.12, 1426.35],
  ]) {
    for (let u = west - 3.6; u < east - 0.6; u += 2.22) {
      const x = Math.max(west, u),
        end = Math.min(east, u + 5.28)
      stripe(x, 457.19 - (x - u), end, 457.19 - (end - u), ochre)
    }
  }
}

export function medicalGrounds(root, plant) {
  serviceBays(root)
  medicineCourt(root, plant)
  // Keep an opening under the shade tree for the short connection to
  // the west arcade. The exact hedge ends are hidden in both aerials.
  for (const [x, z, w] of [
    [1381.17, 465.6, 3.74],
    [1395.98, 465.6, 17.84],
    [1419.36, 473.8, 10],
    [1435.8, 473.8, 15.6],
  ]) {
    for (let n = 0; n < Math.ceil(w / 4); n++) {
      const segment = w / Math.ceil(w / 4)
      box(root, 0x446536, x - w / 2 + (n + 0.5) * segment, 0.42, z, segment, 0.83, 1.3)
    }
    for (let j = 0; j < w; j += 1.27) plant(2, x - w / 2 + j + 0.5, z, 1.03 + 0.12 * Math.sin(j))
  }
  plant(1, 1388.96, 460.34, 8.52)
  plant(0, 1381.7, 456.87, 6.95)
  plant(0, 1387.77, 456.95, 7.32)
  plant(1, 1433, 474.1, 6.9)
}

// The court is framed by two different arcades. The palms follow the
// square piers of AHC1. AHC2 supplies the diagonal row and bench bays.
function medicineCourt(root, plant) {
  for (let i = 0; i < 7; i++) {
    const x = 1395.95 + i * 6.46
    const z = 417.92 + 0.19 * Math.sin(i)
    cyl(root, 0x865447, x, 0.017, z, 1.56, 0.048)
    plant(0, x, z, 7.25 + 0.83 * Math.sin(i * 1.88))
  }
  // An arced lip joins the stair plaza and the landing opposite the
  // recessed lobby. Keep the passage flush and the handrail on the lawn.
  const arc = Array.from({ length: 10 }, (_, i) => {
    const angle = 0.891 * (1 - i / 9)
    return [1445.2 - 9.45 * Math.cos(angle), 417.34 - 9.45 * Math.sin(angle)]
  })
  mass(
    root,
    [...arc, [1435.75, 421.2], [1436.72, 421.2], [1436.72, 419.45], [1440.06, 419.45], [1440.06, 409.42]],
    -0.04,
    0.027,
    0xded6cb,
  )
  for (const [j, [x, z]] of arc.entries()) {
    if (j % 2 === 0 || j === 9) box(root, 0x849296, x, 0.5, z, 0.057, 1, 0.057)
    if (!j) continue
    const [u, v] = arc[j - 1]
    for (const y of [0.08, 0.995]) {
      box(
        root,
        y < 0.5 ? 0xb4ada0 : 0xbfc7c6,
        (x + u) / 2,
        y,
        (z + v) / 2,
        y < 0.5 ? 0.22 : 0.064,
        y < 0.5 ? 0.12 : 0.058,
        Math.hypot(x - u, z - v) + 0.05,
      ).rotation.y = Math.atan2(x - u, z - v)
    }
  }
  sculpture(root)
}

function sculpture(root) {
  // Finely spaced metal loops around a common centre. Keep the lawn
  // visible through the sculpture even at the low pedestrian camera.
  const centerX = 1417,
    centerZ = 406.05
  cyl(root, 0x936450, centerX, 0.02, centerZ, 1.86, 0.048)
  cyl(root, 0x90887b, centerX, 0.17, centerZ, 1.48, 0.28)
  const strands = [],
    colors = []
  for (let i = 0; i < 30; i++) {
    const a = (i * Math.PI) / 30
    const point = (j) => {
      const t = (j * Math.PI) / 18,
        r = 1.77 * Math.cos(t)
      // Alternate left and right pitched hoops to form the open lattice.
      const yaw = a + (i % 2 ? -0.43 : 0.43) * Math.sin(t)
      strands.push(r * Math.cos(yaw), 1.77 * Math.sin(t), r * Math.sin(yaw))
      const lum = 0.19 + 0.17 * Math.sin(t) + 0.18 * Math.cos(a * 5 + t)
      colors.push(0.16 + lum, 0.19 + lum, 0.23 + lum)
    }
    for (let j = 0; j < 36; j++) {
      point(j)
      point(j + 1)
    }
    if (i % 2 === 0)
      box(
        root,
        0x909da3,
        centerX + 1.15 * Math.cos(2 * a),
        0.64,
        centerZ + 1.15 * Math.sin(2 * a),
        0.052,
        0.72,
        0.052,
      )
  }
  const globe = new BufferGeometry()
  globe.setAttribute('position', new Float32BufferAttribute(strands, 3))
  globe.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const ribs = new LineSegments(globe, new LineBasicMaterial({ vertexColors: true }))
  ribs.position.set(centerX, 2.22, centerZ)
  root.add(ribs)
}
