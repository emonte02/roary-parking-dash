import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD } from 'three'
import { box, group, mesh } from '../../art.js'
import { endWall, finish, flutes, lattice, leaf, marker, panes, plain } from './finish.js'
import { center, doors, halfWidth as w, halfLength as l, opening, recess, yaw } from './plan.js'

const siding = 0xd9e0e4,
  fascia = 0xf5f3ea,
  edge = 0x959a95,
  shadow = 0x505959,
  roof = 0x515252
const ridge = 3.24,
  eave = 3.045,
  reach = w + 0.16,
  end = l + 0.16,
  fold = 0.115
const head = eave - fold + ((reach - w) * (ridge - eave)) / reach

function shell(face, close) {
  for (const s of [-1, 1]) {
    // Keep the end returns, light rakes and soffits continuous at the ridge.
    const x = s * reach,
      z = s * end
    const top = [
      [0, ridge, -z],
      [0, ridge, z],
      [x, eave, z],
      [x, eave, -z],
    ]
    const under = top.map(([a, y, b]) => [a, y - fold, b])
    face(roof, ...top)
    face(edge, ...under.toReversed())
    for (let k = 1; k < 4; k++) {
      const next = (k + 1) % 4
      face(fascia, under[k], under[next], top[next], top[k])
    }
    const run = s * 0.12
    face(0x444644, [0, ridge + 0.018, -z], [0, ridge + 0.018, z], [run, ridge, z], [run, ridge, -z])

    // More of the lattice shows on the field side as the lawn falls away.
    const p = (u, y, out = 0) => [s * u, y, s * (l + out)]
    const left = s > 0 ? 0.12 : 0.52,
      right = s > 0 ? 0.52 : 0.12
    // Keep the paint level across the grade change below the lettering.
    face(siding, p(-w, 0.12), p(w, 0.12), p(w, head), p(-w, head), s > 0 ? endWall : flutes)
    face(siding, p(-w, head), p(w, head), p(0, ridge - fold))
    face(0xe9e8e0, p(-w, -0.065, 0.009), p(w, -0.065, 0.009), p(w, right, 0.009), p(-w, left, 0.009), lattice)
    if (!close) continue
    face(fascia, p(-w, left, 0.019), p(w, right, 0.019), p(w, right + 0.04, 0.019), p(-w, left + 0.04, 0.019))
    for (const a of [-w, w - 0.08])
      face(fascia, p(a, 0, 0.014), p(a + 0.08, 0, 0.014), p(a + 0.08, head, 0.014), p(a, head, 0.014))
    if (s > 0) {
      face(shadow, p(-0.25, 2.68, 0.025), p(0.25, 2.68, 0.025), p(0.25, 2.97, 0.025), p(-0.25, 2.97, 0.025))
      face(0xe7d8ac, p(-0.18, 2.71, 0.035), p(0.18, 2.71, 0.035), p(0.18, 2.84, 0.035), p(-0.18, 2.84, 0.035))
      face(edge, p(-0.26, 2.87, 0.14), p(0.26, 2.87, 0.14), p(0.26, 2.95), p(-0.26, 2.95))
    }
  }
}

function doorstep(face, point, u) {
  // Leave the through walk to the shared grounds. The south tongue wraps
  // around the clipped end of the walk and the two thresholds stay at grade.
  const pad = u < 0 ? 0.69 : 1.35,
    a = u - 0.78,
    b = u + 0.78
  face(
    0xc7c6bb,
    point(b, 0.06, -recess),
    point(a, 0.06, -recess),
    point(a, -0.007, pad),
    point(b, -0.007, pad),
  )
  for (const side of [-1, 1]) {
    const at = u + side * 0.78
    const top = [point(at, 0.06), point(at, -0.007, pad), point(at, -0.06, pad), point(at, -0.06)]
    face(edge, ...(side === 1 ? top : top.toReversed()))
  }
}

function longSide(face, west, close) {
  // Positive station goes right along the elevation, as seen from outside.
  const point = (u, y, out = 0) => (west ? [-w - out, y, u] : [w + out, y, -u])
  function panel(tint, a, b, low, high, out = 0, tile = plain) {
    face(tint, point(a, low, out), point(b, low, out), point(b, high, out), point(a, high, out), tile)
  }
  const skirt = west ? 0.12 : 0.52
  function wall(a, b, low = skirt, high = head) {
    // Crop in wall coordinates to carry the flutes across each reveal.
    const [x, y, width, height] = flutes
    panel(siding, a, b, low, high, 0, [
      x + (width * (a + l)) / (2 * l),
      y + (height * (head - high)) / (head - skirt),
      (width * (b - a)) / (2 * l),
      (height * (high - low)) / (head - skirt),
    ])
  }
  const windows = west ? [-8, -3, -1.15, 1.05, 2.9, 7.65] : [-7.65, -4.3, -1.2, 0.5, 2.8, 5.3, 8]
  const stations = west ? [...windows, ...doors].sort((a, b) => a - b) : windows
  // Avoid stretching the mesh across different bay widths.
  if (west) {
    let from = -l
    for (const to of [...doors.map((u) => u - opening / 2), l]) {
      panel(edge, from, to, -0.065, skirt)
      if (close) panel(fascia, from, to, skirt, skirt + 0.04, 0.01)
      from = to + opening
    }
  } else {
    for (let i = 0; i < 3; i++)
      panel(fascia, -l + (i * 2 * l) / 3, -l + ((i + 1) * 2 * l) / 3, -0.065, skirt, 0, lattice)
    if (close) panel(fascia, -l, l, skirt, skirt + 0.04, 0.01)
  }
  if (!close) wall(-l, l)
  let last = -l
  for (const u of stations) {
    const door = west && doors.includes(u)
    const wide = Math.abs(u) > 7 || (!west && u === -4.3)
    const half = door ? opening / 2 : wide ? 0.445 : 0.29
    const a = u - half,
      b = u + half,
      low = door ? 0.06 : 0.76,
      high = door ? 2.22 : 2.18,
      back = door ? -recess : -0.065
    const tile = door ? leaf : panes[!west || u < 0 ? 0 : u > 6 ? 2 : 1]
    if (door) doorstep(face, point, u)
    if (!close) {
      panel(0xffffff, a, b, low, high, 0.018, tile)
      continue
    }
    wall(last, a)
    if (!door) wall(a, b, skirt, low)
    wall(a, b, high, head)
    face(shadow, point(a, low), point(a, low, back), point(a, high, back), point(a, high))
    face(edge, point(b, low, back), point(b, low), point(b, high), point(b, high, back))
    face(shadow, point(a, high), point(a, high, back), point(b, high, back), point(b, high))
    panel(fascia, a - 0.045, a, low, high, 0.016)
    panel(fascia, b, b + 0.045, low, high, 0.016)
    panel(fascia, a - 0.045, b + 0.045, high, high + 0.055, 0.016)
    panel(shadow, a - 0.05, b + 0.05, high + 0.055, high + 0.074, 0.009)
    panel(0xffffff, a, b, low, high, back, tile)
    if (door) {
      const handle = u + Math.sign(u) * 0.35
      panel(shadow, handle - 0.04, handle + 0.04, 0.91, 1.14, back + 0.012)
      panel(edge, handle - 0.072, handle + 0.072, 1, 1.044, 0.008)
    } else {
      face(fascia, point(a, low, 0.065), point(b, low, 0.065), point(b, low, back), point(a, low, back))
      panel(edge, a - 0.055, b + 0.055, low - 0.055, low, 0.065)
      panel(shadow, a - 0.048, b + 0.048, low - 0.08, low - 0.055, 0.005)
    }
    last = b
  }
  if (!close) return
  wall(last, l)
  for (const a of [-l, l - 0.085]) panel(fascia, a, a + 0.085, skirt, head, 0.014)
  panel(shadow, -l, l, head - 0.06, head, 0.02)
  if (west) {
    panel(edge, l - 0.18, l - 0.09, 0.15, head, 0.065)
    panel(shadow, l - 0.19, l - 0.16, 0.15, head, 0.07)
  }
}

// The small direction board is separate from the existing Lot 29 sign.
// The shared box batch also indexes the board and its support for walking.
function lawnSign(root, face) {
  const x = 203.26,
    z = 514.28,
    angle = -0.38
  const stand = group(root, x, 0, z)
  stand.rotation.y = angle
  box(stand, edge, 0, 0.18, 0, 0.11, 0.42, 0.11)
  box(stand, 0x203351, 0, 0.7, 0, 0.91, 0.99, 0.09)
  box(stand, 0xe0b758, 0, 1.2, 0, 0.94, 0.074, 0.12)
  const toLocal = (u, h) => {
    const dx = x - center[0] + u * Math.cos(angle) + 0.05 * Math.sin(angle),
      dz = z - center[1] - u * Math.sin(angle) + 0.05 * Math.cos(angle)
    return [dx * Math.cos(yaw) - dz * Math.sin(yaw), h, dz * Math.cos(yaw) + dx * Math.sin(yaw)]
  }
  face(0xffffff, toLocal(-0.45, 0.21), toLocal(0.45, 0.21), toLocal(0.45, 1.19), toLocal(-0.45, 1.19), marker)
}

function skin(root, close) {
  const positions = [],
    colors = [],
    uv = [],
    indices = [],
    tint = new Color()
  function face(color, a, b, c, d, tile = plain) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      positions.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    const [x, y, width, height] = tile
    uv.push(x, 512 - y - height, x + width, 512 - y - height, x + width, 512 - y)
    indices.push(i, i + 1, i + 2)
    if (d) {
      indices.push(i, i + 2, i + 3)
      uv.push(x, 512 - y)
    }
  }
  shell(face, close)
  longSide(face, true, close)
  longSide(face, false, close)
  if (close) lawnSign(root, face)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setAttribute(
    'uv',
    new Float32BufferAttribute(
      uv.map((v) => v / 512),
      2,
    ),
  )
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const layer = new Group()
  layer.visible = close
  const body = mesh(layer, geo, finish(), 0, 0, 0)
  body.userData.staticPanels = true
  body.castShadow = body.receiveShadow = true
  if (!close) body.raycast = () => {}
  return layer
}

export function rotcTrailer(root, plant, rings, mainFaces) {
  // Both levels share a single texture and the same silhouette. Always
  // sample the detailed skin for probe rays, even after a distant view.
  const lod = new LOD()
  lod.position.set(center[0], 0, center[1])
  lod.rotation.y = yaw
  lod.addLevel(skin(root, true), 0)
  lod.addLevel(skin(root, false), 65, 0.08)
  root.add(lod)
}
