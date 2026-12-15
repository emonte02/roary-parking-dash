import { building } from '../../facades.js'

export function mango(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'MANGO', rings, mainFaces)
}
