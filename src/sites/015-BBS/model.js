import * as T from 'three'
import { box, group, label, mesh, navy } from '../../art.js'
import { glazing } from '../../materials.js'
const pi = Math.PI,
  cream = 0xe8dfcb
export function baseballPark(root, plant, diamond) {
  diamond(375, 683, 96, 0, 'BBS')
}

export function baseballTower(root) {
  const baseball = group(root, 446, 0, 839)
  box(baseball, cream, 0, 4.54, 0, 31, 9.08, 7.41)
  box(baseball, navy, 0, 5.52, 0.8, 10.8, 11.04, 8)
  mesh(baseball, new T.CylinderGeometry(5.4, 5.4, 8, 24, 1, false, pi / 2, pi), navy, 0, 11, 0.8).rotation.x =
    pi / 2
  label(baseball, 'FIU', 0, 10.11, 4.91, 7.75, 4.26, 0, null, '#f3c455', 'Georgia')
  for (let i = -3; i <= 3; i++) box(baseball, glazing, 4 * i, 4.4, 4.85, 2, 2.66, 0.27)
}
