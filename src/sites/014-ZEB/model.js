import { building } from '../../facades.js'

export function ziff(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'ZEB', rings, mainFaces)
}
