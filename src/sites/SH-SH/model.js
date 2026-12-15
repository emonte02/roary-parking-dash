import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD, Mesh } from 'three'
import { group } from '../../art.js'
import { boards, disc, fascia, glazing, guard, material, modules, paving, plain, shutters } from './finish.js'
import {
  beds,
  center,
  front,
  edge,
  guards,
  halfDepth,
  halfWidth,
  level,
  north,
  outside,
  ramps,
  rise,
  site,
  timber,
  yaw,
} from './plan.js'

const white = 0xfffdf6,
  alloy = 0xdadeda,
  shade = 0x939589
const point = (x, z, y) => [x, y, z]
const deckPoint = (u, v, y) => point(...timber(u, v), y)

// Each local station increases to the right as seen from outside.
const sides = [
  (u, d, y) => [u, y, d],
  (u, d, y) => [-u, y, -d],
  (u, d, y) => [d, y, -u],
  (u, d, y) => [-d, y, u],
]

function barrier(barriers, [x, , z], [u, , v], low, high) {
  const [a, b] = site(x, z)
  const [c, d] = site(u, v)
  barriers.push([(a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b), Math.atan2(b - d, c - a), low, high])
}

function house(face, canopy, close, barriers) {
  const top = 4.17
  for (const [i, at] of sides.entries()) {
    const w = i < 2 ? halfWidth : halfDepth
    const d = i < 2 ? halfDepth : halfWidth
    const bays = i < 2 ? 3 : 2
    const pitch = (2 * w) / bays
    const eave = d + 3.13
    const hinge = i === 0 ? 3.21 : 3.73
    const tip = 3.76
    // Camera sweeps have a 24 cm radius. Cover the shade with strips
    // less than one diameter apart, well above the walking clearance.
    if (close) {
      for (let k = 0; k <= 7; k++) {
        const depth = d + ((eave - d) * k) / 7
        const y = hinge + ((tip - hinge) * k) / 7
        const span = k === 7 ? w + 3.13 : w
        barrier(barriers, at(-span, depth, y), at(span, depth, y), y - 0.1, y + 0.05)
      }
    }
    function wall(color, a, b, bottom, high, out = 0, tile) {
      face(
        color,
        at(a, d + out, bottom),
        at(b, d + out, bottom),
        at(b, d + out, high),
        at(a, d + out, high),
        tile,
      )
    }
    wall(white, -w, w, 3.12, top)
    wall(alloy, -w, w, level, 0.84)
    if (close) {
      wall(shade, -w, w, 3.12, 3.23, 0.025)
      wall(alloy, -w, w, top - 0.055, top + 0.018, 0.018)
    }
    for (let j = 0; j < bays; j++) {
      const a = -w + pitch * j,
        b = a + pitch
      // Broad folding banks on the street, narrower pairs on the two
      // returns. More of the opaque north wall shows between its bays.
      const jamb = [0.18, 0.43, 0.31, 0.33][i]
      const l = a + jamb,
        r = b - jamb
      wall(white, j ? a - jamb : a, l, 0.84, 3.12)
      if (j === bays - 1) wall(white, r, b, 0.84, 3.12)
      const recess = close ? 0.105 : 0
      const pane = i === 1 ? 0xd2dbd5 : [0xf1ede1, white, 0xdce3e1][j]
      wall(pane, l, r, 0.84, 3.12, -recess, j === 1 ? [226, 263, -222, 182] : glazing)
      if (close) {
        for (const k of [l, r]) {
          const [f, g] = k === l ? [0, -recess] : [-recess, 0]
          face(shade, at(k, d + f, 0.84), at(k, d + g, 0.84), at(k, d + g, 3.12), at(k, d + f, 3.12))
        }
        for (const y of [0.84, 3.12]) {
          const [f, g] = y === 0.84 ? [d, d - recess] : [d - recess, d]
          face(alloy, at(l, f, y), at(r, f, y), at(r, g, y), at(l, g, y))
        }
        wall(0xaeb7b4, a + 0.02, a + 0.11, level, 3.78, 0.036)
        if (i === 0 && j !== 1) {
          const x = j === 0 ? r - 0.19 : l + 0.19
          wall(0xcfd3cd, x, x + 0.045, 1.53, 2.04, -0.035)
        }
      }
      // South leaves rise towards the street. The other three arms
      // sit nearly level. Only the frame continues around each void.
      const p = at(a + 0.07, eave, tip),
        q = at(b - 0.07, eave, tip)
      const r1 = at(b - 0.07, d + 0.05, hinge),
        s = at(a + 0.07, d + 0.05, hinge)
      canopy(alloy, p, q, r1, s, shutters)
      face(0xdbc7a9, q, p, s, r1, shutters)
      if (!close) continue
      for (const u of j ? [a] : [a, w]) {
        const x = at(u, eave, 3.79),
          y = at(u, d, 3.79)
        face(alloy, x, y, at(u, d, 3.6), at(u, eave, 3.6))
        face(white, y, x, at(u, eave, 3.6), at(u, d, 3.6))
        face(
          white,
          at(u - 0.052, eave, 3.79),
          at(u + 0.052, eave, 3.79),
          at(u + 0.052, d, 3.79),
          at(u - 0.052, d, 3.79),
        )
      }
    }
    const end = w + 3.13
    wall(white, -end, end, 3.59, 3.8, 3.13)
    wall(alloy, end, -end, 3.59, 3.8, 3.02)
    face(
      white,
      at(-end, eave, 3.8),
      at(end, eave, 3.8),
      at(end, eave - 0.11, 3.8),
      at(-end, eave - 0.11, 3.8),
    )
    if (close)
      face(
        shade,
        at(end, eave, 3.59),
        at(-end, eave, 3.59),
        at(-end, eave - 0.11, 3.59),
        at(end, eave - 0.11, 3.59),
      )
  }
  canopy(
    white,
    [-halfWidth, top, halfDepth],
    [halfWidth, top, halfDepth],
    [halfWidth, top, -halfDepth],
    [-halfWidth, top, -halfDepth],
  )
  for (let row = 0; row < 6; row++) {
    const z = -3.78 + row * 1.27
    const l = -4.12,
      n = row === 2 || row === 3 ? 5 : 6,
      r = l + n * 1.33
    const high = 4.59,
      low = 4.43
    const [u, v, w, h] = modules
    face(
      white,
      [l, low, z + 1.24],
      [r, low, z + 1.24],
      [r, high, z],
      [l, high, z],
      [u, v + (row * h) / 6, (w * n) / 6, h / 6],
    )
    if (row === 5 || row === 0 || close)
      face(0x425057, [l, 4.21, z + 1.24], [r, 4.21, z + 1.24], [r, low, z + 1.24], [l, low, z + 1.24])
    if (close) {
      face(0x48545a, [r, 4.21, z], [l, 4.21, z], [l, high, z], [r, high, z])
      for (const x of [l, r]) {
        const [a, b] = x === l ? [z, z + 1.24] : [z + 1.24, z]
        face(0x697371, [x, 4.21, a], [x, 4.21, b], [x, x === l ? low : high, b], [x, x === l ? high : low, a])
      }
    }
  }
}

function approaches(face, barriers, close) {
  // The concrete reaches the north edge of the campus sidewalk, with
  // extra width at the western turn. Keep the through pavement unpainted.
  const south = (x) => (233.02 - center[1] + Math.sin(yaw) * x) / Math.cos(yaw)
  face(
    white,
    point(-13.46, south(-13.46), 0.006),
    point(12.89, south(12.89), 0.006),
    point(12.89, -11.25, 0.006),
    point(-13.46, -11.25, 0.006),
    paving,
  )
  face(
    white,
    [-16.35, 0.006, -3.62],
    [-13.46, 0.006, -3.62],
    [-13.46, 0.006, -11.25],
    [-16.35, 0.006, -11.25],
    [5, 452, 24, 22],
  )
  for (const bed of beds) {
    const cap = bed.map(([x, z]) => [x, 0.28, z])
    face(0xb19d7b, ...cap, boards)
    if (close)
      for (let i = 0; i < cap.length; i++) {
        const [x, , z] = cap[i],
          [a, , b] = cap[(i + 1) % cap.length]
        face(white, [x, 0.006, z], [a, 0.006, b], cap[(i + 1) % cap.length], cap[i], fascia)
      }
  }
  const p = deckPoint
  function floor(a, b, lo, hi, h = level, k = h) {
    const [x, y, w, d] = boards
    face(white, p(a, hi, k), p(b, hi, k), p(b, lo, h), p(a, lo, h), [
      x + ((a + outside) * w) / (2 * outside),
      y + ((lo - north) * d) / 15,
      ((b - a) * w) / (2 * outside),
      ((hi - lo) * d) / 15,
    ])
  }
  const bottom = front.at(-1)[1]
  floor(-edge, edge, north, bottom)
  face(
    white,
    ...front.slice(0, 3).map(([x, z]) => p(x, z, level)),
    p(-edge, bottom, level),
    [30, 224, 138, 20],
  )
  for (const ramp of ramps) {
    const { sign, foot, head, end } = ramp
    const [a, b] = sign < 0 ? [-outside, -edge] : [edge, outside]
    if (foot > north) floor(a, b, north, foot, 0.04)
    floor(a, b, foot, head, rise(ramp, foot), level)
    floor(a, b, head, end)
  }
  for (const [a, b, x, z, h, k] of guards) {
    const length = Math.hypot(x - a, z - b)
    if (close) barrier(barriers, p(a, b, h), p(x, z, k), 0, Math.max(h, k) + 1.05)
    const n = close ? Math.ceil(length / 5.8) : 1
    for (let j = 0; j < n; j++) {
      function at(t, dy) {
        const f = (j + t) / n
        return p(a + (x - a) * f, b + (z - b) * f, h + (k - h) * f + dy)
      }
      for (const [l, r] of [
        [0, 1],
        [1, 0],
      ]) {
        // The boards and cables share one atlas strip. Extend the
        // bottom into the apron so the reveal stays level up each slope.
        face(white, at(l, -level), at(r, -level), at(r, 1.05), at(l, 1.05), guard)
      }
    }
  }
  // Four low dark glazed sections follow the angled front edge.
  if (close) {
    for (const v of [7.36, 8.02, 8.55]) barrier(barriers, p(-3.65, v, 0), p(0.97, v, 0), 0, 1.24)
  }
  for (let i = 0; i < 4; i++) {
    const a = -3.65 + i * 1.16,
      b = a + 1.1
    face(white, p(a, 8.58, 0.54), p(b, 8.58, 0.54), p(b, 7.25, 1.24), p(a, 7.25, 1.24), [260, 212, 40, 32])
    if (close) face(shade, p(b, 8.58, 0.54), p(a, 8.58, 0.54), p(a, 7.25, 1.24), p(b, 7.25, 1.24))
    // Beyond the near level the panel face hides its narrow foot and frame.
    if (!close) continue
    const x = (a + b) / 2
    face(
      shade,
      p(x - 0.045, 8.32, 0),
      p(x + 0.045, 8.32, 0),
      p(x + 0.045, 8.32, 0.68),
      p(x - 0.045, 8.32, 0.68),
    )
    face(alloy, p(a, 8.58, 0.48), p(b, 8.58, 0.48), p(b, 8.58, 0.54), p(a, 8.58, 0.54))
  }
}

function panels(layer, casts) {
  const vertices = [],
    colors = [],
    uv = [],
    indices = [],
    result = new Mesh(new BufferGeometry(), material())
  const color = new Color()
  function face(tint, a, b, c, d, tile = plain) {
    const index = vertices.length / 3
    color.setHex(tint)
    for (const point of [a, b, c, d]) {
      vertices.push(...point)
      colors.push(color.r, color.g, color.b)
    }
    const [x, y, w, h] = tile
    for (const [s, t] of [
      [x, y + h],
      [x + w, y + h],
      [x + w, y],
      [x, y],
    ])
      uv.push(s / 512, 1 - t / 512)
    indices.push(index, index + 1, index + 2, index, index + 2, index + 3)
  }
  function finish() {
    const { geometry } = result
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    result.castShadow = casts
    result.receiveShadow = true
    result.userData.staticPanels = true
    result.userData.slopedPanels = true
    layer.add(result)
    return result
  }
  return { face, finish }
}

function exterior(close) {
  const layer = new Group()
  const body = panels(layer, false)
  const sunshade = close ? panels(layer, true) : body
  const barriers = []
  house(body.face, sunshade.face, close, barriers)
  approaches(body.face, barriers, close)
  if (close) {
    // Five shallow saucer lights sit just outside the concrete.
    for (const [x, z] of [
      [-14.41, 8.06],
      [-14.1, -0.55],
      [-10, -11.79],
      [0.06, -11.75],
      [9.68, -11.58],
    ]) {
      const h = z > 0 ? 4.25 : 4.38
      const [a, b] = site(x, z)
      barriers.push([a, b, 0.15, 0, 0, h])
      for (const side of sides) {
        const at = (u, v, y) => {
          const [dx, , dz] = side(u, v, y)
          return [x + dx, y, z + dz]
        }
        body.face(
          0x4b5455,
          at(-0.055, 0.055, 0),
          at(0.055, 0.055, 0),
          at(0.055, 0.055, h),
          at(-0.055, 0.055, h),
        )
      }
      for (const s of [-0.55, 0.55]) {
        body.face(
          white,
          [x - s, h, z + 0.55],
          [x + s, h, z + 0.55],
          [x + s, h, z - 0.55],
          [x - s, h, z - 0.55],
          disc,
        )
      }
    }
  }
  const skin = body.finish()
  if (close) {
    skin.userData.barriers = barriers
    sunshade.finish()
  } else {
    layer.visible = false
    skin.raycast = () => {}
  }
  return layer
}

export function solarHouse(root, plant) {
  const g = group(root, center[0], 0, center[1])
  g.rotation.y = yaw
  const lod = new LOD()
  lod.addLevel(exterior(true), 0)
  lod.addLevel(exterior(false), 30, 0.08)
  g.add(lod)
  // Twin groups of fan palms and the staggered smaller line above the
  // island bank. Heights account for garden's extra stretch on the trunk.
  for (const [x, z, h] of [
    [832.6, 217.4, 4.55],
    [842.1, 217.6, 4.15],
    [839.9, 222.3, 4.7],
    [832.3, 227.3, 5.65],
    [842.7, 227.5, 5.0],
    [884.5, 217.2, 4.9],
    [892.6, 215.7, 5.1],
    [884.8, 223.4, 4.65],
    [890.1, 221.3, 5.3],
    [899.2, 219.6, 5.8],
    [853.7, 205.65, 5.85],
    [862.2, 205.7, 5.75],
    [867.6, 205.0, 5.6],
    [874.7, 204.3, 6.3],
    [878.3, 206.4, 5.4],
    [882, 204.6, 5.5],
  ])
    plant(0, x, z, h)
}
