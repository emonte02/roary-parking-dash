import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three'
import { box, group } from '../../art.js'

const east = 1039.58,
  south = 490.24,
  yaw = Math.PI / 15,
  turn = Math.PI / 4
const postRadius = 1.55,
  deck = 0.038,
  eave = 2.38,
  peak = 2.91,
  run = 1.96
const wood = 0x916538,
  cut = 0xb18250,
  shadow = 0x53371f

// Local X points out of the single open bay, a little south of east.
function point(a, distance, y, offset = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  return [c * distance - s * offset, y, s * distance + c * offset]
}

function canopy(root) {
  const positions = [],
    colors = [],
    indices = [],
    barriers = []
  const tint = new Color()
  function panel(color, ...points) {
    const index = positions.length / 3
    tint.setHex(color)
    for (const p of points) {
      positions.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    for (let i = 2; i < points.length; i++) indices.push(index, index + i - 1, index + i)
  }

  const half = Math.tan(turn / 2)
  // The posts and pickets already close these seven spans in the walking
  // index. Make the continuous rails part of the shell so the diagonal
  // ends don't add a second rectangular shoulder pad across the entrance.
  function rail(angle, y, width, height, color) {
    const r = postRadius * Math.cos(turn / 2)
    const end = r * half - 0.044
    const edge = (side, top, sign) => point(angle, r + (side * width) / 2, y + (top * height) / 2, sign * end)
    for (const s of [-1, 1]) {
      panel(color, edge(1, s, s), edge(1, s, -s), edge(-1, s, -s), edge(-1, s, s))
      panel(wood, edge(s, 1, -s), edge(s, 1, s), edge(s, -1, s), edge(s, -1, -s))
      panel(shadow, edge(s, 1, s), edge(-s, 1, s), edge(-s, -1, s), edge(s, -1, s))
    }
  }

  for (let i = 0; i < 8; i++) {
    const angle = i * turn
    if (i !== 0) {
      rail(angle, 1.045, 0.15, 0.075, cut)
      rail(angle, 0.16, 0.09, 0.088, shadow)
    }
    const side = (r, y, sign) => point(angle, r, y, sign * half * r)
    const left = (r, y) => side(r, y, -1)
    const right = (r, y) => side(r, y, 1)
    const a = left(run, eave),
      b = right(run, eave)
    panel(0x665344, [0, peak, 0], b, a)
    panel(0x89613e, [0, peak - 0.11, 0], left(run, eave - 0.11), right(run, eave - 0.11))
    panel(0x493a2f, a, b, right(run, eave - 0.04), left(run, eave - 0.04))
    panel(
      wood,
      left(run, eave - 0.04),
      right(run, eave - 0.04),
      right(run, eave - 0.16),
      left(run, eave - 0.16),
    )

    // Folded hip caps above the facets and a deeper timber rib underneath.
    const corner = angle - turn / 2
    const hip = (y, shift) => point(corner, run / Math.cos(turn / 2), y, shift)
    const tip = [0, peak, 0]
    const ridge = hip(eave + 0.027, 0)
    panel(0x826a52, tip, ridge, hip(eave - 0.016, -0.056))
    panel(0x725940, tip, hip(eave - 0.016, 0.056), ridge)
    panel(0x493a2f, ridge, hip(eave - 0.016, 0.056), hip(eave - 0.016, -0.056))
    panel(shadow, [0, peak - 0.11, 0], hip(eave - 0.11, -0.05), hip(eave - 0.21, 0), [0, peak - 0.21, 0])
    panel(wood, [0, peak - 0.21, 0], hip(eave - 0.21, 0), hip(eave - 0.11, 0.05), [0, peak - 0.11, 0])

    // The camera samples the underside, including the overhang beyond the posts.
    for (const r of [0.22, 0.61, 1, 1.39, 1.79]) {
      const [x, , z] = point(angle + yaw, r, 0)
      const y = peak - ((peak - eave) * r) / run
      barriers.push([
        east + x,
        south + z,
        (r + 0.2) * half * 2,
        Math.PI / 2 - angle - yaw,
        y - 0.23,
        y + 0.05,
      ])
    }

    panel(shadow, left(1.5, deck), right(1.5, deck), right(1.5, -0.065), left(1.5, -0.065))
  }

  // Run the decking through the opening. Clip each board at the chamfers.
  const plank = (x, sign) => [x, deck, sign * Math.min(1.5, 1.5 * Math.SQRT2 - Math.abs(x))]
  const strip = (color, x, end) => panel(color, plank(x, -1), plank(x, 1), plank(end, 1), plank(end, -1))
  for (let i = -10; i < 10; i++) {
    const x = i * 0.15
    const tone = [0x916b47, 0x876341, 0x8a6746, 0x936f4b][(i + 10) % 4]
    const corner = Math.sign(i) * 1.5 * half
    if (x < corner && corner < x + 0.144) {
      strip(tone, x, corner)
      strip(tone, corner, x + 0.144)
    } else strip(tone, x, x + 0.144)
    strip(shadow, x + 0.144, x + 0.15)
  }

  // The existing lakeside walk starts at x=1041.80. Tuck the short
  // flared landing just over that edge, clear of the main walking line.
  const end = (offset) => [(1041.92 - east + offset * Math.sin(yaw)) / Math.cos(yaw), -0.006, offset]
  const start = (offset) => [1.49, deck - 0.002, offset]
  const foot = ([x, , z]) => [x, -0.065, z]
  const left = start(-0.54),
    right = start(0.54)
  const near = end(-0.69),
    far = end(0.69)
  panel(0xc9bba5, left, right, far, near)
  panel(0x90816d, left, near, foot(near), foot(left))
  panel(0x90816d, far, right, foot(right), foot(far))

  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const shell = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true }))
  shell.userData.staticPanels = true
  shell.userData.barriers = barriers
  shell.castShadow = shell.receiveShadow = true
  root.add(shell)
}

function frame(root) {
  for (let i = 0; i < 8; i++) {
    const face = group(root)
    face.rotation.y = -i * turn
    const [r, , side] = point(turn / 2, postRadius, 0)
    // Both jambs square to the path. Rotating one with the adjoining
    // diagonal rail also rotates its shoulder clearance into the gap.
    const post = box(face, wood, r, 1.18, side, 0.138, 2.36, 0.138)
    if (i === 7) post.rotation.y = -turn
    box(face, shadow, r, 2.275, 0, 0.145, 0.17, 2 * side + 0.05)
    if (!i) continue
    for (let j = -3; j <= 3; j++)
      box(face, j % 2 ? wood : 0x875e36, r, 0.603, j * 0.14, 0.047, 0.81, 0.047).userData.detailDistance = 55
  }
}

export function gazeboThree(root, plant) {
  const shelter = group(root, east, 0, south)
  shelter.rotation.y = -yaw
  canopy(shelter)
  frame(shelter)
  // The palms split into two groups around the roof. Heights include
  // the shared garden's 1.3 trunk extension.
  for (const [x, z, h] of [
    [1039.1, 474.2, 8.1],
    [1039.8, 478.35, 8.6],
    [1040.1, 482.6, 8.9],
    [1039.55, 486, 8.5],
    [1039.8, 495.55, 7.85],
    [1039.45, 499.25, 6.8],
  ])
    plant?.(0, x, z, h / 1.3)
}
