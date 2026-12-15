import { building } from '../../facades.js'

export function conservatory(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'WC', rings, mainFaces)
}
