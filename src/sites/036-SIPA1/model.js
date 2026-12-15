import { building } from '../../facades.js'

export function greenSchool(root, plant, wings, mainFaces) {
  for (const rings of wings) building(root, 'SIPA', rings, mainFaces)
}
