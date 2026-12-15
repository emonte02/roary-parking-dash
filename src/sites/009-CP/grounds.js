import { box, cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { lamp } from '../../grounds.js'
import { rect } from '../../plan-ring.js'
import { walks } from '../../passages.js'
import { center, doors } from './plan.js'

const deck = 0xd8cebd,
  shade = 0xa69884,
  edge = 0xbeb6a4
function paving(root) {
  const [[, z], [x]] = walks[4]
  // The shared slab owns the extra half-cap beyond its final post.
  mass(root, rect(x + 0.225, z - 3, 1377.55, z + 3), -0.04, 0.041, shade)
  mass(root, rect(1377.53, z - 1.25, 1381, z + 1.25), -0.04, 0.038, deck)
  for (const [a, b, c, d] of [
    [1332.2, 327.95, 1344.3, 343.15],
    [1302.35, 296, 1338.6, 300.6],
    [1302.25, 308.9, 1305.4, 325.4],
    [1332.3, 322.8, 1356, 327.95],
    [1371.8, 327.8, 1375, 349.8],
    [1365.25, 349.8, 1375, 356],
    [1338.6, 296, 1342, 322.8],
    [1336.8, 317, 1338.6, 322.8],
  ])
    mass(root, rect(a, b, c, d), -0.04, 0.041, deck)
  for (const x of doors) mass(root, rect(x - 1.36, 362, x + 1.36, 364.5), -0.04, 0.041, shade)
  mass(root, rect(1332.2, 343.15, 1344.3, 356), -0.04, 0.041, shade)
  mass(root, rect(1332.2, 362, 1344.3, 371.85), -0.04, 0.041, shade)
  mass(root, rect(1333.45, 356.6, 1343.05, 370.65), 0.041, 0.064, 0x85796b)
  // A round apron with concentric scoring in the concrete near the sign.
  const ellipse = Array.from({ length: 48 }, (_, i) => [
    center + 9.65 * Math.sin((i * Math.PI) / 24),
    376.4 + 8.6 * Math.cos((i * Math.PI) / 24),
  ])
  mass(root, ellipse, -0.042, 0.059, 0xded7ca)
  mass(root, rect(center - 1.8, 382, center + 1.8, 385), -0.035, 0.053, deck)
  for (const [r, y] of [
    [3.98, 0.061],
    [1.93, 0.069],
  ]) {
    for (const [radius, top, color] of [
      [r, y + 0.004, 0x8f8980],
      [r - 0.04, y + 0.008, 0xd9d2ca],
    ]) {
      const ring = Array.from({ length: 48 }, (_, i) => [
        center + radius * Math.sin((i * Math.PI) / 24),
        375 + radius * Math.cos((i * Math.PI) / 24),
      ])
      mass(root, ring, y - 0.003, top, color)
    }
  }
  box(root, 0x948e83, center, 0.081, 375, 1.02, 0.012, 0.53)
  box(root, 0x3d4b53, center, 0.088, 375, 0.49, 0.009, 0.26)
  for (const s of [-1, 1]) {
    box(root, 0x9c9180, center + s * 6.8, 0.063, 375, 5.48, 0.006, 0.031)
    box(root, 0x9c9180, center + s * 3.2, 0.063, 380.5, 0.031, 0.006, 7.85)
  }
  for (let j = 0; j < 12; j++) box(root, 0x87796b, 1304.15 + j * 6.2, 0.044, 359, 0.041, 0.007, 5.96)
  for (const z of [357.75, 360.25]) box(root, 0xb3a58e, 1340.4, 0.045, z, 74.3, 0.008, 0.23)
  for (const x of [1337.25, 1341.8]) box(root, 0xad9f8a, x, 0.044, 320, 0.05, 0.007, 5.42)
}

function planting(root, plant) {
  // Formal approach on the east face of the north wing. Keep the high
  // canopies out of the through lane and both ends of the link.
  for (const [i, z] of [299, 303.45, 307.9, 312.35, 316.8, 321.25].entries()) {
    plant(0, 1335.15, z, 10.2 + (i % 3) * 0.47)
    for (const s of [-1, 1]) plant(2, 1335.15, z + s * 1.1, 1)
  }
  for (const [x, z, h] of [
    [1300.8, 304.6, 6.1],
    [1299.75, 329.8, 6.7],
    [1300.45, 341, 6.3],
    [1300, 349.2, 6.9],
    [1347.7, 308.1, 6.6],
    [1353.8, 312.8, 6.3],
    [1359.75, 318.9, 6.8],
  ]) {
    plant(1, x, z, h)
  }
  for (const [x, z, h] of [
    [1316.8, 377.1, 9.3],
    [1322.9, 381.6, 8.3],
    [1328.75, 384.3, 7.7],
    [1347.65, 384.3, 7.85],
    [1353.6, 382.8, 9.9],
    [1364.2, 379.7, 8.9],
    [1375.9, 371.8, 8.3],
  ]) {
    plant(1, x, z, h)
  }
  plant(0, 1378.25, 365.9, 10.4)
  for (const x of [1334.35, 1342.2]) {
    mass(root, rect(x - 0.97, 332.4, x + 0.97, 338.95), 0.035, 0.125, edge)
    mass(root, rect(x - 0.8, 332.56, x + 0.8, 338.79), 0.11, 0.135, 0x765f44)
    for (const z of [333.55, 337.75]) plant(0, x, z, 8.2)
    for (const z of [332.9, 334.85, 336.38, 338.4]) plant(2, x, z, 0.91)
  }
  // FIU's landscape inventory places a black granite column in the
  // open-air court, separate from the round pier under the rotunda.
  cyl(root, 0x737273, center, 0.11, 335.2, 0.94, 0.14)
  cyl(root, 0x27292e, center, 1.38, 335.2, 0.45, 2.42)
  cyl(root, 0x42454a, center, 2.63, 335.2, 0.47, 0.11)
  for (const x of [1306.2, 1370.4]) for (let j = -2; j <= 2; j++) plant(2, x + j * 1.38, 372.95, 1.08)
  lamp(root, 1349.5, 380.75)
}

export function approaches(root, plant) {
  paving(root)
  planting(root, plant)
}
