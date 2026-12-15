import { box } from './art.js'

// Replace the two redundant verges with the continuous retail walk.
// Keep palm trunks out of the passage behind the portico piers.
export function marketWalk(root, plant) {
  const walk = (l, t, r, b, h = 0.064) =>
    box(root, 0xd8d1c5, (l + r) / 2, h - 0.05, (t + b) / 2, r - l, 0.1, b - t)
  walk(1339, 199.85, 1457.4, 205.3)
  walk(1337.6, 205.3, 1457.4, 206.8)
  walk(1396.6, 206.75, 1401.4, 213, 0.068)
  walk(1336.9, 198.6, 1341.3, 211.2, 0.067)
  walk(1454.35, 204.6, 1458.7, 212, 0.072)
  for (const x of [1386.4, 1392.9, 1405, 1411.6, 1418.2]) {
    plant(0, x, 208.68, 8.1 + 0.5 * Math.sin(x))
    for (const dx of [-1.16, 0, 1.16]) plant(2, x + dx, 208.65, 0.83)
  }
  // Both ramp crossings end on the same strip. Draw the striped
  // returns above the paving without interrupting the drivable mask.
  for (const [a, b] of [
    [72.6, 94.33],
    [102.2, 112.98],
    [121, 133.5],
    [144.5, 153.7],
  ])
    walk(1460.2, a, 1463.62, b)
  walk(1453.97, 102.2, 1460.2, 105.01, 0.087)
  walk(1454.18, 105, 1457.3, 113, 0.07)
  walk(1454.18, 121, 1457.3, 133.5, 0.07)
  walk(1454.18, 144.5, 1457.3, 200, 0.07)
  walk(1457.26, 149, 1463, 152, 0.069)
  for (const [a, b] of [
    [94.4, 102.2],
    [113, 121],
    [133.5, 144.5],
  ]) {
    for (let z = a + 0.44; z < b; z += 1.12) box(root, 0xf9f6e9, 1461.9, 0.097, z, 3.43, 0.015, 0.5)
  }
  for (const z of [127.8, 153.3, 170.3, 190.7, 197.8]) {
    plant(0, 1459.22, z, 7.6)
    for (const dz of [-1, 0, 1]) plant(2, 1459.09, z + dz, 0.87)
  }
  for (const [l, r] of [
    [96, 111.5],
    [120.5, 145.2],
    [157.8, 166.5],
    [175.5, 199.85],
  ])
    walk(1337.7, l, 1342.99, r)
}
