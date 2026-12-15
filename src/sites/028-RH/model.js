import { building } from '../../facades.js'

export function reaganHouse(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'RH', rings, mainFaces)
}
