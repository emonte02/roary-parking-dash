import { building } from '../../facades.js'

export function cejas(root, plant, parts, mainFaces) {
  for (const rings of parts) building(root, 'PCA', rings, mainFaces)
}
