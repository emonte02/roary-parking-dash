import { building } from '../../facades.js'

export function northSupport(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'Annex', rings, mainFaces)
}
