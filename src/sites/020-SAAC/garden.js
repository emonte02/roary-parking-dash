import { box, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'

// The walk from the street meets the parking walk at a T under the
// broad crown. Keep both rows out of the turn and the palm stems behind it.
export function garden(root, plant) {
  for (const x of [329.84, 332.76]) {
    box(root, 0x36472b, x, 0.19, 578.92, 0.65, 0.4, 3.84)
    for (let i = 0; i < 6; i++) plant(2, x, 577.31 + 0.64 * i, 0.63)
  }
  plant(1, 335.94, 578.33, 9.1)
  for (const [x, h] of [
    [322.68, 7.2],
    [324.23, 8.5],
    [326.43, 7.7],
    [327.72, 8.7],
    [328.65, 8.45],
    [333.89, 8.9],
    [335.2, 6.7],
    [338.92, 7.4],
  ]) {
    plant(0, x, 584.23 - 0.022 * (x - 331), h)
  }
  for (const x of [322.5, 323.8, 324.9, 326, 327.3, 328.48, 333.9, 335.1, 336.4, 337.6, 338.9, 340]) {
    plant(x % 2 < 0.8 ? 3 : 2, x, 584.24 - 0.022 * (x - 331), 0.77 + 0.13 * Math.sin(x))
  }

  // A shaded picnic table and bin alongside the lot, north of the pad.
  const table = face(root, 340.55, 578.65, 0.16)
  box(table, 0x314555, 0, 0.78, 0, 2.01, 0.09, 0.82)
  for (const s of [-1, 1]) {
    box(table, 0x293949, 0, 0.46, s * 0.72, 2.01, 0.09, 0.34)
    box(table, 0x414a4b, s * 0.69, 0.23, 0, 0.09, 0.46, 1.49)
    box(table, 0x414a4b, s * 0.69, 0.58, 0, 0.09, 0.32, 0.32)
  }
  box(table, 0x756e60, -1.59, 0.48, 0, 0.56, 0.96, 0.56)
  box(table, 0x27333c, -1.59, 0.97, 0, 0.59, 0.12, 0.59)

  for (const [x, z, h] of [
    [320.1, 581, 6.4],
    [320.5, 586, 7.4],
    [320.8, 591.9, 7.8],
    [321.8, 630, 7.1],
    [322, 636.8, 7.3],
    [324.6, 642.1, 6.9],
    [339.68, 642.28, 7.5],
  ]) {
    plant(0, x, z, h)
    plant(2, x, z, 1.45)
  }
  for (let i = 0; i < 12; i++) plant(i % 3 ? 2 : 3, 341.19 + 0.03 * i, 587.24 + 1.36 * i, 0.84)
  // The mechanical plant is beside the east doors, outside their landing.
  for (const z of [607.9, 610.2]) {
    box(root, 0xb1b5b0, 343, 0.54, z, 0.97, 1.08, 1.78)
    for (let i = 0; i < 4; i++)
      mesh(root, labelPanel, 0x525a5c, 343.5, 0.35 + i * 0.17, z, 1.48, 0.08).rotation.y = Math.PI / 2
  }
}
