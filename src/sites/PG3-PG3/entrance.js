import { ExtrudeGeometry, Shape } from 'three'
import { box, group, label, mesh, white, yellow } from '../../art.js'
import { stair, southeast } from './plan.js'

const stone = 0xf0d6b9,
  cream = 0xfff0d4,
  joint = 0xbca48e,
  shadow = 0x26292c,
  salmon = 0xe5a986

// Local +Z points outdoors. Only the low wall, sill and paint survive the
// driving cutaway. Never bridge a driveway with a solid at grade.
function wall(base, face, left, right, corner = false) {
  const w = right - left,
    u = (left + right) / 2
  // Recess the cutaway barrier behind the screen so the bars can run
  // almost to grade without creating a second, walkable opening.
  box(base, joint, u, 0.5, -0.315, w, 1, 0.21)
  box(base, stone, u, 0.14, -0.18, w, 0.28, 0.47)
  if (corner) {
    box(face, salmon, u, 2.05, -0.1, w, 3.54, 0.56)
    box(face, cream, u, 3.73, 0.12, w, 0.18, 0.3)
    for (const y of [1.64, 2.49, 3.34]) box(face, joint, u, y, 0.2, w, 0.033, 0.03)
    return
  }

  // The arcade has narrower, taller grilles than the vents upstairs.
  if (w < 1.5) {
    box(face, stone, u, 2.39, -0.1, w, 4.22, 0.54)
    return
  }
  box(face, shadow, u, 1.75, -0.19, w, 2.94, 0.11)
  box(face, stone, u, 3.86, -0.15, w, 1.32, 0.64)
  box(face, joint, u, 3.63, 0.18, w, 0.045, 0.05)
  box(face, cream, u, 4.07, 0.18, w, 0.19, 0.24)
  box(face, joint, u, 4.27, 0.17, w, 0.075, 0.25)
  box(face, cream, u, 4.42, 0.09, w, 0.16, 0.55)
  const bays = Math.max(1, Math.round(w / 3.15))
  const step = w / bays
  for (let i = 0; i <= bays; i++) {
    const pier = i === 0 || i === bays ? 0.49 : 0.94
    const center = left + i * step + (i === 0 ? pier / 2 : i === bays ? -pier / 2 : 0)
    box(face, stone, center, 1.74, -0.09, pier, 2.92, 0.52)
    if (i === bays) continue
    const x = left + (i + 0.5) * step
    for (let j = -3; j <= 3; j++)
      box(face, 0x575955, x + (j * (step - 0.94)) / 8, 1.74, -0.045, 0.045, 2.92, 0.055)
    box(face, 0x454948, x, 2.52, -0.013, step - 0.94, 0.046, 0.066)
  }
}

function markings(base, width, flow, offset) {
  for (const side of [-1, 1]) box(base, white, side * (width / 2 - 0.32), 0.092, 1.2, 0.12, 0.02, 6.3)
  // The central separator is paint only. Both directions and the full
  // width of the original Free Drive gate remain available.
  if (offset) box(base, yellow, 0, 0.093, 1.1, 0.18, 0.022, 6.6)
  for (const lane of offset ? [-1, 1] : [flow === 'out' ? -1 : 1]) {
    const arrow = group(base, lane * offset, 0.099, 2.49)
    if (lane < 0) arrow.rotation.y = Math.PI
    box(arrow, white, 0, 0, 0.05, 0.27, 0.022, 2.35)
    for (const s of [-1, 1]) box(arrow, white, s * 0.34, 0, -0.67, 0.26, 0.022, 1.31).rotation.y = s * 0.65
  }
}

function arch(p, w) {
  const half = w / 2 + 0.46
  const spandrel = new Shape()
  spandrel.moveTo(-half, 3.96)
  spandrel.quadraticCurveTo(0, 9.08, half, 3.96)
  spandrel.lineTo(half, 7.04)
  spandrel.lineTo(-half, 7.04)
  spandrel.closePath()
  mesh(
    p,
    new ExtrudeGeometry(spandrel, { depth: 0.44, bevelEnabled: false, curveSegments: 24 }),
    cream,
    0,
    0,
    0.17,
  )
  box(p, salmon, 0, 5.245, -0.14, w + 0.92, 3.59, 0.6)
  label(p, 'PANTHER PARKING GARAGE', 0, 5.18, 0.18, 5.61, 0.49, 0, null, '#553325')
  // The recessed name panel sits behind the arch. The light pier caps
  // carry the horizontal course across the two shoulders.
  box(p, 0xc68467, 0, 5.66, 0.167, 5.7, 0.045, 0.02)
  for (const s of [-1, 1]) {
    // Keep the projection inside the game's 40 cm pedestrian buffer
    // until the spring line, where the deeper arch bears on the cap.
    box(p, cream, s * (half - 0.23), 1.98, 0.03, 0.46, 3.96, 0.64)
    box(p, cream, s * (half - 0.23), 3.93, 0.45, 0.46, 0.2, 0.32)
    box(p, joint, s * (half - 0.23), 3.76, 0.43, 0.46, 0.16, 0.45)
  }
  box(p, shadow, 0, 4.04, 0.19, 1.37, 0.94, 0.1)
  label(p, 'PG3', 0, 4.04, 0.25, 1.16, 0.63, 0, '#17283e', '#ffce49')
}

function opening(base, face, gate) {
  const { width, flow, offset } = gate
  markings(base, width, flow, offset)
  const both = flow === 'both'
  if (both) arch(face, width)
  else {
    box(face, stone, 0, 3.965, -0.1, width, 1.03, 0.62)
    box(face, cream, 0, 4.43, 0.14, width, 0.14, 0.48)
  }
  box(face, shadow, 0, 3.535, -0.31, width, 0.17, 1.14)
  for (const lane of both ? [-1, 1] : [flow === 'out' ? -1 : 1]) {
    const out = lane < 0
    const x = both ? lane * 2.83 : 0
    const words = out ? 'EXIT ONLY' : 'ENTRANCE'
    const bg = out ? '#a23d30' : '#134366'
    const w = both ? 3.26 : 4.06
    box(face, cream, x, 4.02, 0.25, w + 0.22, 0.86, 0.19)
    label(face, (both ? '' : 'PG3   ') + words, x, 4.02, 0.37, w, 0.67, 0, bg)
    box(face, out ? 0xd4523e : 0x1fbc8d, x, 3.61, 0.36, w, 0.085, 0.07)
  }
  if (!both)
    for (const s of [-1, 1]) {
      const x = s * (width / 2 + 0.235)
      box(face, stone, x, 1.8, -0.14, 0.47, 3.6, 0.94)
      box(face, joint, x, 0.26, 0.15, 0.47, 0.52, 0.39)
    }
  // The shallow headers and lights stop above the common 3.45 m clearance.
  for (const z of [-2.2, -5.8, -9.4]) {
    box(face, 0x9a9286, 0, 3.68, z, width + 0.45, 0.29, 0.42)
    for (const s of [-1, 1]) box(face, 0xffefca, s * width * 0.3, 3.51, z, 0.78, 0.07, 0.22)
  }
}

export function front(base, shell, g) {
  for (const s of [-1, 1]) {
    const corner = s > 0 ? southeast : stair
    const long = (root) => {
      const side = group(root, g.cx, 0, g.cz + (s * g.h) / 2)
      side.rotation.y = s < 0 ? Math.PI : 0
      return side
    }
    const back = long(base),
      face = long(shell)
    const l = -g.w / 2,
      r = g.w / 2,
      end = r - corner.x
    wall(back, face, l, l + stair.x, true)
    wall(back, face, l + stair.x, end)
    wall(back, face, end, r, true)
    const short = (root) => {
      const side = group(root, g.cx + (s * g.w) / 2, 0, g.cz)
      side.rotation.y = (s * Math.PI) / 2
      return side
    }
    const sill = short(base),
      endFace = short(shell)
    const first = -g.h / 2 + corner.z
    const last = g.h / 2 - stair.z
    wall(sill, endFace, -g.h / 2, first, true)
    let left = first
    if (s > 0) {
      for (const gate of [...g.gates].sort((a, b) => b.z - a.z)) {
        const u = g.cz - gate.z
        wall(sill, endFace, left, u - gate.width / 2)
        opening(group(sill, u), group(endFace, u), gate)
        left = u + gate.width / 2
      }
    }
    wall(sill, endFace, left, last)
    wall(sill, endFace, last, g.h / 2, true)
  }
}
