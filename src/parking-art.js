import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  MeshLambertMaterial,
  PlaneGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Between the detailed sedan and the horizon silhouette, keep the
// curved sides, sloping glass, wheel faces and lights in one draw.
function shell(sections) {
  const positions = [],
    indices = []
  for (const [z, w, b, t] of sections) {
    const n = positions.length / 3
    for (const [x, y] of [
      [-0.88, 0],
      [-1, 0.48],
      [-0.93, 0.9],
      [-0.68, 1],
      [0.68, 1],
      [0.93, 0.9],
      [1, 0.48],
      [0.88, 0],
    ])
      positions.push(x * w, b + (t - b) * y, z)
    if (n)
      for (let i = 0; i < 8; i++) {
        const a = n + i,
          b = n + ((i + 1) % 8)
        indices.push(a - 8, a, b - 8, b - 8, a, b)
      }
  }
  const end = positions.length / 3 - 8
  for (let i = 1; i < 7; i++) indices.push(0, i, i + 1, end, end + i + 1, end + i)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function layer(geo, color) {
  geo.deleteAttribute('uv')
  const n = geo.attributes.position.count
  const values = new Float32Array(3 * n)
  if (color !== undefined) {
    const tint = new Color(color)
    for (let i = 0; i < n; i++) tint.toArray(values, 3 * i)
  }
  geo.setAttribute('trim', new Float32BufferAttribute(values, 3))
  return geo
}

export function parkedProfiles(glass) {
  const parts = [
    layer(
      shell([
        [-2.16, 0.84, 0.38, 0.94],
        [-1.77, 1, 0.25, 1.01],
        [0.8, 1, 0.23, 1.01],
        [1.78, 0.96, 0.28, 0.96],
        [2.16, 0.79, 0.38, 0.8],
      ]),
    ),
    layer(
      shell([
        [-1.69, 0.8, 0.86, 0.98],
        [-0.97, 0.87, 0.88, 1.47],
        [0.41, 0.87, 0.9, 1.48],
        [1.24, 0.82, 0.92, 0.99],
      ]),
      glass,
    ),
    layer(new BoxGeometry(1.4, 0.12, 1.37).translate(0, 1.506, -0.3)),
  ]
  for (const side of [-1, 1]) {
    for (const z of [-1.36, 1.36]) {
      // A tire face is edge-on from the end of the aisle. Keep its tread
      // visible below the bumper without a second wheel cylinder.
      parts.push(
        layer(
          new PlaneGeometry(0.27, 0.44)
            .rotateY(z < 0 ? Math.PI : 0)
            .translate(side * 0.89, 0.233, z + Math.sign(z) * 0.12),
          0x111929,
        ),
      )
      for (const [r, x, color] of [
        [0.398, 1.038, 0x111929],
        [0.238, 1.054, 0xb5bec6],
      ])
        parts.push(
          layer(new CircleGeometry(r, 9).rotateY((side * Math.PI) / 2).translate(side * x, 0.4, z), color),
        )
    }
    parts.push(
      layer(new PlaneGeometry(0.41, 0.14).rotateY(Math.PI).translate(side * 0.59, 0.74, -2.18), 0xff3125),
    )
    parts.push(layer(new PlaneGeometry(0.37, 0.13).translate(side * 0.56, 0.66, 2.18), 0xfcfaff))
  }
  const far = mergeGeometries([
    layer(new BoxGeometry(1.92, 0.86, 4.19).translate(0, 0.59, 0)),
    layer(new BoxGeometry(1.71, 0.61, 2.2).translate(0, 1.18, -0.14), glass),
  ])
  const paint = new MeshLambertMaterial()
  paint.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 trim;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        'vColor = dot(trim,trim)>0.0 ? trim : instanceColor;',
      )
  }
  return [mergeGeometries(parts), far, paint]
}
