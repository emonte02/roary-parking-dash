import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { label } from '../../art.js'
import { frame, panels } from '../../gate-masonry.js'
import { finish } from '../../gate-finish.js'
import { lamp } from '../../gate-grounds.js'
import { roads } from '../../streets.js'
import { apron, bed, center, curb, entries, islands, marquee } from './plan.js'

const concrete = 0xd9d2c2,
  band = 0xcfc6b3,
  hedge = 0x4a6a2a,
  white = 0xffffff
// A small crop keeps each paver near its real size on the narrow ring.
const brick = [430, 660, 120, 150]

// The shared road survey owns the curbs. Find each island by a point on it.
function islandAt([x, z]) {
  return roads
    .flat()
    .filter((ring) => {
      let inside = false
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [a, b] = ring[i],
          [c, d] = ring[j]
        if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
      }
      return inside
    })
    .map((ring) => [Math.abs(area(ring)), ring])
    .sort((a, b) => a[0] - b[0])[0]?.[1]
}
function area(ring) {
  let sum = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  return sum / 2
}
// Move each corner along both adjacent edge normals. Limit the miter
// at the pointed noses so the offset ring cannot cross itself.
export function inset(ring, d) {
  const sign = area(ring) > 0 ? 1 : -1
  const n = ring.length
  return ring.map(([x, z], i) => {
    const [a, b] = ring[(i + n - 1) % n],
      [c, e] = ring[(i + 1) % n]
    const l = Math.hypot(x - a, z - b) || 1,
      m = Math.hypot(c - x, e - z) || 1
    let nx = -(z - b) / l - (e - z) / m,
      nz = (x - a) / l + (c - x) / m
    const k = Math.hypot(nx, nz) || 1
    const miter = Math.min(2.2, 2 / k)
    nx = (nx / k) * miter * sign
    nz = (nz / k) * miter * sign
    return [x + nx * d, z + nz * d]
  })
}

function ring(sheet, color, inner, outer, y, patch, from = 0, to = 48) {
  const [x, z] = center
  for (let i = from; i < to; i++) {
    const a = (i * Math.PI) / 24,
      b = ((i + 1) * Math.PI) / 24
    sheet.quad(
      color,
      [x + inner * Math.cos(a), y, z + inner * Math.sin(a)],
      [x + outer * Math.cos(a), y, z + outer * Math.sin(a)],
      [x + outer * Math.cos(b), y, z + outer * Math.sin(b)],
      [x + inner * Math.cos(b), y, z + inner * Math.sin(b)],
      patch,
      true,
    )
  }
}
function wall(sheet, color, r, low, high, patch) {
  const [x, z] = center
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24,
      b = ((i + 1) * Math.PI) / 24
    sheet.quad(
      color,
      [x + r * Math.cos(a), high, z + r * Math.sin(a)],
      [x + r * Math.cos(a), low, z + r * Math.sin(a)],
      [x + r * Math.cos(b), low, z + r * Math.sin(b)],
      [x + r * Math.cos(b), high, z + r * Math.sin(b)],
      patch,
      true,
    )
  }
}

// Brick fields between concrete bands. The outer ring is flush with the
// asphalt for long vehicles. The inner ring stands on the surveyed curb.
function truckApron(sheet) {
  ring(sheet, concrete, apron.outer - 0.42, apron.outer, 0.071)
  for (let i = 0; i < 48; i++) {
    const field = i % 6 < 4
    ring(
      sheet,
      field ? white : band,
      curb + 0.34,
      apron.outer - 0.42,
      0.073,
      field ? brick : undefined,
      i,
      i + 1,
    )
    ring(sheet, field ? white : band, bed + 0.42, curb, 0.166, field ? brick : undefined, i, i + 1)
  }
  ring(sheet, concrete, curb, curb + 0.34, 0.168)
  wall(sheet, 0xb9b1a0, curb + 0.34, 0.06, 0.168)
  ring(sheet, concrete, bed, bed + 0.42, 0.33)
  wall(sheet, 0xb9b1a0, bed + 0.42, 0.16, 0.33)
}

// Low mound with a gravel court under the feet of the sculpture.
function planting(sheet) {
  const [x, z] = center
  const levels = [
    [bed, 0.3, 0x6f7f3d],
    [3.3, 0.5, 0x77803f],
    [2.9, 0.56, 0x8d8e86],
    [0, 0.58, 0x9b9a93],
  ]
  for (let j = 1; j < levels.length; j++) {
    const [outer, low, color] = levels[j - 1],
      [inner, high] = levels[j]
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        b = ((i + 1) * Math.PI) / 12
      sheet.quad(
        j === 1 ? color : levels[j][2],
        [x + inner * Math.cos(a), high, z + inner * Math.sin(a)],
        [x + outer * Math.cos(a), low, z + outer * Math.sin(a)],
        [x + outer * Math.cos(b), low, z + outer * Math.sin(b)],
        [x + inner * Math.cos(b), high, z + inner * Math.sin(b)],
        j === 1 ? finish.hedge : undefined,
        true,
      )
    }
  }
  // Arching tufts of muhly grass, green at the base with pale plumes.
  let seed = 16
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 58; i++) {
    const r = 3.5 + 1.75 * ((i * 0.618) % 1),
      a = i * 2.4 + random() * 0.3
    const u = x + r * Math.cos(a),
      v = z + r * Math.sin(a)
    const base = 0.3 + ((bed - r) / (bed - 3.3)) * 0.2
    const h = 0.72 + random() * 0.5,
      w = 0.5 + random() * 0.26
    const plume = [0xb9b77a, 0xc9b98d, 0xa9b56a, 0xd0b09a][i % 4]
    for (let k = 0; k < 3; k++) {
      const p = frame(u, v, a + (k * Math.PI) / 3)
      for (const back of [false, true]) {
        sheet.quad(
          0x6f8a3a,
          p(-w * 0.72, base + h * 0.55, 0),
          p(-w * 0.3, base - 0.04, 0),
          p(w * 0.3, base - 0.04, 0),
          p(w * 0.72, base + h * 0.55, 0),
          finish.hedge,
          back,
          70,
        )
        sheet.quad(
          plume,
          p(-w * 0.95, base + h, 0),
          p(-w * 0.72, base + h * 0.55, 0),
          p(w * 0.72, base + h * 0.55, 0),
          p(w * 0.95, base + h, 0),
          finish.hedge,
          back,
          70,
        )
      }
    }
  }
}

// Clipped groundcover on the splitters, inside the surveyed curb line.
function groundcover(sheet, at, margin, h) {
  const outline = islandAt(at)
  if (!outline) return
  const edge = inset(outline, margin)
  const contour = edge.map(([x, z]) => new T.Vector2(x, z))
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(contour, [])) {
    const corners = [a, b, c].map((i) => [edge[i][0], h, edge[i][1]])
    // Triangles from the contour can wind either way in plan.
    const up =
      (corners[1][0] - corners[0][0]) * (corners[2][2] - corners[0][2]) -
        (corners[1][2] - corners[0][2]) * (corners[2][0] - corners[0][0]) <
      0
    sheet.quad(hedge, corners[0], corners[1], corners[2], corners[2], finish.hedge, !up)
  }
  const clockwise = area(edge) > 0
  for (let i = 0; i < edge.length; i++) {
    const [x, z] = edge[i],
      [u, v] = edge[(i + 1) % edge.length]
    sheet.quad(0x3f5c25, [x, h, z], [x, 0.02, z], [u, 0.02, v], [u, h, v], finish.hedge, clockwise)
  }
}

function post(sheet, p, x, z, yaw, top) {
  sheet.course(p, 0x8d9092, 0.035, 0.035, 0, top)
  sheet.barriers.push([x, z, 0.12, yaw, 0, top, 0.12])
}
// Red triangle with a white field. The back of the plate is bare metal.
function yieldSign(sheet, x, z, yaw, plaque) {
  const p = frame(x, z, yaw)
  post(sheet, p, x, z, yaw, 2.95)
  const triangle = (color, w, low, high, d, back) =>
    sheet.quad(color, p(-w, high, d), p(0, low, d), p(0, low, d), p(w, high, d), undefined, back)
  triangle(0xc9202a, 0.46, 2.12, 2.92, 0.045)
  triangle(0xf7f3ea, 0.27, 2.43, 2.83, 0.05)
  triangle(0x9a9c9c, 0.46, 2.12, 2.92, 0.04, true)
  if (plaque) {
    sheet.face(p, 0xf7f3ea, -0.3, 0.3, 1.32, 2.02, 0.045)
    sheet.face(p, 0x9a9c9c, -0.3, 0.3, 1.32, 2.02, 0.04, undefined, true)
    for (let i = 0; i < 5; i++) sheet.face(p, 0x2a2a2c, -0.22, 0.22, 1.43 + i * 0.11, 1.48 + i * 0.11, 0.05)
  }
}
function crossingSign(sheet, x, z, yaw) {
  const p = frame(x, z, yaw)
  post(sheet, p, x, z, yaw, 3.1)
  const diamond = (color, r, d, back) =>
    sheet.quad(color, p(0, 2.6 + r, d), p(-r, 2.6, d), p(0, 2.6 - r, d), p(r, 2.6, d), undefined, back)
  diamond(0x1d1d1d, 0.55, 0.045)
  diamond(0xf2b01c, 0.51, 0.05)
  diamond(0x9a9c9c, 0.55, 0.04, true)
  // Walking figure reduced to a head, body and stride.
  sheet.face(p, 0x1d1d1d, -0.05, 0.05, 2.78, 2.88, 0.055)
  sheet.face(p, 0x1d1d1d, -0.06, 0.06, 2.5, 2.75, 0.055)
  sheet.quad(0x1d1d1d, p(-0.06, 2.5, 0.055), p(-0.2, 2.26, 0.055), p(-0.1, 2.26, 0.055), p(0.04, 2.5, 0.055))
  sheet.quad(0x1d1d1d, p(-0.04, 2.5, 0.055), p(0.1, 2.26, 0.055), p(0.2, 2.26, 0.055), p(0.06, 2.5, 0.055))
}

// Two navy posts carry an arched name panel above the message board.
function messageBoard(sheet, grounds) {
  const [x, z, yaw] = marquee
  const p = frame(x, z, yaw)
  const navy = 0x1c2f55
  for (const s of [-1, 1]) {
    const [u, , v] = p(s * 2.42, 0, 0)
    const q = frame(u, v, yaw)
    sheet.course(q, 0xcfc6b3, 0.3, 0.3, 0, 0.22, true)
    sheet.course(q, navy, 0.17, 0.17, 0.22, 4.7)
    sheet.course(q, 0x2a3f6c, 0.23, 0.23, 4.7, 4.82, true)
    sheet.barriers.push([u, v, 0.5, yaw, 0, 4.8, 0.5])
  }
  sheet.barriers.push([x, z, 4.6, yaw, 1.3, 5.4, 0.4])
  for (const s of [-1, 1]) {
    const back = s < 0
    sheet.face(p, 0x16223c, -2.25, 2.25, 1.38, 3.72, s * 0.16, undefined, back)
    sheet.face(p, navy, -2.25, 2.25, 3.72, 4.62, s * 0.16, undefined, back)
    for (let i = 0; i < 8; i++) {
      const a = -2.25 + i * 0.5625,
        b = a + 0.5625
      const rise = (t) => 4.62 + 0.78 * Math.sqrt(Math.max(0, 1 - (t / 2.25) ** 2))
      sheet.quad(
        navy,
        p(a, rise(a), s * 0.16),
        p(a, 4.62, s * 0.16),
        p(b, 4.62, s * 0.16),
        p(b, rise(b), s * 0.16),
        undefined,
        back,
      )
      if (s > 0)
        sheet.quad(
          0x2a3f6c,
          p(a, rise(a), -0.16),
          p(a, rise(a), 0.16),
          p(b, rise(b), 0.16),
          p(b, rise(b), -0.16),
        )
    }
  }
  sheet.flat(p, 0x16223c, -2.25, 2.25, -0.16, 0.16, 1.38, undefined, true)
  // The headless collision tests have no canvas for the two messages.
  if (typeof document === 'undefined') return
  for (const s of [0, 1]) {
    const [u, , v] = p(0, 0, s ? -0.175 : 0.175)
    const turn = yaw + s * Math.PI
    label(grounds, 'FIU', u, 4.52, v, 2.5, 1.05, turn, '#1c2f55')
    label(grounds, 'GO PANTHERS', u, 2.56, v, 4.2, 2.1, turn, '#24337a', '#ffd874')
  }
}

// One obliquely cut length of painted steel pipe. A positive cut raises
// the local +X side of that end. An arc below a full turn leaves a scoop.
function pipe(r, length, { arc = 2, turn = 0, top = 0, foot = 0, caps = false }) {
  const n = Math.max(8, Math.round(16 * arc)),
    positions = [],
    indices = []
  const high = (x) => length / 2 + Math.tan(top) * x,
    low = (x) => -length / 2 + Math.tan(foot) * x
  for (let i = 0; i <= n; i++) {
    const a = turn + (i / n) * arc * Math.PI
    const x = r * Math.cos(a),
      z = r * Math.sin(a)
    positions.push(x, low(x), z, x, high(x), z)
    if (i < n) indices.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2)
  }
  if (caps)
    for (const end of [0, 1]) {
      const first = positions.length / 3
      positions.push(0, end ? length / 2 : -length / 2, 0)
      for (let i = 0; i <= n; i++) {
        const a = turn + (i / n) * arc * Math.PI
        const x = r * Math.cos(a)
        positions.push(x, end ? high(x) : low(x), r * Math.sin(a))
        if (i < n) indices.push(first, first + 1 + i, first + 2 + i)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
const paint = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const reds = [0xdc2a2e, 0xb81a24, 0xe8443a, 0xc9202a]
// Scoops and drums by radius, length, middle, axis and end cuts.
const steel = [
  [0.85, 8.6, [-0.3, 4.3, 0.3], [3.8, 8.6, -1.8], { top: 1.1, foot: -0.5 }],
  [0.95, 6.9, [0.35, 3.2, -0.1], [-3.9, 6.4, 1.4], { top: -0.7, foot: 0.45, caps: true }],
  [1.2, 3.8, [-0.7, 1.9, -2.4], [-0.05, 1, -0.12], { arc: 1, turn: 3.7, top: 0.8 }],
  [1.1, 3.2, [0.8, 1.6, 2.4], [0.06, 1, 0.14], { arc: 1.1, turn: 0.4, top: -0.7 }],
  [1.5, 4.6, [2.7, 2.3, 1.0], [0.3, 0.94, 0.1], { arc: 0.6, turn: -0.9, top: 0.95, foot: -0.6 }],
  [1.1, 1.5, [0.2, 5.5, 0.3], [0.3, 0.4, 0.86], { top: 0.3, foot: -0.3, caps: true }],
  [1.0, 3.4, [-1.5, 7.1, 0.5], [-0.36, 0.93, 0.1], { arc: 0.7, turn: 2.6, top: 1.1, foot: 0.4 }],
]
// An original arrangement of cut pipes that keeps the public silhouette:
// two crossed lengths, standing scoops, one drum, a blade and a tall point.
export function redSculpture() {
  const up = new T.Vector3(0, 1, 0),
    tint = new T.Color()
  const parts = steel.map(([r, length, at, axis, options], i) => {
    const dir = new T.Vector3(...axis).normalize()
    const m = new T.Matrix4()
      .makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up, dir))
      .setPosition(...at)
    const geo = pipe(r, length, options).applyMatrix4(m)
    tint.setHex(reds[i % reds.length])
    const colors = []
    for (let j = 0; j < geo.attributes.position.count; j++) colors.push(tint.r, tint.g, tint.b)
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    return geo
  })
  const geo = mergeGeometries(parts)
  geo.computeBoundingBox()
  // Stand the lowest foot on the gravel court.
  // Turn the crossed pair square to the east and west approaches.
  geo
    .translate(0, -geo.boundingBox.min.y, 0)
    .scale(0.9, 0.9, 0.9)
    .rotateY(Math.PI / 2)
  geo.computeBoundingBox()
  const art = new T.Mesh(geo, paint)
  art.name = 'SW 16th • red sculpture'
  art.position.set(center[0], 0.58, center[1])
  art.castShadow = true
  art.userData.barriers = [0, Math.PI / 2].map((a) => [center[0], center[1], 4.4, a, 0, 6, 3.6])
  return art
}

export function roundabout(grounds, plant) {
  const sheet = panels()
  truckApron(sheet)
  planting(sheet)
  for (const [at, margin, h] of islands) groundcover(sheet, at, margin, h)
  for (const [x, z, yaw, onIsland] of entries) yieldSign(sheet, x, z, yaw, onIsland)
  crossingSign(sheet, 1587.2, 790.6, Math.PI / 2)
  crossingSign(sheet, 1581.2, 818.4, -Math.PI / 2)
  messageBoard(sheet, grounds)
  // Concrete pads under the three standing scoops.
  for (const [u, v] of [
    [1.1, 2],
    [-0.7, -2.1],
    [-2.2, 0.6],
    [2.2, -0.7],
  ])
    sheet.course(frame(center[0] + u, center[1] + v, 0.4), 0xcfc8ba, 0.62, 0.62, 0.5, 0.64, true)
  for (const [x, z, angle] of [
    [1570.6, 787.4, -2.3],
    [1531.2, 788.2, 2.4],
    [1534.2, 820.2, 0.8],
    [1566.8, 820.6, -0.8],
  ])
    lamp(sheet, x, z, angle)
  // Red ti plants at the foot of the board and royals on the verges.
  const [mx, mz, yaw] = marquee
  const q = frame(mx, mz, yaw)
  for (let i = -3; i <= 3; i++) {
    const [u, , v] = q(i * 0.85, 0, 0.9)
    plant(2, u, v, 1.25)
  }
  for (const [x, z, h] of [
    [1527.4, 786.2, 11.2],
    [1519.6, 786.6, 10.6],
    [1541.2, 776.4, 11.6],
    [1567.6, 783.6, 11.4],
    [1573.4, 788.2, 10.8],
    [1564.4, 823.8, 10.9],
    [1536.8, 824.2, 11.3],
    // The west avenue continues on the north verge and along the median.
    [1511.8, 786.4, 11.4],
    [1504, 786.2, 10.9],
    [1496.2, 786, 11.5],
    [1521.6, 802.4, 10.4],
    [1515.4, 802.3, 11],
    [1510.2, 802.3, 10.6],
  ])
    plant(0, x, z, h)
  sheet.install(grounds).name = 'SW 16th • roundabout'
  grounds.add(redSculpture())
}
