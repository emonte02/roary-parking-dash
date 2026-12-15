// Distinct silhouettes and public entrances. Anchors use the survey frame in metres.
import * as T from 'three'
import { box, cyl, group, mesh, label, white, navy, yellow } from './art.js'
import { glazing } from './materials.js'

const cream = 0xe8dfcb,
  pi = Math.PI
function rotunda(p, x, z, r, h, finish, panes, levels) {
  const drum = group(p, x, 0, z)
  const geo = new T.CylinderGeometry(r, r, h, 32)
  mesh(drum, geo, finish, 0, h / 2, 0)
  for (const y of [0.35, h - 0.25, h + 0.22]) mesh(drum, geo, white, 0, y, 0, 1.045, 0.39 / h, 1.045)
  for (let i = 0; i < panes; i++) {
    const bay = group(drum)
    bay.rotation.y = (i * 2 * pi) / panes
    const pitch = 2 * r * Math.tan(pi / panes)
    for (let f = 0; f < levels; f++) {
      const y = ((f + 0.5) * (h - 0.9)) / levels + 0.41
      box(bay, glazing, 0, y, r, pitch * 0.86, (h - 0.9) / levels - 0.48, 0.21)
      box(bay, cream, pitch * 0.5, y, r, 0.25, (h - 0.9) / levels, 0.42)
    }
  }
  return drum
}
function sports(root) {
  // Field-facing press box at soccer and the navy entry tower at baseball.
  const soccer = group(root, 443, 0, 639)
  box(soccer, navy, 0, 4.05, 0, 8, 8.1, 9.44)
  box(soccer, glazing, 0, 7.82, 0, 8.32, 2.04, 9.78)
  box(soccer, navy, 0, 9.07, 0, 9.88, 0.49, 11.21)
  box(soccer, yellow, 0, 8.74, 0, 9.64, 0.15, 11)
  label(soccer, 'FIU', -4.11, 4.1, 0, 6.26, 3, -pi / 2, null, '#ffffff', 'Georgia')
  for (let j = 0; j < 7; j++)
    box(soccer, j % 2 ? navy : 0xb8c4c7, 6.3 + j * 0.71, 3.11 - j * 0.43, 0, 0.8, 0.43, 38)
  const baseball = group(root, 446, 0, 839)
  box(baseball, cream, 0, 4.54, 0, 31, 9.08, 7.41)
  box(baseball, navy, 0, 5.52, 0.8, 10.8, 11.04, 8)
  mesh(baseball, new T.CylinderGeometry(5.4, 5.4, 8, 24, 1, false, pi / 2, pi), navy, 0, 11, 0.8).rotation.x =
    pi / 2
  label(baseball, 'FIU', 0, 10.11, 4.91, 7.75, 4.26, 0, null, '#f3c455', 'Georgia')
  for (let i = -3; i <= 3; i++) box(baseball, glazing, 4 * i, 4.4, 4.85, 2, 2.66, 0.27)
  for (const z of [411, 424]) box(root, 0x275a92, 312, 1.09, z, 31, 2.2, 0.18)
}
export function skyline(root) {
  sports(root)
  rotunda(root, 918, 878, 7.6, 16.7, cream, 14, 4)
  const child = group(root, 355, 0, 545)
  for (const x of [-3.42, 3.42]) cyl(child, 0xbf4634, x, 2.26, 2.87, 0.47, 4.52)
  box(child, 0xf1cc72, 0, 4.05, 1.7, 8.19, 1.34, 3.94)
  mesh(child, new T.ConeGeometry(3.26, 1.98, 4), 0xad3f32, 2.36, 5.65, 2.05).rotation.y = pi / 4
}
