import { building } from '../../facades.js'

export function laborCenter(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'LC', rings, mainFaces)
}
