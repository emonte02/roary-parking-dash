// Tech Station to the CASE forecourt, looking east along SW 10th Street.
import * as T from 'three'
import { box, combinePanels, group, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { frame, panels } from '../../gate-masonry.js'
import { finish } from '../../gate-finish.js'
import { bridgePiers, deckProfile, span, stair, tread } from './bridge-plan.js'

const cement = 0xbcbab0,
  chalk = 0xe2e0d8,
  shadow = 0x686965
const web = 0x142d59,
  steel = 0x303c49,
  silver = 0xbab9b1,
  glass = 0x284450
const { x: center, height, landing, street, soffit } = span
const sides = [-1, 1]

function bar(root, color, [x, y, z], [u, v, w], width, depth = width) {
  const dx = u - x,
    dy = v - y,
    dz = w - z
  const beam = box(
    root,
    color,
    (x + u) / 2,
    (y + v) / 2,
    (z + w) / 2,
    width,
    depth,
    Math.hypot(dx, dy, dz) + 0.01,
  )
  beam.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ')
}

// A single repeating wire pattern for the bridge screens and the stair
// rails. Mipmaps keep the fine grid from shimmering on the drive through.
function wirework() {
  const positions = [],
    uv = []
  function panel([x, y, z], [u, v, w], top, end) {
    const length = Math.hypot(u - x, w - z)
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const right = i === 1 || i === 2
      const h = right ? (i === 1 ? v : end) : i === 0 ? y : top
      positions.push(right ? u : x, h, right ? w : z)
      uv.push(right ? length / 0.058 : 0, h / 0.058)
    }
  }
  function install(p) {
    const data = new Uint8Array(16 * 16 * 4)
    for (let i = 0; i < 256; i++) data.set([255, 255, 255, i < 16 || i % 16 === 0 ? 236 : 4], i * 4)
    const map = new T.DataTexture(data, 16, 16)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.generateMipmaps = true
    map.minFilter = T.LinearMipmapLinearFilter
    map.magFilter = T.LinearFilter
    map.needsUpdate = true
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const material = new T.MeshBasicMaterial({
      map,
      color: 0x474844,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    })
    material.forceSinglePass = true
    mesh(p, geo, material, 0, 0, 0)
  }
  return { panel, install }
}

// The rail rises over the two approaches. The lower border runs the
// opposite way, revealing a navy bow above the flat clearance line.
function border(z) {
  const t = Math.abs(z - street)
  if (t < 14) return 5.79 + 0.94 * Math.cos((t * Math.PI) / 14)
  return 4.85 + 0.64 * (1 - Math.cos(Math.min(1, (t - 14) / 11) * Math.PI))
}
function crown(z) {
  return 7.48 - 0.26 * Math.cos(((z - street) * Math.PI) / 14)
}
function screen(p, wire, trim, side) {
  const x = center + side * span.half
  const end = side > 0 ? landing : 233.04
  const count = 23
  const profile = []
  // Only the two broad faces of each thin strip are visible through
  // the wire. Keep the handrail solid for views along the deck.
  function strip(a, h, b, k, half, range = 0) {
    for (const s of sides) {
      const u = x + s * 0.045
      trim.quad(
        silver,
        [u, h + half, a],
        [u, h - half, a],
        [u, k - half, b],
        [u, k + half, b],
        undefined,
        s > 0,
        range,
      )
    }
  }
  for (let i = 0; i <= count; i++) {
    const z = span.door + ((end - span.door) * i) / count
    const lo = border(z),
      hi = crown(z)
    box(p, silver, x, (lo + hi) / 2, z, 0.091, hi - lo, 0.081)
    if (i) {
      const [a, h] = profile.at(-1)
      const c = crown(a)
      wire.panel([x, h, a], [x, lo, z], c, hi)
      bar(p, silver, [x, c, a], [x, hi, z], 0.091, 0.084)
      for (const depth of [0.45, 1.32]) {
        if (depth === 1.32 && Math.min(hi - lo, c - h) < 1.44) continue
        strip(a, c - depth, z, hi - depth, 0.023, 48)
      }
      const middle = (z + a) / 2
      profile.push([middle, border(middle)])
    }
    profile.push([z, lo])
  }
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1],
      [b, k] = profile[i]
    strip(a, h, b, k, 0.04)
  }
  // Extrude the curved cheek in the vertical plane of the railing.
  const bow = profile.filter(([z]) => Math.abs(z - street) < 11)
  const shape = new T.Shape(bow.map(([z, h]) => new T.Vector2(-z, Math.max(soffit + 0.01, h))))
  shape.lineTo(-bow.at(-1)[0], soffit)
  shape.lineTo(-bow[0][0], soffit)
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false }).rotateY(Math.PI / 2)
  mesh(p, geo, web, x + side * 0.009 - 0.04, 0, 0)
}

function spanSteel(p, wire, trim) {
  for (let i = 1; i < deckProfile.length; i++) {
    const [a, y] = deckProfile[i - 1],
      [b, h] = deckProfile[i]
    const sections = Math.ceil((b - a) / 3.2)
    for (let j = 0; j < sections; j++) {
      const t = j / sections
      const joint = frame(center, a + (b - a) * t, 0)
      trim.flat(joint, 0x948f84, -1.805, 1.805, 0, 0.026, y + (h - y) * t + 0.004)
    }
    bar(p, cement, [center, y - 0.105, a], [center, h - 0.105, b], 3.63, 0.21)
    for (const s of sides) {
      const x = center + s * 1.62
      bar(p, steel, [x, y - 0.56, a], [x, h - 0.56, b], 0.24, 0.74)
      bar(p, 0x93938c, [x, y - 0.21, a], [x, h - 0.21, b], 0.38, 0.084)
    }
  }
  for (const s of sides) {
    screen(p, wire, trim, s)
    box(p, 0x172637, center + s * 1.46, soffit + 0.08, street, 0.6, 0.16, 17.9)
  }
  for (let i = -5; i <= 5; i++) box(p, steel, center, 5.49, street + i * 2.97, 3.27, 0.55, 0.16)
  for (const z of [span.northPier, span.southPier]) box(p, steel, center, 5.27, z, 3.58, 0.18, 0.93)
  // A glazed pair and a shallow aluminum hood at the garage end.
  const entry = face(p, center, span.door)
  box(entry, glass, 0, 7.36, -0.037, 3.45, 2.74, 0.125)
  for (const x of [-1.65, -0.96, 0, 0.96, 1.65]) box(entry, silver, x, 7.39, 0.055, 0.085, 2.67, 0.08)
  for (const y of [6.14, 8.31, 8.68]) box(entry, silver, 0, y, 0.056, 3.4, 0.08, 0.09)
  for (const s of sides) box(entry, silver, s * 0.48, 7.08, 0.106, 0.82, 0.061, 0.08)
  box(entry, silver, 0, 8.82, 0.45, 3.62, 0.12, 1.3)
  for (const s of sides) box(entry, steel, s * 1.45, 8.71, 0.45, 0.06, 0.13, 1.19)
}

function signals(p) {
  for (const s of sides) {
    const g = face(p, center + s * 1.9, street, (s * Math.PI) / 2)
    const positions = s > 0 ? [1.25, 2.58] : [0.24, 3.7]
    for (const u of positions) {
      const y = 5.96
      box(g, 0xe3a02a, u, y, 0.12, 1.25, 0.6, 0.24)
      box(g, 0x141d25, u, y, 0.247, 1.17, 0.52, 0.04)
      for (const j of [-1, 0, 1]) {
        const x = u + j * 0.366
        const color = [0x512324, 0x4c3e21, 0x56ffdc][j + 1]
        mesh(g, new T.CircleGeometry(0.13, 10), color, x, y, 0.28)
        box(g, 0x182026, x, y + 0.15, 0.349, 0.29, 0.035, 0.16)
      }
    }
    label(g, `CLEARANCE 16'-6"`, 0, 5.31, 0.012, 2.36, 0.26, 0, '#f4b342', '#141617')
    for (const side of sides)
      for (let i = 0; i < 4; i++)
        box(g, 0xe9a735, side * (1.255 + i * 0.113), 5.31, 0.01, 0.062, 0.26, 0.04).rotation.z = side * 0.36
  }
}

function guard(p, wire, a, b, n = 1, skipStart = false) {
  const lerp = (t) => a.map((v, i) => v + (b[i] - v) * t)
  for (let i = skipStart ? 1 : 0; i <= n; i++) {
    const [x, h, z] = lerp(i / n)
    box(p, silver, x, h + 0.54, z, 0.061, 1.09, 0.061)
  }
  for (const h of [0.79, 1.09]) bar(p, silver, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.061)
  wire.panel(a, b, a[1] + 1.09, b[1] + 1.09)
}

function switchback(p, wire, grounds, trim) {
  const { west, middle, east, first, turn, end, count } = stair
  const radius = east - middle
  const half = height / 2
  const rise = half / count
  // The rounded lookout projects toward the road. The balcony turns
  // east over the approach to the lower flight.
  const ring = [[center - span.half, landing]]
  for (let i = 0; i <= 12; i++) {
    const t = (i * Math.PI) / 12
    const x = middle - radius * Math.cos(t),
      z = landing - radius * Math.sin(t)
    if (i) {
      const [u, v] = ring.at(-1)
      guard(p, wire, [u, height, v], [x, height, z], 1, i > 1)
    }
    ring.push([x, z])
  }
  ring.push([east, first], [west, first], [west, span.end], [center - span.half, span.end])
  mass(p, ring, height - 0.42, height, cement)
  guard(p, wire, [center - span.half, height, span.end], [west, height, span.end], 2)
  guard(p, wire, [west, height, span.end], [west, height, first])
  guard(p, wire, [west, height, first], [middle, height, first])
  guard(p, wire, [east, height, landing], [east, height, first])
  box(p, cement, middle, half - 0.19, (turn + end) / 2, 2 * radius, 0.38, end - turn)
  guard(p, wire, [west, half, end], [east, half, end], 3)
  for (const s of sides) {
    const x = middle + (s * radius) / 2
    const low = s < 0 ? 0 : height
    const sign = -s
    for (let j = 0; j < count - 1; j++) {
      const y = low + sign * (j + 1) * rise
      const z = first + tread * (j + 0.5)
      box(p, 0xcac8bf, x, y - rise, z, radius, 2 * rise, tread + 0.004)
      // A thin return along the exposed edge keeps each tread legible
      // even when the flight is shaded by the landing.
      const edge = frame(x, z + (s * tread) / 2, s > 0 ? 0 : Math.PI)
      const width = radius / 2 - 0.06
      trim.flat(edge, 0x88867f, -width, width, -0.052, 0, y + 0.003)
      trim.face(edge, 0xb4afa4, -width, width, y - 0.038, y, 0.005)
    }
    // The waist follows the line through tread centres. Bias each end
    // by half a riser so the slope never cuts through the steps.
    const startY = low + (sign * rise) / 2
    const endY = half - (sign * rise) / 2
    bar(p, cement, [x, startY - 0.36, first], [x, endY - 0.36, turn], radius, 0.42)
    guard(p, wire, [x + s * (radius / 2 - 0.04), half, turn], [x + s * (radius / 2 - 0.04), half, end])
    for (const dx of [-1, 1]) {
      const u = x + dx * (radius / 2 - 0.04)
      guard(p, wire, [u, low, first], [u, half, turn], 4)
      bar(p, silver, [u - dx * 0.104, low + 0.88, first], [u - dx * 0.104, half + 0.88, turn], 0.052)
    }
  }
  // The columns under each landing leave the lower flight and the
  // entrance to the lift clear. A planted trellis rises through the nose.
  for (const x of [west, east]) {
    box(grounds, cement, x, 2.93, 234.41, 0.42, 5.86, 0.53)
    box(p, cement, x, 5.54, 234.41, 0.54, 0.55, 1.24)
  }
  box(p, cement, middle, 5.43, 234.41, 4.23, 0.6, 0.65)
  box(grounds, cement, middle, half / 2, 240.76, 0.46, half, 0.7)
  box(p, cement, middle, half - 0.6, 240.76, 3.93, 0.46, 0.52)
  for (const x of [west + 0.2, middle - 0.2]) box(p, cement, x, 7.53, 235.41, 0.28, 3.12, 0.34)
  box(p, cement, (west + middle) / 2, 8.97, 235.41, 1.86, 0.35, 0.37)
  for (let i = 0; i < 11; i++) {
    const h = 0.48 + 0.36 * Math.sin(i * 7.43)
    box(p, i % 2 ? 0x33522e : 0x4d6539, west + 0.25 + i * 0.146, 8.8 - h / 2, 235.39, 0.174, h, 0.16)
  }
}

function elevator(p, grounds) {
  const x = 1152.6,
    z = 235.4
  box(grounds, cement, x, 6.14, z, 4.76, 12.28, 4.86)
  box(p, chalk, x, 12.3, z, 4.91, 0.22, 5.02)
  box(p, chalk, x, 11.65, z, 4.82, 0.38, 4.93)
  for (const f of [face(p, x + 2.38, z, Math.PI / 2), face(p, x, z - 2.43, Math.PI)]) {
    for (const base of [0, height]) {
      box(f, glass, 0, base + 1.56, 0.018, 3.69, 3.12, 0.058)
      for (const u of [-1.86, -1, 0, 1, 1.86]) box(f, 0x9d9e95, u, base + 1.56, 0.077, 0.084, 3.12, 0.087)
      box(f, 0x94968f, 0, base + 2.32, 0.073, 3.8, 0.095, 0.091)
    }
    for (const u of [-2.07, 2.07]) box(f, cement, u, 4.61, 0.101, 0.34, 9.22, 0.24)
    for (const y of [3.94, 9.92]) {
      box(f, 0x303737, 0, y, 0.031, 3.74, 1.21, 0.082)
      for (let i = -3; i <= 3; i++) box(f, silver, 0, y + i * 0.177, 0.12, 3.75, 0.064, 0.14)
      box(f, silver, 0, y, 0.14, 0.095, 1.27, 0.12)
    }
  }
  for (const y of [1.03, height + 1.03])
    for (const dz of [-0.46, 0.46]) box(p, silver, x + 2.54, y, z + dz, 0.056, 0.068, 0.81)
  box(p, cement, x + 2.32, 5.86, z, 1, 0.52, 3.86)
  box(p, silver, x + 2.91, 9.29, z, 1.24, 0.087, 3.39)
}

// At each approach the warning sign is on the driver's right and the
// arrow points into the crossing. Leave the curb cuts open between piers.
function crossingSign(p, grounds, x, z, side) {
  const sign = face(p, x, z, (side * Math.PI) / 2)
  const yellow = 0xffb332,
    ink = 0x161b21
  box(grounds, steel, x, 1.47, z, 0.103, 2.94, 0.103)
  box(sign, ink, 0, 2.93, 0.075, 0.91, 0.91, 0.049).rotation.z = Math.PI / 4
  box(sign, yellow, 0, 2.93, 0.103, 0.85, 0.85, 0.02).rotation.z = Math.PI / 4
  box(sign, yellow, 0, 2.04, 0.09, 0.73, 0.31, 0.05)
  mesh(sign, new T.CircleGeometry(0.068, 8), ink, -0.06, 3.19, 0.12)
  for (const [u, y, l, h, a] of [
    [0, 3, 0.13, 0.27, 0.34],
    [-0.135, 3, 0.23, 0.053, 0.64],
    [0.12, 3.02, 0.17, 0.055, -0.54],
    [-0.055, 2.77, 0.075, 0.29, -0.63],
    [0.11, 2.76, 0.081, 0.31, 0.37],
    [0, 2.04, 0.48, 0.066, 0.41],
    [-0.18, 2.04, 0.066, 0.19, -0.21],
    [-0.12, 1.965, 0.18, 0.061, 0.2],
  ])
    box(sign, ink, u, y, 0.122, l, h, 0.014).rotation.z = a
}

function hedge(trim, x, z, w, d, yaw, low, high) {
  const q = frame(x, z, yaw),
    color = 0x607638
  trim.flat(q, 0x788945, -w, w, -d, d, high, finish.hedge)
  for (const s of sides) {
    trim.face(q, color, -w, w, low, high, d * s, finish.hedge, s < 0)
    const [u, , v] = q(s * w, 0, 0)
    trim.face(frame(u, v, yaw + Math.PI / 2), color, -d, d, low, high, 0, finish.hedge, s < 0)
  }
}

// Low clumps on the CASE verge and clipped planting on the PG6 side.
function verge(trim, plant) {
  for (const s of sides) {
    const q = frame(center + s * 8.78, 224.54 - s * 1.02, 0.115)
    trim.flat(q, 0x66503c, -5.88, 5.88, -0.53, 0.53, 0.062)
    for (let i = 0; i < 10; i++) {
      const u = i * 1.17 - 5.26
      for (let j = 0; j < 14; j++) {
        const a = j * 2.4 + i,
          dx = Math.cos(a),
          dz = Math.sin(a)
        const h = 0.48 + 0.19 * Math.cos(i + j * 3.7)
        trim.quad(
          j % 2 ? 0x748039 : 0x939958,
          q(u + 0.5 * dx, h, 0.48 * dz),
          q(u - 0.16 * dz, 0.067, 0.16 * dx),
          q(u + 0.16 * dz, 0.067, -0.16 * dx),
          q(u + 0.46 * dx + 0.08 * dz, h * 0.94, 0.46 * dz - 0.08 * dx),
          undefined,
          true,
          40,
        )
      }
    }
  }
  plant(1, 1138.3, 229.93, 6.3)
}

function approach(p, grounds, plant, trim) {
  // Index overhead steel for a ground-level camera following a player
  // away from the bridge. Both walking levels stay independent.
  trim.barriers.push(
    [center, 193.5, 8, 0, 4.07, 5.14, 5],
    [center, (span.door + span.end) / 2, 3.8, 0, 4.81, 7.8, span.end - span.door],
    [stair.middle, 233.25, 4, 0, 5.12, 7.25, 4.4],
  )
  crossingSign(p, grounds, 1154.45, 224.89, -1)
  crossingSign(p, grounds, 1159.57, 209.12, 1)
  verge(trim, plant)
  for (const [x, z] of bridgePiers) {
    box(grounds, chalk, x, 1.94, z, 0.89, 3.88, 1.03)
    box(grounds, cement, x, 0.36, z, 0.94, 0.72, 1.08)
    box(grounds, cement, x, 4.52, z, 0.71, 1.4, 0.84)
    box(p, shadow, x, 5.12, z, 0.75, 0.115, 0.92)
  }
  // Tie the crossing and both side walks to the lift and stair approach.
  box(grounds, 0xd4cebd, 1157, 0.014, 207.89, 4.62, 0.056, 5.76)
  box(grounds, 0xd4cebd, 1157, 0.014, 227.415, 4.62, 0.056, 8.83)
  box(grounds, 0xd4cebd, 1159.475, 0.014, 233.65, 9.15, 0.056, 3.64)
  // The existing diagonal walk west of the lift ends at x1154.
  box(grounds, 0xd4cebd, 1154.31, 0.008, 241.21, 2.25, 0.056, 2.44)
  box(grounds, 0xd4cebd, 1157, 0.014, 238.96, 4.02, 0.056, 6.98)
  box(grounds, 0xd4cebd, 1157, 0.005, 200.51, 13.5, 0.054, 9.56)
  const apron = frame(1157, 200.51, 0)
  for (const u of [-4.6, -2.3, 0, 2.3, 4.6])
    trim.flat(apron, 0xada999, u - 0.014, u + 0.014, -4.77, 4.77, 0.035)
  for (const v of [-2.4, 0, 2.4]) trim.flat(apron, 0xada999, -6.74, 6.74, v - 0.013, v + 0.013, 0.035)
  for (const x of [1153.25, 1160.56]) box(grounds, chalk, x, 2.37, 193.67, 0.48, 4.73, 0.4)
  // Shallow steps at the recessed doors leave the arcade open.
  for (let i = 0; i < 2; i++) {
    const h = 0.18 + 0.09 * i
    box(grounds, cement, 1157, h / 2, 191.73 - 0.19 * i, 5.75, h, 1.46 - 0.38 * i)
  }
  for (const x of [1154.19, 1159.81]) {
    bar(p, silver, [x, 1.28, 191.42], [x, 1.28, 192.03], 0.049)
    bar(p, silver, [x, 1.28, 192.03], [x, 1.02, 192.5], 0.049)
    for (const z of [191.69, 192.5]) box(grounds, silver, x, 0.655, z, 0.055, z > 192 ? 0.77 : 1.2, 0.055)
  }
  for (const [z, w] of [
    [210.63, 3.32],
    [223.16, 3.32],
  ])
    box(p, 0xe5ae43, center, 0.051, z, w, 0.016, 0.49)
  box(grounds, cement, 1161.91, 0.2, 238.45, 1.66, 0.4, 4.84)
  box(p, 0x493d2b, 1161.91, 0.407, 238.45, 1.51, 0.053, 4.66)
  const bushes = panels()
  hedge(bushes, 1161.92, 238.51, 2.19, 0.68, Math.PI / 2, 0.41, 1.04)
  for (const s of sides) hedge(bushes, center + s * 8.85, 209.25 - s * 1.03, 5.64, 0.54, 0.115, 0.02, 0.82)
  const shrubs = group(grounds)
  shrubs.userData.garden = true
  bushes.install(shrubs)
}

export function techBridge(grounds, plant) {
  const p = group(grounds)
  const wire = wirework()
  const trim = panels()
  spanSteel(p, wire, trim)
  signals(p)
  switchback(p, wire, grounds, trim)
  elevator(p, grounds)
  approach(p, grounds, plant, trim)
  trim.install(grounds)
  combinePanels(p).userData.slopedPanels = true
  wire.install(p)
}
