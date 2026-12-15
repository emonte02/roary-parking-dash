// Distinct silhouettes and public entrances. Anchors use the survey frame in metres.
import * as T from 'three'
import { box, cyl, group, mesh } from './art.js'

export function skyline(root) {
  const child = group(root, 355, 0, 545)
  for (const x of [-3.42, 3.42]) cyl(child, 0xbf4634, x, 2.26, 2.87, 0.47, 4.52)
  box(child, 0xf1cc72, 0, 4.05, 1.7, 8.19, 1.34, 3.94)
  mesh(child, new T.ConeGeometry(3.26, 1.98, 4), 0xad3f32, 2.36, 5.65, 2.05).rotation.y = Math.PI / 4
}
