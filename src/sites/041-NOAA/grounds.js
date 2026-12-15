import { box } from '../../art.js'
import { campusPoint } from './plan.js'

export function forecourt(p, plant) {
  // The west gallery is one paving bay deeper than the piers. Join
  // the straight shared sidewalk at z=825, with no lip across the walk.
  box(p, 0xd9d6cc, 16.63, 0.028, 64.09, 21.6, 0.056, 5)
  box(p, 0xdad5c9, 29.96, 0.031, 61.91, 5.13, 0.062, 10.43)
  box(p, 0xdcd7cd, 37.26, 0.029, 64.81, 9.47, 0.058, 4.74)
  for (const x of [12, 24, 34.7]) {
    box(p, 0x97c3de, x, 3.08, 66.77, 0.16, 6.16, 0.16)
    box(p, 0x95b9d0, x, 6.1, 66.99, 0.41, 0.18, 0.58)
  }

  const bed = (kind, u, v, height) => plant(kind, ...campusPoint([u, v]), height)
  for (let i = 0; i < 5; i++) bed(0, 8 + 4.25 * i, 59.98, 4.3 + 0.4 * (i % 3))
  for (const x of [33.25, 34.6, 36.1, 37.45, 38.9, 40.2]) bed(2, x, 60.9, 1.19)
  bed(1, 39.45, 60.5, 3.73)
  for (const [x, z, h] of [
    [-17, 31.5, 7.6],
    [-15, 37.7, 8.2],
    [-15.6, 46.1, 8.5],
    [-16.7, 54.2, 8],
    [-12, 58.5, 6.5],
    [-6.5, 60.7, 6],
  ])
    bed(0, x, z, h)
  for (const [x, z, h] of [
    [-10, 51, 6.8],
    [0, 60.4, 5.2],
    [13, -4, 6.5],
  ])
    bed(1, x, z, h)
  for (const x of [1.7, 3.5, 19, 22.5, 25]) bed(0, x, -3.15, 4.5)
  for (const v of [11, 18, 28, 37, 46, 52]) bed(2, 41.35, v, 1.7)
  // A long, low hedge screens the western edge, not the visitor court.
  for (let i = 0; i < 3; i++) {
    box(p, 0x485831, -3.68, 0.7, 0.8 + i * 21, 1.15, 1.4, 21)
    for (let k = -9; k <= 9; k += 3) bed(2, -3.9, i * 21 + k, 1.54 + 0.19 * Math.sin(k + i))
  }
}
