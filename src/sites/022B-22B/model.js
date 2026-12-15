import { box, group, labelPanel, mesh } from '../../art.js'
import { frame, ivory, mass, sill } from '../../csc-fabric.js'
import { center, endWidth, halfLength, halfWidth, recess, sideBays, sideWidth } from './plan.js'

const head = 4.04

function foundation(p) {
  // Meet the rounded cut in the fleet yard. Keep the extra landing on the west.
  mass(
    p,
    [
      [66.62, -67],
      [67.3, -67.68],
      [74.09, -67.68],
      [74.77, -67],
      [74.77, -57.34],
      [74.09, -56.66],
      [67.3, -56.66],
      [66.62, -57.34],
    ],
    0xc4bfb3,
    0,
    0.09,
  )
}

// The bay origin is on the shutter face. Its local +Z points out to the apron.
function shutter(p, x, z, yaw, width) {
  const bay = group(p, x, 0, z)
  bay.rotation.y = yaw
  for (const side of [-1, 1]) box(bay, sill, side * (width / 2 - 0.04), head / 2, 0.03, 0.08, head, 0.08)
  box(bay, frame, 0, head - 0.05, 0.062, width, 0.1, 0.16)
  box(bay, 0x747e7c, 0, 0.15, 0.013, width - 0.16, 0.12, 0.044)

  // Flush seams share the campus plane batch. Only the guides and seals stand proud.
  for (let i = 1; i < 10; i++)
    mesh(bay, labelPanel, 0x98a5a6, 0, 0.18 + i * 0.375, 0.006, width - 0.16, 0.029)
}

export function supportStorage(p) {
  foundation(p)
  const b = group(p, center[0], 0, center[1])
  const w = 2 * halfWidth,
    d = 2 * halfLength
  const corner = halfWidth - endWidth / 2
  const middle = sideBays[1] - sideWidth / 2
  const end = halfLength - sideBays[1] - sideWidth / 2

  box(b, 0xd6dfe0, 0, head / 2, 0, w - 2 * recess, head, d - 2 * recess)
  box(b, ivory, 0, (5.48 + head) / 2, 0, w, 5.48 - head, d)
  for (const sign of [-1, 1]) {
    const x = sign * (halfWidth - corner / 2)
    box(b, ivory, x, head / 2, 0, corner, head, 2 * middle)
    for (const side of [-1, 1]) box(b, ivory, x, head / 2, side * (halfLength - end / 2), corner, head, end)
    for (const z of sideBays) shutter(b, sign * (halfWidth - recess), z, (sign * Math.PI) / 2, sideWidth)
    shutter(b, 0, sign * (halfLength - recess), sign > 0 ? 0 : Math.PI, endWidth)
  }

  // The west aisle looks straight at three small ochre edge guards.
  for (const z of [-halfLength + end - 0.1, 0, halfLength - end + 0.1])
    box(b, 0xd4a33d, -halfWidth - 0.035, 0.6, z, 0.08, 1.02, 0.13)

  // Single low-slope membrane inside a thin folded perimeter cap.
  box(b, 0xc9cdc8, 0, 5.55, 0, w, 0.14, d)
  for (const sign of [-1, 1]) {
    box(b, sill, sign * (halfWidth - 0.08), 5.61, 0, 0.22, 0.22, d + 0.06)
    box(b, sill, 0, 5.61, sign * (halfLength - 0.08), w - 0.38, 0.22, 0.22)
  }
}
