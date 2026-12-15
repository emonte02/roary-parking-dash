import { building } from '../../facades.js'

export function westWing(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'SIPA2', rings, mainFaces)
}
