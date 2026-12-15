import { box } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { bridgeZ, decks, north, sides, south, tip, toe, west, westDoors } from './plan.js'
import { surfaces } from './surfaces.js'
import { grounds } from './approach.js'
import { details } from './details.js'
import { elevations, ivory } from './elevations.js'

const bronze = 0x59616a,
  frame = 0xb8b9b6
const hall = 11.58
const eave = 5.18

// East wall tips out above the service doors, then leans back to the roof.
function tower(root, skin) {
  elevations(root, skin)
  const court = face(root, west, 0, -Math.PI / 2)
  box(court, glazing, 563.58, 2.2, -0.08, 46.35, 4.4, 0.16)
  box(court, 0x9c9fa3, 567, 1.2, 0.025, 35, 2.4, 0.1)
  for (let z = 540.65; z < 586.75; z += 1.63) box(court, frame, z, 3.4, 0.04, 0.058, 2, 0.08)
  for (const z of [540.6, 542.05, 543.57, 545.19, 546.85, 549.25])
    box(court, frame, z, 1.19, 0.05, 0.065, 2.38, 0.091)
  box(court, frame, 545, 2.38, 0.046, 9.36, 0.06, 0.08)
  for (const z of westDoors) doors(court, z, 2, 1.03, 0, 0.06)
  for (const y of decks) box(court, glazing, bridgeZ, y + 1.23, 0.04, 1.85, 2.46, 0.1)
}

function auditorium({ quad }) {
  // The bottom plane is continuous from the rock bed to the full 90 ft end.
  const [n, s] = sides(toe),
    [N, S] = sides(tip)
  const outline = [...south, [toe, s], [tip, S], [tip, N], [toe, n], ...north]
  // The two clipped returns and the flared sides share the same precast
  // finish all the way to the nose. Leave the covers open underneath.
  for (const i of [0, 1, 5, 6]) {
    const [x, z] = outline[i],
      [u, v] = outline[i + 1]
    quad(ivory, [x, 0, z], [u, 0, v], [u, hall, v], [x, hall, z])
  }
  quad(0xbab3a9, [toe, 0, n], [tip, eave, N], [tip, eave, S], [toe, 0, s])
  quad(ivory, [toe, 0, s], [tip, eave, S], [tip, hall, S], [toe, hall, s])
  quad(ivory, [tip, eave, N], [toe, 0, n], [toe, hall, n], [tip, hall, N])
  quad(ivory, [tip, eave, S], [tip, eave, N], [tip, hall, N], [tip, hall, S])
  const planted = outline.map(([x, z]) => [x, hall - 0.09, z])
  for (let i = 0; i < 3; i++) {
    quad([0x85844a, 0x798143, 0x7a7e48][i], planted[7 - i], planted[i], planted[i + 1], planted[6 - i])
  }
  // A contrasting coping encloses the low planted roof.
  for (let i = 0; i < 7; i++) {
    const a = planted[i],
      b = planted[i + 1]
    const inner = ([x, , z]) => [x + (959 - x) * 0.023, hall, z + (558 - z) * 0.035]
    const c = inner(b),
      d = inner(a)
    quad(0xe4e0cf, [a[0], hall, a[2]], [b[0], hall, b[2]], c, d)
    quad(0xa59d8a, d, c, b, a)
  }
}

function doors(g, x, count, pitch, y, z = 0.06) {
  for (let j = 0; j < count; j++) {
    const u = x + (j - (count - 1) / 2) * pitch
    box(g, frame, u, y + 1.24, z, 1.06, 2.48, 0.12)
    box(g, glazing, u, y + 1.27, z + 0.07, 0.9, 2.15, 0.035)
    box(g, bronze, u, y + 1.03, z + 0.135, 0.79, 0.058, 0.093)
  }
}

function porch(root, ends, count, rise) {
  const [[a, b], [c, d]] = ends
  const g = face(root, (a + c) / 2, (b + d) / 2, Math.atan2(b - d, c - a))
  doors(g, 0, count, 1.54, rise)
  for (let j = 0; j < count; j++)
    box(g, glazing, (j - (count - 1) / 2) * 1.54, rise + 3, 0.06, 1.02, 0.88, 0.12)
  // The drop-off side stops short of the bollards and the chase camera.
  const projection = ends === south ? 3.45 : 4.2
  box(g, frame, 0, rise + 3.86, (projection - 0.4) / 2, 14.8, 0.26, projection + 0.4)
  for (const x of [-4, 0, 4]) box(g, 0xfff0cb, x, rise + 3.7, 2.68, 0.31, 0.06, 0.31)
}

export function greenSchool(root, plant, wings, mainFaces) {
  const skin = surfaces()
  tower(root, skin)
  auditorium(skin)
  grounds(root, plant, skin)
  details(root, skin)
  root.add(skin.build())
  porch(root, north, 4, 0.48)
  porch(root, south, 5, 0)
}
