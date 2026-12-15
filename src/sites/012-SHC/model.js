import { building } from '../../facades.js'

export function studentHealth(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'SHC', rings, mainFaces)
}
