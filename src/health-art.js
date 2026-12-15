import { box, label } from './art.js'
import { glazing } from './materials.js'
import { windowGrid, face } from './core-art.js'

export const half = Math.PI / 2,
  pale = 0xeeeae2,
  silver = 0xa6b1b1,
  pearl = 0xf6f6ef,
  sand = 0xe7d5b9,
  alloy = 0x53636d,
  slate = 0x253748

export function columns(g, x, z, end, count, h, finish = pale, width = 0.62) {
  for (let i = 0; i <= count; i++) box(g, finish, x + ((end - x) * i) / count, h / 2, z, width, h, width)
}
export function screen(g, w, h, n, m, color, bar) {
  box(g, slate, 0, h / 2, 0, w, h, 0.17)
  for (let i = 0; i <= m; i++) box(g, color, 0, (i * h) / m, 0.41, w + bar, bar, 0.99)
  for (let i = 0; i <= n; i++) box(g, color, w * (i / n - 0.5), h / 2, 0.39, bar, h, 0.99)
}
// Repeated recessed openings in the panels at AHC1 and the upper labs.
export function strip(g, x, y, w, n, paired = false) {
  const spacing = w / n,
    aperture = spacing * (paired ? 0.64 : 0.46)
  for (let i = 0; i < n; i++) {
    const u = x + (i + 0.5) * spacing - w / 2
    box(g, 0x748080, u, y, 0.045, aperture + 0.15, 2.1, 0.18)
    box(g, glazing, u, y, 0.14, aperture, 1.96, 0.086)
    if (paired) box(g, pale, u, y, 0.22, 0.3, 2.1, 0.34)
    box(g, pale, u, y - 1.09, 0.2, aperture + 0.31, 0.15, 0.52)
  }
}
export function identifier(g, n, x, z, y = 3.95) {
  label(g, 'Academic Health Center ' + n, x, y, z, 6.92, 0.79)
}
export function palms(plant, positions) {
  for (const [x, z, h = 9] of positions) {
    plant(0, x, z, h)
    for (let j = -1; j <= 1; j++) plant(2, x + j * 0.95, z + 0.5 * Math.cos(j), 1.29)
  }
}

export function labWindows(g, w, n, floors, base, finish = sand) {
  for (let j = 0; j < floors; j++) {
    const y = base + 4.13 * j
    windowGrid(g, 0, y + 1.97, 0.07, w, 3.46, n, 2, alloy, 0.092)
    box(g, finish, 0, y + 3.99, 0.35, w + 0.28, 0.82, 0.94)
    box(g, silver, 0, y + 2.98, 0.4, w, 0.13, 0.64)
  }
  for (let j = 0; j <= n; j += 4)
    box(g, finish, w * (j / n - 0.5), base + floors * 2.065, 0.37, 0.46, floors * 4.13, 0.89)
}
// Attach a frontage to a straight segment on either side of a curved plan.
export function along(g, [x, z], [u, v]) {
  return face(g, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, x - u))
}
