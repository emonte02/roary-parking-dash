import { building } from '../../facades.js'

export function buildingTen(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'BT', rings, mainFaces)
}
