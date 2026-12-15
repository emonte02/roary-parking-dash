import { batch, box, label, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { masonry } from '../../materials.js'
import { porches, roof, stair, yaw } from './plan.js'

const white = 0xfffdec,
  cream = 0xffefc8,
  shadow = 0xa58862,
  coping = 0xe3ded0,
  bronze = 0x5b584a
const east = Math.PI / 2,
  west = -east,
  north = Math.PI
const paint = masonry(),
  faces = masonry(false, true)

function panel(g, color, x, y, d, w, h) {
  mesh(g, labelPanel, color, x, y, d, w, h)
}

// A pair of short high lights interrupts each long lake-side window row.
// The projecting ends have continuous pale spandrels between the sashes.
function sash(fine, x, width, backed, floors) {
  const vent = width < 0.6
  if (backed) panel(fine, cream, x, 1.41 * floors, 0.012, width + 0.17, 2.82 * floors - 0.05)
  for (let i = 0; i < floors; i++) {
    const y = stair.top * i + (vent ? 2.2 : 1.64),
      h = vent ? 0.44 : 1.17
    const tone = Math.floor(x * 5 + i * 17) % 3
    panel(fine, white, x, y, 0.026, width + 0.085, h + 0.085)
    panel(fine, tone === 0 ? 0x344348 : tone === 1 ? 0x273a43 : 0x44595e, x, y, 0.034, width, h)
    if (!vent) {
      panel(fine, 0x596867, x - width * 0.235, y, 0.038, width * 0.46, h - 0.04)
      panel(fine, 0x263238, x, y + h * 0.43, 0.04, width, 0.11)
      panel(fine, white, x, y, 0.048, 0.061, h)
      box(fine, white, x, y - h / 2 - 0.023, 0.074, width + 0.13, 0.048, 0.148)
      panel(fine, shadow, x, y - h / 2 - 0.078, 0.018, width + 0.1, 0.055)
    }
  }
}

function condenser(g, x) {
  box(g, 0xaba28c, x, 0.09, 0.49, 1.36, 0.16, 0.83)
  box(g, 0xcfcbbb, x, 0.515, 0.46, 1.18, 0.72, 0.65)
  panel(g, 0x494e4b, x - 0.11, 0.525, 0.792, 0.77, 0.58)
  for (let i = 0; i < 6; i++) panel(g, 0x999b8d, x - 0.11, 0.295 + i * 0.09, 0.795, 0.78, 0.023)
  box(g, 0x8e816e, x + 0.54, 1.81, 0.12, 0.085, 2.35, 0.14)
}

// All sash normals follow one of four wall directions. Share those
// visibility checks across the court instead of allocating one per pane.
const directions = [0, east, west, north].map((angle) => {
  const nx = Math.sin(angle + yaw),
    nz = Math.cos(angle + yaw)
  return (p, camera, d) => ((camera[12] - p.x) * nx + (camera[14] - p.z) * nz > 0 ? d : Infinity)
})

export function elevations(root, detail) {
  // Each run starts at its left end when viewed from the lawn. Widths
  // and steps turn with the wall, including blank service returns.
  function wall(x, z, angle, len, openings = [], units = [], floors = 2) {
    const fine = face(detail, x, z, angle)
    const top = floors === 1 ? 3.1 : roof
    box(face(root, x, z, angle), 0xe9d1a3, len / 2, top + 0.18, -0.1, len, 0.42, 0.205)
    box(fine, coping, len / 2, top + 0.4, -0.097, len + 0.06, 0.065, 0.265)
    for (const y of floors === 1 ? [2.79] : [2.79, 5.55]) {
      box(fine, white, len / 2, y, 0.035, len + 0.05, 0.108, 0.095)
      // Retain a flat white band beyond the close-up trim range.
      panel(fine, white, len / 2, y, 0.056, len, 0.108)
      panel(fine, shadow, len / 2, y - 0.085, 0.009, len, 0.068)
    }
    for (const opening of openings) {
      const [at, w, backed] = Array.isArray(opening) ? opening : [opening, 1.13, false]
      sash(fine, at, w, backed, floors)
    }
    for (const at of units) condenser(fine, at)
    return fine
  }

  const lake = [1.85, 4.85, [7.55, 1.13, true], [10.45, 0.33], [11.85, 0.33], [15.05, 1.13, true]]
  wall(0, 8.75, west, 16.4, lake, [10.85])
  wall(0, 25.15, 0, 5.35, [3.9])
  wall(5.35, 25.15, west, 3.95, [[1.9, 1.69, true]])
  wall(5.35, 29.1, 0, 3.2)
  wall(8.55, 29.1, west, 7.05, [1.8, 4.9])
  wall(8.55, 36.15, 0, 16.25, lake, [10.2])
  wall(24.8, 36.15, east, 5.15, [2.15], [3.86])
  wall(24.8, 31, 0, 4.2)
  wall(29, 31, east, 7.25, [[1.75, 1.65, true], 4.9])
  wall(29, 23.75, 0, 13.5, [1.35, 4.21, [6.62, 1.13, true], 10.25], [3, 11.9])
  wall(42.5, 23.75, east, 13.95, [1.25, 4.04, 6.7, [9.85, 0.36], [12.25, 1.13, true]], [8.4])
  wall(42.5, 9.8, north, 8.65, [4.95, 7.22])
  wall(33.85, 9.8, west, 7.4, [3.9])
  wall(28.55, 17.2, north, 4.55, [2.85])
  wall(24, 17.2, west, 5.05, [2.65])
  wall(24, 22.25, north, 3.35, [1.76])
  wall(20.65, 22.25, west, 6.85, [2.75])
  wall(20.65, 29.1, north, 0.4)
  wall(14.95, 29.1, north, 1.5)
  wall(13.45, 29.1, east, 8.3, [1.52, 4.07, 6.65])
  wall(13.45, 20.8, north, 6.7, [3.8])
  wall(6.75, 20.8, east, 0.75)
  wall(6.75, 14.75, east, 1.2)
  wall(6.75, 13.55, 0, 8.75, [1.65, 4.33, 7.17])
  wall(15.5, 13.55, east, 7.15, [3.18])
  wall(20.8, 6.4, 0, 4.5)
  wall(25.3, 6.4, east, 5.4, [3.85])
  wall(25.3, 1, north, 4.9, [1.32, 3.64])
  wall(20.4, 1, east, 1)
  wall(20.4, 0, north, 13.25, [1.08, 4, 6.28, [10.18, 1.13, true]], [8])
  wall(7.15, 0, west, 8.75, [3.42, 6.85])
  wall(7.15, 8.75, north, 7.15, [1.9, 5.1])

  // The small projection beside the parking bend stops at the first roof.
  wall(22.2, 6.4, west, 4.4, [], [], 1)
  wall(22.2, 10.8, 0, 3.1, [[1.52, 1.21, true]], [], 1)
  const end = wall(25.3, 10.8, east, 4.4, [], [], 1)
  label(end, 'D', 1.03, 2.12, 0.077, 0.85, 1.04, 0, null, '#526456')
  panel(end, bronze, 2.81, 1.05, 0.03, 1.1, 2.1)
  panel(end, 0x796d56, 2.81, 1.01, 0.044, 0.97, 2.02)
  box(end, 0xd2ccad, 3.16, 1.05, 0.089, 0.13, 0.056, 0.074)

  for (const { x, z, angle } of porches) {
    const g = face(detail, x, z, angle)
    const { depth, span, half, top, steps, run } = stair
    box(face(root, x, z, angle), 0xe9d1a3, 0, roof + 0.18, -0.1, span * 2, 0.42, 0.205)
    box(g, coping, 0, roof + 0.4, -0.097, span * 2 + 0.06, 0.065, 0.265)
    for (const level of [0, top]) {
      panel(g, 0xb19870, 0, level + 1.3, -depth + 0.01, span * 2, 2.6)
      box(g, white, 0, level + 2.77, 0, span * 2, 0.14, 0.09)
      box(g, 0x655f4c, 0, level + 2.56, -0.7, 0.62, 0.08, 0.32)
      box(g, white, 0, level + 2.51, -0.7, 0.56, 0.035, 0.27)
      for (const side of [-1, 1]) {
        const u = side * 1.65
        panel(g, 0x263b4a, u - side * 0.68, level + 1.54, -depth + 0.03, 0.235, 0.155)
        box(g, 0xcdc3ac, u - side * 0.33, level + 0.96, -depth + 0.13, 0.14, 0.04, 0.08)
        panel(g, 0x98856c, u, level + 1.91, -depth + 0.11, 0.77, 0.07)
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 1; i <= 6; i++)
        box(g, bronze, side * (half + (i * (span - half)) / 7), top + 0.51, 0, 0.026, 0.97, 0.026)
      for (let i = 0; i < steps; i++) {
        const d = (i + 0.5) / steps
        box(g, bronze, half * side, top * (1 - d) + 0.53, run * d, 0.027, 0.95, 0.027)
      }
      box(
        g,
        0xbba786,
        side * (half - 0.057),
        top / 2 - 0.07,
        run / 2,
        0.1,
        0.23,
        Math.hypot(run, top),
      ).rotation.x = Math.atan2(top, run)
    }
  }
  // Cull the backs of flat trim per instance. Keep the dark windows
  // visible farther than a slender rail picket or a condenser grille.
  // Include the outer sills on the negative side of both local axes
  // in the same tile as the court, then restore the building datum.
  batch(detail, paint, faces)
  detail.position.set(0, 0, 0)
  for (const obj of detail.children) {
    if (!obj.isInstancedMesh) continue
    const flat = obj.geometry === labelPanel
    obj.userData.lodRange = [0, flat ? 185 : 88]
    const m = obj.instanceMatrix.array
    obj.userData.cover = Array.from({ length: obj.count }, (_, i) => {
      const j = 16 * i
      const w = Math.hypot(m[j], m[j + 2])
      if (!flat) {
        if (w < 0.04) return picket
        if (Math.abs(m[j + 5]) < 0.12) return smallDetail
        return
      }
      if (Math.abs(m[j + 8]) > 0.5) return directions[m[j + 8] > 0 ? 1 : 2]
      return directions[m[j + 10] > 0 ? 0 : 3]
    })
  }
}
function picket(p, camera, d) {
  return d > 19 ** 2 ? Infinity : d
}
function smallDetail(p, camera, d) {
  return d > 24 ** 2 ? Infinity : d
}
