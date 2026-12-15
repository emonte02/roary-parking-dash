import { building } from '../../facades.js'

export function chemistryPhysics(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'CP', rings, mainFaces)
}
