import { building } from '../../facades.js'

export function parkviewHall(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'PVH', rings, mainFaces)
}
