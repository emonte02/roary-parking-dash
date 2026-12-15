import { box, label } from '../../art.js'
import { mass, face, windowGrid, concrete } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { paving } from '../../plazas.js'
import { rotunda, regular } from './plan.js'
import { bronze, cafe, entry, limestone, pi, reveal } from './detail.js'

function rotundaEnd(root) {
  const [x, z, r] = rotunda
  const g = face(root, x, z, 0.75 * pi)
  // The glass is only the NE half of a long barrel-ended pavilion.
  // Individual facets catch different parts of the sky as the player turns.
  const n = 18,
    step = pi / n,
    width = 2 * r * Math.tan(step / 2)
  const cap = regular(0, 0, r + 0.14, 2 * n).slice(0, n + 1)
  // Local +Z is the open end. Turn the semicircle to span -X to X.
  const front = cap.map(([u, v]) => [-v, u])
  const back = cap.map(([u, v]) => [v, -9 - u])
  mass(g, [...front, [r, -9], [-r, -9]], 0, 1.04, limestone)
  mass(g, [...front, ...back], 13.07, 13.36, concrete)
  mass(g, [...back, [-r, 0], [r, 0]], 6.16, 13.07, limestone)
  box(g, limestone, 0, 3.12, -4.5, 2 * r + 0.15, 6.2, 9)
  const colors = [0x994647, 0x347888, 0xceb562, 0x40669e, 0x709374, 0xbc624f]
  for (let j = 0; j < n; j++) {
    const pane = face(g, 0, 0, (j + 0.5) * step - pi / 2)
    box(pane, glazing, 0, 7.07, r - 0.08, width + 0.025, 12.13, 0.17)
    box(pane, bronze, -width / 2, 7.06, r + 0.055, 0.071, 12.2, 0.135)
    for (let i = 0; i <= 7; i++) box(pane, bronze, 0, 1.03 + i * 1.72, r + 0.06, width + 0.02, 0.079, 0.129)
    // Muted colored reflections of the flag band in the curtain wall.
    if (j > 0 && j < n - 1) {
      box(pane, colors[j % colors.length], -0.18, 5.52, r + 0.016, 0.55, 1.16, 0.018)
      box(pane, 0x9fb9bc, 0.32, 7.05, r + 0.019, 0.075, 11.9, 0.012)
    }
  }
  for (const s of [-1, 1]) box(g, limestone, s * (r + 0.12), 6.69, 0, 0.38, 13.38, 0.39)
  for (let i = -6; i <= 6; i++) {
    const run = 9 + 2 * Math.sqrt(r * r - i * i)
    box(g, 0x939fa1, i, 13.39, -4.5, 0.105, 0.08, run)
  }
}

function diagonal(root) {
  // Keep the approach under the projecting upper gallery open all the
  // way from the end of CW4 to the inset doors.
  const g = face(root, 1242.45, 523.36, -0.75 * pi)
  box(g, 0xe1ca92, 27.8, 6.66, -3.12, 56, 6.3, 6.24)
  box(g, limestone, 27.75, 3.56, -0.14, 56.1, 0.28, 7.89)
  box(g, concrete, 27.8, 9.88, -0.06, 56.36, 0.24, 6.53)
  box(g, 0xe6cd91, 28.19, 6.74, 0.76, 54.83, 6.05, 4.31)
  // The long slot is interrupted by a deep white reveal. The top and
  // bottom fascia project in front of the recessed glazing.
  for (const [x, w] of [
    [6, 10.4],
    [38.45, 34.3],
  ]) {
    box(g, glazing, x, 6.66, 2.98, w, 1.23, 0.15)
    box(g, 0xcac6ba, x, 5.23, 3.07, w, 1.86, 0.45)
    box(g, 0xccc7bb, x, 8.76, 3.07, w, 2.99, 0.45)
    for (const y of [4.33, 5.18, 7.36, 8.34, 9.27]) box(g, 0x988f83, x, y, 3.299, w, 0.032, 0.025)
    const count = Math.round(w / 1.69)
    for (let i = 0; i <= count; i++) box(g, bronze, x + w * (i / count - 0.5), 6.71, 3.08, 0.067, 1.19, 0.14)
    for (const u of [x - w / 2, x + w / 2]) box(g, concrete, u, 7.25, 2.25, 0.33, 6.05, 2.2)
  }
  box(g, limestone, 16.25, 6.91, 1.79, 10.34, 5.19, 2.7)
  box(g, reveal, 16.25, 9.76, 2.75, 10.2, 0.28, 1.08)
  box(g, 0xe3c98e, 27.3, 1.85, -3.98, 53.9, 3.7, 0.14)
  // Shallow rectangular insets continue toward the library.
  for (let j = 0; j < 24; j++) {
    const x = 18 + j * 1.4
    if (Math.abs(x - 42.4) > 4.8)
      box(g, j % 3 ? 0xb39763 : 0x806e57, x, 1.34 + 0.43 * (j % 3), -3.86, 0.46, 0.4, 0.07)
  }
  windowGrid(g, 42.4, 1.79, -3.89, 9.03, 3.46, 5, 1, bronze, 0.085)
  entry(g, 42.42, -3.71)
  entry(g, 5.35, -3.72, 0, 1)
  for (const x of [10.7, 21.58, 33.17, 50.63]) {
    box(g, limestone, x, 1.8, -2.45, 0.48, 3.6, 0.48)
    box(g, limestone, x, 2.38, -1.02, 0.5, 0.47, 3.89).rotation.x = -0.61
  }
  paving(g, 27.9, -0.66, 55.8, 6.49)
}

function northDoors(root, plant) {
  const g = face(root, 1284.95, 526.6, pi)
  windowGrid(g, 0, 3.87, 0.035, 19.16, 7.46, 11, 3, 0x889599, 0.088)
  entry(g, 0, 0.235)
  box(g, limestone, 0, 7.8, -3.79, 19.63, 0.33, 8.16)
  box(g, limestone, 0, 3.64, 2.02, 19.46, 0.28, 4.28)
  for (const u of [-9, -3.34, 3.34, 9]) box(g, concrete, u, 1.82, 3.68, 0.3, 3.64, 0.31)
  const side = face(root, 1275.3, 530.7, -pi / 2)
  windowGrid(side, 0, 3.5, 0.04, 7.97, 6.78, 4, 2, 0x9daab0, 0.1)
  const wall = face(root, 1271, 534.8, pi)
  box(wall, 0xe2c184, 0, 4.66, -0.9, 8.41, 9.32, 1.86)
  box(wall, limestone, 0, 9.34, -0.76, 8.55, 0.19, 1.95)
  for (const [name, y] of [
    ['Graham', 7.18],
    ['Center', 6.27],
  ])
    label(wall, name, 0.55, y, 0.081, 4.1, 1.04, 0, null, '#fff7d4')
  entry(wall, 0, 0.09)
  paving(root, 1271.05, 525.52, 8.22, 18.57)
  paving(root, 1285.1, 521.12, 19.7, 11.01)
  paving(root, 1286, 515, 18.73, 6.23)
  for (const z of [513.62, 516.54]) for (const x of [1281.64, 1288, 1291.15]) cafe(root, x, z, 0xe8cb90)
  for (let j = 0; j < 14; j++) plant(2, 1297.5 + 1.6 * j, 515.2, 1.25)
}

export function foodCourt(root, plant) {
  diagonal(root)
  rotundaEnd(root)
  northDoors(root, plant)
}
