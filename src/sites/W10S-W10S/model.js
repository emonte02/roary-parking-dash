import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
} from 'three'
import { mesh } from '../../art.js'
import { center, halfDepth, halfLength, inset, shutter, door } from './plan.js'

// One filtered strip for the laps, folded shutter and seams on the roof.
// Mipmaps soften the narrow folds when looking over the parking row.
const foldLight = [118, 160, 212, 224, 233, 238, 241, 244, 246, 248, 250, 252, 253, 254, 255, 255]
const map = new DataTexture(new Uint8Array(foldLight.flatMap((v) => [v, v, v, 255])), 1, foldLight.length)
map.wrapT = RepeatWrapping
map.generateMipmaps = true
map.minFilter = LinearMipmapLinearFilter
map.magFilter = LinearFilter
map.needsUpdate = true
const finish = new MeshLambertMaterial({ vertexColors: true, map })
const wall = 0xd6d6d2,
  metal = 0xcad0d2,
  trim = 0x85898b,
  shade = 0x525b60,
  slats = 0xaeb6ba

export function rotcShed(root, plant) {
  const points = [],
    colors = [],
    indices = [],
    uv = []
  const color = new Color()
  function face(paint, a, b, c, d) {
    const i = points.length / 3
    color.setHex(paint)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      points.push(...p)
      const [x, y] = p
      let v = 0.84
      if (paint === metal) v = x / 0.34
      if (paint === wall) v = y / 0.145
      if (paint === slats) v = y / 0.076
      uv.push(0.5, v)
      const light = y < 0.1 ? 0.71 : 1
      colors.push(color.r * light, color.g * light, color.b * light)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }

  // Treat the larger map outline as the eaves. Height and pitch are estimates.
  const end = 2.715,
    run = 1.875,
    ridge = 3.02,
    eave = 2.47,
    fold = 0.095
  const top = ridge - fold - ((ridge - eave) * halfDepth) / run

  // u increases to the right as seen from the walk. Each jamb returns
  // to the same setback as its closed leaf on the ground ring.
  function entry(at, span, l, r, head, paint, toe) {
    function panel(c, a, b, low, high, d = 0) {
      face(c, at(a, low, d), at(b, low, d), at(b, high, d), at(a, high, d))
    }
    panel(wall, -span, l, -0.06, top)
    panel(wall, r, span, -0.06, top)
    panel(wall, l, r, head, top)
    panel(paint, l, r, 0.055, head, -inset)
    const lip = 0.012
    panel(trim, l - 0.075, r + 0.075, head, head + 0.085, lip)
    for (const [a, b, u] of [
      [0, -inset, l],
      [-inset, 0, r],
    ]) {
      face(shade, at(u, -0.06, a), at(u, -0.06, b), at(u, head, b), at(u, head, a))
    }
    face(shade, at(l, head, lip), at(l, head, -inset), at(r, head, -inset), at(r, head, lip))
    // Stop each low sill at grade, leaving the shared walk clear.
    const a = at(l, -0.055, toe),
      b = at(r, -0.055, toe)
    const c = at(r, 0.07, -inset),
      d = at(l, 0.07, -inset)
    face(0xc0c1b7, a, b, c, d)
    face(shade, a, d, at(l, -0.055, -inset))
    face(shade, b, at(r, -0.055, -inset), c)
    if (paint === slats) panel(shade, l, r, 0.07, 0.14, -inset + 0.01)
    else panel(shade, l + 0.09, l + 0.27, 1, 1.045, -inset + 0.018)
  }
  entry((u, y, d) => [-halfLength - d, y, u], halfDepth, -shutter, shutter, 2.18, slats, 0.69)
  entry(
    (u, y, d) => [-u, y, -halfDepth - d],
    halfLength,
    halfLength - door[1],
    halfLength - door[0],
    2.1,
    0x858787,
    0.48,
  )

  const x = halfLength,
    z = halfDepth
  face(wall, [-x, -0.06, z], [x, -0.06, z], [x, top, z], [-x, top, z])
  face(wall, [x, -0.06, z], [x, -0.06, -z], [x, top, -z], [x, top, z])
  for (const s of [-1, 1]) {
    face(wall, [s * x, top, s * z], [s * x, top, -s * z], [s * x, ridge - fold, 0])
    const l = -s * end,
      r = s * end,
      u = s * run
    face(metal, [l, ridge, 0], [l, eave, u], [r, eave, u], [r, ridge, 0])
    face(shade, [l, ridge - fold, 0], [r, ridge - fold, 0], [r, eave - fold, u], [l, eave - fold, u])
    face(trim, [l, eave - fold, u], [r, eave - fold, u], [r, eave, u], [l, eave, u])
    face(trim, [l, ridge - fold, 0], [l, eave - fold, u], [l, eave, u], [l, ridge, 0])
    face(trim, [r, eave - fold, u], [r, ridge - fold, 0], [r, ridge, 0], [r, eave, u])
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const shed = mesh(root, geometry, finish, center[0], 0, center[1])
  shed.castShadow = shed.receiveShadow = true
}
