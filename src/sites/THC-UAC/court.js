import { box } from '../../art.js'
import { face } from '../../core-art.js'
import { ribbon } from '../../north-site.js'
import { rect } from '../../plan-ring.js'
import { campusPoint, localPoint, flights, flightPoint, depth, run } from './plan.js'
import { vent } from './surface.js'

// The long path from the lot doglegs around the tree before splitting to
// the stairs. End the two branches on the shared walks, clear of the curb.
const [north, west, south, east] = flights
const fork = [1612.7, 422.2],
  junction = [1613.2, 411.5]
const toe = (f) => flightPoint(f, 0, run)
export const paths = [
  ribbon(1.6, [[1629, 426], [1618.55, 426], [1616.95, 425.75], [1614.55, 423.55], fork]),
  ribbon(1.5, [
    [1612.4, 435.5],
    [1612.4, 435.26],
    [1613.35, 432.55],
    [1613.2, 429.5],
    fork,
    [1612.85, 416.5],
    junction,
  ]),
  ribbon(1.48, [fork, [1609, 420.25], toe(south)]),
  ribbon(1.48, [junction, [1611.1, 410.2], [1606.8, 410.65], toe(west)]),
  ribbon(1.48, [[1609.9, 410.65], [1606.9, 405.6], toe(north)]),
  ribbon(1.52, [junction, [1614, 408.25], toe(east)]),
  // This lower bay is entered from inside the court. Keep the strip
  // between its west wall and the path to D clear.
  rect(24.5, 18.95, 29.44, 22.2).map((p) => campusPoint(...p)),
  rect(23.5, 18.54, 25.1, 21.15).map((p) => campusPoint(...p)),
  ...flights.map((f) => rect(-2.09, -depth, 2.09, run + 0.75).map(([u, v]) => flightPoint(f, u, v))),
]

const paving = 0xded6c3
function joint(sheet, x, z, angle, width) {
  const dx = Math.cos(angle),
    dz = Math.sin(angle)
  sheet.flat(
    0xaea590,
    rect(-width / 2, -0.013, width / 2, 0.013).map(([u, v]) =>
      localPoint(x + dx * u - dz * v, z + dz * u + dx * v),
    ),
    0.052,
  )
}

function condenser(root, sheet, x, z, d) {
  const g = face(root, x, z, (d * Math.PI) / 2)
  box(g, 0xc5bda9, 0, 0.056, 0.48, 1.25, 0.12, 0.92)
  box(g, 0xadae9e, 0, 0.49, 0.48, 1, 0.75, 0.69)
  sheet.wall(x, z, d).panel(0xe4e5de, 0, 0.48, 0.837, 0.86, 0.62, vent)
}

export function courtyard(root, sheet, plant) {
  for (const ring of paths)
    sheet.flat(
      paving,
      ring.map((p) => localPoint(...p)),
      0.029,
    )
  for (let i = 0; i < 5; i++) joint(sheet, 1627.9 - i * 2.08, 426, Math.PI / 2, 1.56)
  for (let i = 0; i < 4; i++) joint(sheet, 1613.15 - i * 0.1, 431.3 - i * 2.15, 0, 1.32)
  for (const f of flights) {
    const at = (x, z) => localPoint(...flightPoint(f, x, z))
    // Under the upper landing the concrete stays in continuous shade.
    sheet.flat(
      0xb5ab95,
      rect(-2.09, -depth, 2.09, 0.17).map((p) => at(...p)),
      0.042,
    )
    sheet.flat(
      0xafa389,
      rect(-0.78, 0, 0.78, run).map((p) => at(...p)),
      0.04,
    )
    for (const z of [1.62, 3.45])
      sheet.flat(
        0xb2aa96,
        rect(-2.09, z, 2.09, z + 0.027).map((p) => at(...p)),
        0.05,
      )
  }
  // Louvered units at the lawn edge, outside the covered landings.
  condenser(root, sheet, 8.15, 41, 0)
  condenser(root, sheet, 17.5, 41, 0)
  condenser(root, sheet, 37.5, 17.1, 1)
  condenser(root, sheet, 15.65, 0, 2)
  condenser(root, sheet, 6.5, 22.2, 2)

  const tree = (x, z, h) => {
    const ring = Array.from({ length: 12 }, (_, i) =>
      localPoint(x + 1.13 * Math.cos((i * Math.PI) / 6), z + Math.sin((i * Math.PI) / 6)),
    )
    sheet.flat(0x82614b, ring, 0.023)
    plant(1, x, z, h)
  }
  tree(1607.3, 414.4, 7.7)
  tree(1623.1, 422.7, 6.6)
  tree(1591.45, 425.5, 8.1)
  for (const [x, z] of [
    [1606.6, 414.9],
    [1608, 414],
    [1622.35, 422.9],
    [1623.5, 422.2],
    [1616.5, 404.1],
    [1601.1, 416],
  ]) {
    plant(2, x, z, 0.67)
  }
}
