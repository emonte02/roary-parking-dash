import { box, cyl, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { cladding } from './porcelain.js'
import { gallery, lecture, origin, portal, south, yaw } from './plan.js'

const ivory = 0xeeeae1,
  joint = 0xb4afa3,
  soffit = 0xcac4ba,
  shadow = 0x626366,
  steel = 0x313039,
  deck = 0xd9cbb8
const half = Math.PI / 2
const rise = 4.12

function doors(root, x, z, angle, width = 2.1) {
  const p = face(root, x, z, angle)
  box(p, steel, 0, 1.58, 0.03, width + 0.22, 3.16, 0.1)
  box(p, glazing, 0, 1.46, 0.1, width, 2.88, 0.08)
  box(p, joint, 0, 2.35, 0.16, width, 0.066, 0.08)
  box(p, steel, 0, 1.17, 0.16, 0.085, 2.34, 0.09)
  for (const side of [-1, 1]) box(p, ivory, side * 0.14, 1.17, 0.24, 0.035, 0.53, 0.042)
}

// Black slatted guardrails on the two levels of outside circulation.
function rail(p, x, y, z, width) {
  for (let i = 0; i < 6; i++) box(p, steel, x, y + 0.16 + i * 0.19, z, width, 0.062, 0.075)
  const bays = Math.ceil(width / 2.25)
  for (let i = 0; i <= bays; i++) box(p, steel, x + width * (i / bays - 0.5), y + 0.54, z, 0.07, 1.08, 0.075)
}

function bridge(p, x, start, end, levels) {
  const span = face(p, x, (start + end) / 2, half)
  for (let i = 1; i <= levels; i++) {
    const y = rise * i
    box(span, soffit, 0, y - 0.18, 0, end - start, 0.36, 2.25)
    for (const side of [-1, 1]) rail(span, 0, y, side * 1.075, end - start)
  }
}

function fireStair(p, x, z, angle, depthScale = 1) {
  const s = face(p, x, z, angle)
  s.scale.z = depthScale
  box(s, ivory, 0, 0.63, 0, 5.92, 1.26, 2.65)
  for (let i = 0; i < 4; i++) {
    const sign = i % 2 ? -1 : 1
    const y = (i * rise) / 2
    const flight = face(s, 0, sign * 0.62, sign === 1 ? 0 : Math.PI)
    for (let j = 0; j < 12; j++)
      box(flight, steel, (j - 5.5) * 0.29, y + ((j + 1) * rise) / 24 - 0.045, 0, 0.3, 0.09, 1.18)
    const tilt = Math.atan2(rise / 2, 3.48)
    for (const edge of [-0.58, 0.58]) {
      for (const offset of [-0.02, 1.08])
        box(
          flight,
          steel,
          0,
          y + rise / 4 + offset,
          edge,
          4.06,
          offset < 0 ? 0.18 : 0.065,
          0.065,
        ).rotation.z = tilt
      for (const k of [-1, 0, 1])
        box(flight, steel, k * 1.62, y + rise / 4 + 0.55 + k * 0.96, edge, 0.055, 1.08, 0.055)
    }
    box(s, steel, sign * 2.35, y + rise / 2 - 0.1, 0, 1.24, 0.2, 2.55)
    const end = face(s, sign * 2.94, 0, sign * half)
    rail(end, 0, y + rise / 2, 0, 2.49)
    rail(s, sign * 2.35, y + rise / 2, 1.22, 1.22)
  }
}

function studios(root) {
  const p = face(root, ...origin, yaw)
  box(p, ivory, 28.4, 6.2, 7.55, 56.8, 12.4, 14.5)
  // Recessed mirror glass, with thin stacked transoms instead of deep fins.
  box(p, glazing, 28.4, 6.25, 0.15, 56.52, 12.38, 0.29)
  for (let i = 0; i <= 6; i++) box(p, steel, 28.4, 0.12 + i * 2.05, -0.013, 56.56, 0.057, 0.055)
  for (const side of [0.06, 56.74]) box(p, ivory, side, 6.2, 0.12, 0.12, 12.4, 0.54)
  for (const [text, y, w] of [
    ['PAUL L. CEJAS', 3.68, 2.43],
    ['SCHOOL OF ARCHITECTURE BUILDING', 3.35, 5.8],
  ])
    label(p, text, -0.022, y, 0.36 + w / 2, w, 0.42, -half, null, '#252731')

  box(p, shadow, 29.8, 6.16, 17.28, 49.2, 12.32, 5)
  const court = face(p, 0, 19.78)
  for (const x of [11.3, 18.5, 31.45, 42.95, 52.35]) doors(court, x, 0, 0)
  for (let i = 1; i <= 3; i++) {
    const y = rise * i
    box(p, soffit, 28.4, y - 0.16, 18.52, 56.8, 0.32, 7.48)
    for (const x of [0.25, 56.55]) box(p, ivory, x, y - 0.7, 18.46, 0.5, 1.4, 7.4)
    if (i === 3) break
    box(p, glazing, 29.8, y + 1.62, 19.81, 48.9, 3.2, 0.11)
    box(p, ivory, 28.4, y + 0.39, 22.09, 56.8, 1.28, 0.36)
    for (let j = 0; j <= 16; j++) box(p, ivory, 0.25 + (56.3 * j) / 16, y + 2.04, 22.09, 0.52, 2.08, 0.36)
    box(p, ivory, 28.4, y + 3.55, 22.09, 56.8, 1.11, 0.36)
  }
  // The eastern supports sit back from the CW3 pedestrian opening.
  for (const x of [0.25, 5.4, 12.5, 19.5, 26.5, 33.6, 40.6, 47.6])
    box(p, ivory, x, 1.94, 21.94, 0.46, 3.88, 0.56)
  box(p, ivory, 55.6, 1.97, 18.75, 0.43, 3.94, 0.48)
  box(p, ivory, 28.4, 12.52, 11.13, 56.8, 0.36, 22.26)
  box(p, 0xd2cfc5, 28.4, 12.705, 11.13, 56.1, 0.03, 21.55)
  for (const y of [rise, rise * 2]) box(p, steel, 57.69, y - 0.12, 19.25, 2.14, 0.24, 1.25)
  fireStair(p, 2.6, 17.4, 0)
  // Keep the plinth north of the full CW3 section, including its splay.
  fireStair(p, 58.05, 16.82, half)
}

function administration(root) {
  for (const ring of south) mass(root, ring, 0, 3.8, ivory)
  const [west, east] = portal
  box(root, soffit, (west + east) / 2, 3.93, 316.1, east - west, 0.28, 15.2)
  for (const [x, ang] of [
    [west, half],
    [east, -half],
  ])
    doors(root, x, 315.7, ang)
  for (const x of [1006.4, 1024.9, 1027.5, 1056.1]) doors(root, x, 308.5, Math.PI)
  for (let i = 0; i < 28; i++) {
    const x = 988.47 + i * 2.75
    if (x + 1.36 > west && x - 1.36 < east) continue
    box(root, ivory, x - 0.98, 1.97, 324.13, 0.78, 3.94, 1.72)
    box(root, glazing, x + 0.37, 1.59, 323.36, 1.92, 3.15, 0.1)
  }
  // Clip the two partial bays to leave the entire portal clear.
  for (const [left, right] of [
    [1028.2, west],
    [east, 1036.6],
  ])
    box(root, glazing, (left + right) / 2, 1.59, 323.36, right - left, 3.15, 0.1)
  for (const x of [987.4, 1029.55, 1035.55, 1063.8]) box(root, ivory, x, 1.92, 324.1, 0.55, 3.84, 1.78)
  // Two different faces. Square-cut court openings, deep hoods toward the sun.
  box(root, ivory, 1025.6, 8.07, 316.73, 77, 8.54, 15.88)
  for (const side of [-1, 1]) {
    const s = face(root, 1025.6, side === 1 ? 324.66 : 308.8, side === 1 ? 0 : Math.PI)
    for (let i = 1; i <= 2; i++) {
      const y = rise * i
      box(s, ivory, 0, y - 0.04, 0.16, 77, 2.17, 0.34)
      box(s, glazing, 0, y + 2.02, 0.038, 76.6, 2, 0.095)
      for (let j = 0; j <= 28; j++) {
        const x = (j - 14) * 2.75
        box(
          s,
          ivory,
          x + (j === 0 ? 0.4 : j === 28 ? -0.4 : 0),
          y + 2.02,
          0.16,
          j === 0 || j === 28 ? 0.82 : 1.6,
          2.01,
          0.34,
        )
        if (side === 1 && j < 28) {
          box(s, ivory, x + 1.375, y + 3.03, 0.6, 1.48, 0.13, 0.68)
          box(s, ivory, x + 0.735, y + 2.04, 0.6, 0.14, 2.04, 0.65)
        }
      }
    }
    box(s, ivory, 0, 11.93, 0.16, 77, 1.42, 0.34)
  }
  box(root, ivory, 1025.6, 12.43, 316.75, 77, 0.38, 16.48)
  box(root, 0xd4cfc3, 1025.6, 12.62, 316.75, 76.36, 0.04, 15.82)
  for (const z of [315.5, 317.95])
    for (let i = 0; i < 12; i++) {
      const x = 1007.6 + i * 3.06
      box(root, joint, x, 12.78, z, 1.55, 0.34, 1.51)
      box(root, ivory, x, 12.99, z, 1.23, 0.14, 1.22)
    }
  fireStair(root, 1064.94, 316.66, half, 0.79)
}

function paving(root) {
  const slab = (x, z, u, v, h) => mass(root, rect(x, z, u, v), -0.035, h, deck)
  slab(984.2, 276.2, 1042, 287, 0.073)
  slab(984.23, 271.05, 990.8, 276.7, 0.059)
  slab(983.7, 267.9, 985.56, 275.5, 0.048)
  slab(983.3, 255.99, 985.16, 268.28, 0.055)
  slab(1038, 271, 1049.85, 276.2, 0.058)
  slab(984.4, 299.5, 1049.6, 308.56, 0.071)
  slab(1004, 287, 1030, 299.5, 0.074)
  slab(983.6, 287, 985.4, 299.5, 0.054)
  slab(1048.45, 275.5, 1051.7, 276.25, 0.048)
  slab(1042, 280.99, 1052, 306.4, 0.065)
  slab(1046, 304.52, 1066, 307.68, 0.054)
  slab(1047.92, 306.4, 1064.3, 308.77, 0.062)
  slab(983.83, 300.25, 987.69, 325.75, 0.056)
  // CW3 starts here and owns the canopy, its posts and the paving east.
  // Allow for the slight skew of the first canopy bay.
  slab(1039.7, 276.605, 1042.03, 279.395, 0.078)
  slab(1029.77, 308.55, 1035.32, 325.2, 0.064)
  slab(1029.82, 325.2, 1038.84, 326.25, 0.045)
  slab(987.05, 323.32, 1064.17, 325.15, 0.039)
  for (const x of [990, 995, 1000, 1005, 1010, 1015, 1020, 1025, 1030, 1035, 1040]) {
    for (const z of [282.18, 305.78]) box(root, 0xbeb2a3, x, 0.077, z, 0.024, 0.005, 5.2)
  }
  for (let i = 0; i <= 7; i++) box(root, 0xb4a99a, 1016.9, 0.078, 281.5 + i * 3.42, 19.06, 0.005, 0.025)
  for (const x of [1008.2, 1011.7, 1015.2, 1018.7, 1022.2, 1025.7])
    box(root, 0xb4a99a, x, 0.077, 293.5, 0.025, 0.005, 23.8)
  // Contact shade under the bridge ends and in the portal mouth.
  for (const x of [1006.18, 1026.04])
    for (const z of [282.6, 305.65]) box(root, 0xbfb4a5, x, 0.081, z, 2.27, 0.008, 5.54)
  box(root, 0xb9aea0, 1032.55, 0.068, 316.1, 5.5, 0.006, 15.14)
}
export function cejas(root, plant) {
  studios(root)
  administration(root)
  generators(root)
  paving(root)
  landscape(root, plant)
}

// Long joints on oblique walls and the narrow returns at a balcony edge.
function edge(root, color, a, b, low, high, depth = 0.095) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const m = box(
    root,
    color,
    (a[0] + b[0]) / 2,
    (low + high) / 2,
    (a[1] + b[1]) / 2,
    Math.hypot(dx, dz),
    high - low,
    depth,
  )
  m.rotation.y = -Math.atan2(dz, dx)
}

function stairToTerrace(root) {
  // One wide flight from the court and a second one beyond the landing.
  for (let i = 0; i < 2; i++) {
    const y = rise * i,
      x = 1014.65 - i * 8.65
    const run = 6.5,
      center = i ? 300.56 : 301.06,
      width = i ? 2.04 : 3.2
    for (let j = 0; j < 24; j++)
      box(
        root,
        soffit,
        x - ((j + 0.5) * run) / 24,
        y + ((j + 1) * rise) / 24 - 0.145,
        center,
        run / 24 + 0.01,
        0.29,
        width,
      )
    for (const side of [-1, 1]) {
      const z = center + side * (width / 2 + 0.01)
      const length = Math.hypot(run, rise)
      for (const [height, h, color] of [
        [0.23, 1.06, ivory],
        [1.01, 0.065, steel],
      ])
        box(root, color, x - run / 2, y + rise / 2 + height, z, length, h, 0.15).rotation.z = -Math.atan2(
          rise,
          run,
        )
      for (let j = 0; j <= 3; j++)
        box(root, steel, x - (run * j) / 3, y + (rise * j) / 3 + 0.49, z, 0.055, 1.04, 0.06)
    }
    box(root, soffit, x - run - 1.1, y + rise - 0.17, center, 2.22, 0.34, width + 0.18)
  }
}

function auditorium(root, panel) {
  mass(root, lecture, 0, 3.95, shadow)
  // Recess the upper wall to leave the full return flight clear up to
  // the terrace behind the high parapet.
  const terrace = [...lecture.slice(0, 4), [997.3, 299.35], [997.3, 301.51], lecture[5]]
  mass(root, terrace, 3.95, 8.16, shadow)
  mass(root, terrace, 8.16, 8.24, soffit)
  box(root, shadow, 1003.13, 9.08, 293, 4.72, 1.7, 12.63)
  box(root, ivory, 1003, 11.59, 293, 5.08, 3.62, 12.65)
  doors(root, 1005.5, 291.25, half)
  doors(root, 1005.5, 294.25, half)
  // Three red parapets. Leave the two dark slots open into the shade.
  for (const [low, high] of [
    [2.72, 5.58],
    [6.99, 9.7],
    [11.76, 13.4],
  ]) {
    const a = [1007.44, 285.65],
      b = [1007.22, 299.46]
    panel(a, b, low, high)
    for (const y of [low, high]) edge(root, ivory, a, b, y - 0.048, y + 0.048)
    for (const z of [285.73, 299.43]) {
      panel([1005.12, z], z < 290 ? a : b, low, high)
      box(root, ivory, z < 290 ? 1007.44 : 1007.22, (low + high) / 2, z, 0.09, high - low, 0.13)
    }
    box(root, soffit, 1006.25, low + 0.09, 292.54, 2, 0.18, 13.72)
  }
  panel([1007.44, 285.65], [1007.41, 287.18], 5.58, 6.99)
  box(root, ivory, 1006.3, 1.39, 287.25, 1.12, 2.78, 0.44)
  box(root, ivory, 1006.08, 10.73, 289, 1.24, 2.14, 1.58)
  for (const y of [5.96, 10.52]) {
    box(root, shadow, 1005.58, y, 293, 0.08, 2.37, 10.6)
    for (const z of [291, 295.3]) box(root, glazing, 1005.67, y, z, 0.17, 2.34, 1.78)
  }
  // Close the tall west end of the open terrace.
  box(root, soffit, 987.12, 11.61, 293.65, 3.61, 3.36, 13.65)
  const a = [985.21, 286.84],
    b = [985.21, 300.54]
  panel(a, b, 0, 13.42)
  for (const y of [4.09, 9.46, 13.42]) edge(root, ivory, a, b, y - 0.07, y + 0.07)
  for (const z of [286.85, 294.1, 300.54]) box(root, ivory, 985.2, 6.7, z, 0.11, 13.45, 0.1)
  for (const side of [-1, 1]) {
    const start = side === 1 ? b : a
    const at = (x) => [x, start[1] + side * 0.096 * (x - start[0])]
    const end = side === 1 ? 1004.65 : 1005.32
    // The long cutout above the lecture room frames an open terrace.
    panel(start, at(end), 0, 9.93)
    panel(start, at(989), 9.93, 13.4)
    panel(at(1001), at(end), 9.93, 13.4)
    panel(at(989), at(1001), 12.9, 13.4)
    for (const x of [985.3, 989, 993, 997, 1001, end]) {
      const [, z] = at(x)
      const h = x > 989 && x < 1001 ? 9.95 : 13.43
      box(root, ivory, x, h / 2, z, 0.105, h, 0.09)
    }
    for (const y of [9.93, 12.91, 13.4]) edge(root, ivory, start, at(end), y - 0.044, y + 0.044)
    if (side === -1) {
      panel(at(end), [1007.44, 285.65], 0, 13.4)
      edge(root, glazing, [1002, 285.15], [1004, 284.96], 9.99, 11.99, 0.17)
    }
  }
  // Narrow tiled cheek climbing with the second flight.
  panel([1001, 299.4], [1005.49, 299.4], 4.08, 9.7)
  panel([1004.65, 302.4], [1005.34, 299.46], 9.7, 13.4)
  panel([1005.34, 299.46], [1007.22, 299.46], 9.7, 11.76)
  edge(root, ivory, [1004.65, 302.4], [1005.34, 299.46], 9.65, 9.76)
  edge(root, ivory, [1004.65, 302.4], [1005.34, 299.46], 13.35, 13.46)
  panel([1001, 299.43], [1005.45, 299.43], 9.65, 13.4)
  box(root, ivory, 1003.22, 13.43, 299.43, 4.53, 0.095, 0.135)
  box(root, soffit, 1003.17, 9.95, 300.92, 4.58, 0.29, 3.18)
  box(root, ivory, 1003.07, 10.83, 302.42, 2.31, 2.61, 0.18)
  box(root, glazing, 1003.07, 10.83, 302.55, 2.07, 2.36, 0.11)
  stairToTerrace(root)
}

function exhibition(root, panel) {
  mass(root, gallery, 0, 13.9, soffit)
  const east = (u, out = 0) => [1046.54 - u * 0.097 + out, 286.32 + u]
  const band = (a, b, lo, hi, x = 0, X = x) => {
    panel(east(a, x), east(b, x), lo, hi, 'gold', east(a, X), east(b, X))
    edge(root, ivory, east(a, x), east(b, x), lo - 0.045, lo + 0.045)
  }
  band(0, 9.8, 0.04, 3.55, 0.64, 0.24)
  for (const u of [3.25, 6.5, 9.8]) {
    const [x, z] = east(u, 0.46)
    box(root, ivory, x, 1.8, z, 0.12, 3.63, 0.095).rotation.z = 0.112
  }
  panel(east(9.8, 0.64), east(9.8), 0.04, 3.55, 'gold', east(9.8, 0.24), east(9.8))
  const [x, z] = east(12.06, 0.04)
  const door = face(root, x, z, half - 0.097)
  box(door, glazing, 0, 1.75, 0.065, 4.45, 3.5, 0.12)
  doors(door, -0.26, 0.16, 0, 2.54)
  // The hood folds out, then back again over three recessed lights.
  for (const [a, b] of [
    [0, 2.9],
    [10.97, 13.96],
  ]) {
    band(a, b, 3.55, 7.25, 0.24, 0.5)
    band(a, b, 7.25, 10.5, 0.5, 2.1)
  }
  band(0, 13.96, 10.5, 12.25, 2.1, 1.8)
  band(0, 13.96, 12.25, 13.93, 1.8, 1.36)
  for (const u of [0, 2.9, 10.97, 13.96]) {
    for (const [y, Y, d, D] of [
      [3.55, 7.25, 0.24, 0.5],
      [7.25, 10.5, 0.5, 2.1],
      [10.5, 13.93, 2.1, 1.36],
    ]) {
      if (Y > 10.5 && u !== 0 && u !== 13.96) continue
      const [x, z] = east(u, (d + D) / 2)
      box(root, ivory, x, (y + Y) / 2, z, 0.105, Math.hypot(Y - y, D - d), 0.095).rotation.z = -Math.atan2(
        D - d,
        Y - y,
      )
    }
  }
  for (const u of [0, 13.96]) {
    const c = east(u)
    for (const [lo, hi, l, h] of [
      [0, 3.55, 0.64, 0.24],
      [3.55, 7.25, 0.24, 0.5],
      [7.25, 10.5, 0.5, 2.1],
      [10.5, 13.93, 2.1, 1.36],
    ])
      panel(c, east(u, l), lo, hi, 'gold', c, east(u, h))
  }
  for (let j = 0; j < 3; j++) {
    const u = 2.9 + 2.69 * j
    edge(root, glazing, east(u, 0.09), east(u + 2.69, 0.09), 3.55, 10.5, 0.14)
    panel(east(u, 0.2), east(u + 1.58, 0.48), 3.55, 10.5, 'gold')
    edge(root, ivory, east(u + 1.58, 0.48), east(u + 1.58, 0.02), 3.55, 10.5)
  }
  edge(root, soffit, east(6.95), east(6.95, 2.16), 10.42, 10.57, 8.25)
  edge(root, ivory, east(0, 0.24), east(13.96, 0.24), 3.48, 3.62, 0.58)
  edge(root, ivory, east(0, 1.35), east(13.96, 1.35), 13.87, 13.96)
  const nw = [1029.18, 284.78],
    sw = [1029.5, 303.86],
    corner = [1040.09, 302.67]
  for (const [a, b] of [
    [nw, east(0)],
    [sw, corner],
    [corner, east(13.96)],
  ]) {
    panel(a, b, 0, 13.94, 'blend')
    for (let i = 0; i < 3; i++) {
      const t = i / 3
      box(root, ivory, a[0] + (b[0] - a[0]) * t, 6.99, a[1] + (b[1] - a[1]) * t, 0.12, 13.98, 0.13)
    }
    edge(root, ivory, a, b, 13.89, 13.99)
  }
  for (const x of [1031.7, 1035.1]) {
    const z = 303.86 - (x - 1029.5) * 0.113
    const w = face(root, x, z, 0.113)
    box(w, ivory, 0, 6.74, 0.055, 1.82, 2, 0.14)
    box(w, glazing, 0, 6.74, 0.15, 1.58, 1.77, 0.08)
  }
  for (const x of [1034.1, 1038.55]) {
    const z = 284.77 + (x - 1029.18) * 0.09
    const win = face(root, x, z, Math.PI - 0.09)
    box(win, ivory, 0, 7, 0.11, 2.36, 5.03, 0.22)
    box(win, glazing, 0, 7, 0.23, 2.13, 4.81, 0.09)
  }
  // The court face wraps open galleries and a dark outside stair.
  panel(nw, sw, 11, 13.94)
  for (const [a, b] of [
    [nw, [1029.19, 286.4]],
    [[1029.41, 301.75], sw],
  ])
    panel(a, b, 0, 11)
  const front = face(root, 1029.28, 294.35, -half)
  box(front, shadow, 0, 5.48, 0, 15.45, 10.96, 0.62)
  for (let i = 0; i < 3; i++) {
    box(front, glazing, 0, rise * i + 1.47, 0.34, 14.95, 3.25, 0.12)
    if (i < 2) {
      // Leave an open stairwell between the landings on each deck.
      const level = rise * (i + 1) - 0.17
      for (const sign of [-1, 1]) box(front, soffit, sign * 5.68, level, 2.15, 7.76, 0.34, 4.55)
      box(front, soffit, 0, level, 3.86, 3.61, 0.34, 1.13)
      box(front, soffit, 0, level, 0.2, 3.61, 0.34, 0.79)
      rail(front, 0, rise * (i + 1), 4.34, 14.88)
    }
  }
  for (const x of [-6.45, 5.93]) {
    box(front, ivory, x, rise, 4.16, 0.3, rise * 2, 0.35)
    doors(front, x * 0.74, 0.42, 0)
  }
  fireStair(root, 1027.35, 294.35, -half)
}

function generators(root) {
  const { panel, install } = cladding()
  auditorium(root, panel)
  exhibition(root, panel)
  install(root)
  for (const [x, start, end, levels] of [
    [1006.2, 279.35, 287, 2],
    [1026, 279, 285.6, 2],
    [1006.3, 302.6, 308.6, 1],
    [1026.4, 302, 308.6, 1],
  ])
    bridge(root, x, start, end, levels)
  box(root, ivory, 984.75, 4.11, 293.23, 1.68, 1.31, 32.68)
  box(root, ivory, 985.82, 4.11, 308.02, 3.04, 1.31, 1.52)
  box(root, ivory, 985.53, 4.11, 277.18, 2.81, 1.31, 1.6)
}

function landscape(root, plant) {
  // Three east-west palm rows continue on the shared lawn at the workshop.
  for (const z of [287, 294, 301]) {
    plant(0, 1065, z, 10.15 + 0.5 * Math.sin(z))
    cyl(root, 0x706151, 1065, 0.021, z, 0.79, 0.04)
    cyl(root, steel, 1064, 0.17, z + 0.78, 0.087, 0.34)
  }
  for (const [x, z, h] of [
    [981, 267.5, 11.1],
    [980.6, 275.6, 10.6],
    [980.55, 284.2, 10.9],
    [980.92, 293, 11.7],
    [981.3, 301.3, 10.7],
    [981.1, 310.45, 11.2],
    [981.7, 320.45, 10.9],
    [994.7, 330.8, 8.6],
    [1001.2, 330.6, 8.5],
    [1008.1, 330.4, 8.8],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [991.8, 253.3, 8.3],
    [1000.6, 253, 9.7],
    [1042.65, 251.5, 8.3],
    [1057.9, 253.1, 10.35],
    [1064, 260.8, 9.45],
    [979.8, 263.6, 7.3],
    [979.8, 314.2, 8.75],
    [1019.8, 331.6, 8.8],
    [1052.2, 331.3, 9.6],
  ])
    plant(1, x, z, h)

  // Movable shade and planting against the lecture side leave a broad
  // crossing in front of the doors and an open sightline to the steps.
  for (const [x, z] of [
    [1012.1, 285.9],
    [1012.5, 289.6],
    [1012.2, 296.65],
  ]) {
    cyl(root, steel, x, 1.43, z, 0.053, 2.86)
    box(root, ivory, x, 2.72, z, 3.05, 0.13, 3.05)
    box(root, soffit, x, 2.83, z, 2.26, 0.12, 2.26)
    box(root, ivory, x, 2.91, z, 1.23, 0.08, 1.23)
    box(root, 0xb4a795, x, 0.083, z, 2.95, 0.007, 2.95)
    box(root, joint, x, 0.87, z, 1.35, 0.085, 0.89)
    for (const side of [-1, 1]) {
      box(root, steel, x + side * 0.85, 0.48, z, 0.38, 0.08, 0.95)
      box(root, steel, x + side * 0.85, 0.27, z, 0.18, 0.48, 0.37)
    }
  }
  for (const [x, z] of [
    [1013.94, 284.2],
    [1014.64, 287.3],
    [1009.8, 295.42],
    [1010.25, 297.43],
    [1014.18, 298.67],
  ]) {
    cyl(root, 0x9e8771, x, 0.35, z, 0.42, 0.58)
    plant(2, x, z, 1.18, 0.59)
  }
}
