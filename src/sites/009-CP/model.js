import { box, cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { approaches } from './grounds.js'
import { elevations } from './elevations.js'
import { southEntrance } from './front.js'
import { center, CP } from './plan.js'

const shell = 0xeee3cd,
  cap = 0xfff6df,
  slab = 0xc6bbaa,
  roof = 0xb5ada3
const soffit = 4.65

function structure(root) {
  for (const ring of CP) mass(root, ring, 0, soffit, shell)

  // Two projecting lab blocks. The northern link and the deeper southern
  // volume leave a slot of sky over the planted court.
  for (const [a, z, b, v] of [
    [1302.2, 297.45, 1332.4, 356],
    [1344.1, 325, 1374.45, 356],
    [1332.4, 325.65, 1344.1, 327.95],
    [1332.4, 343.15, 1344.1, 356],
    [1302.2, 362, 1332.25, 371.35],
    [1344.25, 362, 1374.45, 371.55],
  ]) {
    mass(root, rect(a, z, b, v), soffit, 5.04, slab)
    mass(root, rect(a, z, b, v), 5.04, 15.08, shell)
    mass(root, rect(a - 0.06, z - 0.06, b + 0.06, v + 0.06), 15.08, 15.55, cap)
    mass(root, rect(a + 0.28, z + 0.28, b - 0.28, v - 0.28), 15.55, 15.61, roof)
  }
  // The gallery projects beyond both ends. CW5 sits below its western end.
  for (const side of [-1, 1]) {
    const x = center + side * 23.75
    box(root, slab, x, 4.85, 359, 31.1, 0.4, 6)
    box(root, shell, x, 10, 359, 31.1, 9.9, 6)
    for (const s of [-1, 1]) {
      box(root, roof, x, 15.3, 359 + s * 1.55, 31.2, 0.25, 3.18).rotation.x = s * 0.21
      box(root, cap, x, 14.9, 359 + s * 3.03, 31.28, 0.48, 0.22)
    }
  }
  box(root, slab, center, 4.86, 359, 16.5, 0.42, 6.02)
  box(root, shell, center, 9.9, 359, 16.55, 9.7, 6)
  // Lift and stair overruns, including the north projection by the bridge.
  for (const [x, z, d] of [
    [1317.3, 300.85, 8.4],
    [1317.3, 328.35, 5.45],
    [1359.45, 326.15, 3.7],
    [1317.3, 349.75, 6.2],
    [1359.45, 349.75, 6.2],
  ]) {
    box(root, slab, x, 11.3, z, 7.7, 13.2, d)
    box(root, cap, x, 17.97, z, 7.88, 0.18, d + 0.18)
  }
  for (const x of [1312.6, 1363.9]) {
    box(root, shell, x, 11.25, 370.82, 3.42, 13.2, 3.68)
    box(root, cap, x, 17.9, 370.82, 3.62, 0.23, 3.9)
  }

  // Hold the passages open at grade. A small round support sits north of
  // the east-west sightline, with room to walk on either side of it.
  cyl(root, 0xa49987, center, soffit / 2, 357.46, 1.02, soffit)
  for (const x of [1332.85, 1343.65]) {
    for (const z of [326.7, 344, 353, 362.6, 369]) box(root, shell, x, 2.34, z, 0.85, 4.68, 1.16)
  }
  for (const x of [1303.2, 1312.5, 1321.8, 1331.3]) box(root, shell, x, 2.34, 298.4, 0.68, 4.68, 0.74)
  for (const z of [328.5, 334.45, 340.15, 346.35, 355.1]) box(root, shell, 1373.85, 2.34, z, 0.72, 4.68, 0.78)
}

export function chemistryPhysics(root, plant) {
  structure(root)
  southEntrance(root)
  elevations(root)
  approaches(root, plant)
}
