import { box, group } from '../../art.js'
import { booth } from './plan.js'

const paint = 0x3e4e65
const aluminum = 0xf5f5ef

export function pressBox(root, plant) {
  const { x, z, yaw, width, depth } = booth
  const g = group(root, x, 0, z)
  g.rotation.y = yaw
  const front = depth / 2
  const rear = -front
  const wall = 2.46
  const sill = 1.03
  const head = 2.13
  const middle = (sill + head) / 2
  const opening = 4.8
  const jamb = (width - opening) / 2

  // Raise the sill just above the backstop padding. The deep blue return
  // above the dark pane gives the shaded glass its lighter upper band.
  box(g, paint, 0, wall / 2, -0.08, width, wall, depth - 0.16)
  box(g, 0xe9dac9, 0, wall + 0.07, 0, width + 0.04, 0.14, depth + 0.2)
  for (const side of [-1, 1]) {
    box(g, paint, (side * (width - jamb)) / 2, wall / 2, front - 0.08, jamb, wall, 0.16)
    box(g, aluminum, side * 2.38, middle, front - 0.07, 0.04, 1.02, 0.18)
  }
  box(g, paint, 0, sill / 2, front - 0.08, opening, sill, 0.16)
  box(g, paint, 0, (wall + head) / 2, front - 0.08, opening, wall - head, 0.16)
  box(g, 0x2a2d36, 0, 1.45, front - 0.14, opening, 0.84, 0.04)
  box(g, aluminum, 0, head - 0.02, front - 0.07, opening, 0.04, 0.18)
  box(g, aluminum, 0, sill + 0.02, front, opening, 0.04, 0.24)

  // Only the right sash has a meeting rail, with a heavier frame than
  // the narrow pane on the left of the picture window.
  box(g, aluminum, -1.34, middle, front - 0.08, 0.08, 1.02, 0.16)
  box(g, aluminum, 1.36, middle, front - 0.07, 0.13, 1.02, 0.18)
  box(g, aluminum, 1.89, middle, front - 0.05, 0.94, 0.1, 0.13)

  // Closed staff entry off the shared walk underneath the seats.
  box(g, 0x18202b, 1.88, 1.09, rear - 0.025, 1.07, 2.18, 0.05)
  box(g, 0x687889, 1.88, 1.05, rear - 0.055, 0.93, 2.1, 0.025)
  box(g, aluminum, 1.54, 1, rear - 0.1, 0.15, 0.045, 0.08)
}
