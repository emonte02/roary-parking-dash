import { building } from '../../facades.js'

export function fieldSupport(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'FSB', rings, mainFaces)
}
