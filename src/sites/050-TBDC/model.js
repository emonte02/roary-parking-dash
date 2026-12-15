import { building } from '../../facades.js'
import { box, group, label, navy, white } from '../../art.js'
import { glazing } from '../../materials.js'
const stone = 0xe4d6bb,
  cream = 0xe8dfcb

export function bellChapel(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'TDBC', rings, mainFaces)
}

export function bellTower(at) {
  const chapel = at(1286, 487)
  box(chapel, white, 0, 12, 0, 3.6, 24, 2.4)
  for (const side of [-1, 1]) box(chapel, stone, side * 2.1, 12, 0, 0.6, 24, 3.4)
  for (let j = 0; j < 4; j++) box(chapel, navy, 0, 15 + j * 1.9, 1.24, 1.59, 1.29, 0.17)
}

export function chapelDoor(root) {
  const chapel = group(root, 1502, 0, 597)
  for (const x of [-6, 6]) box(chapel, cream, x, 3.45, 1, 1.19, 6.9, 2.75)
  box(chapel, cream, 0, 7, 1, 13.2, 1.07, 2.74)
  box(chapel, glazing, 0, 3.3, 0.64, 10.8, 6.6, 0.53)
  label(chapel, 'TRISH AND DAN BELL CHAPEL', 0, 7, 2.41, 11.7, 0.74, 0, null, '#283649')
}
