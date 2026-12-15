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

// Keep the painted P and parking prompt when the upright sign would
// cross the line of sight from the chase camera to the car.
export function showBayBanner(camera, car, bay) {
  const dx = camera.x - car.x,
    dz = camera.z - car.z
  const length2 = dx * dx + dz * dz
  if (length2 < 0.01) return true
  const x = bay.x - car.x,
    z = bay.z - car.z
  const t = (x * dx + z * dz) / length2
  if (t <= 0 || t > 1.12) return true
  const roof = (car.y ?? 0) + 1.2
  if (roof + t * (camera.y - roof) > bay.y + 5) return true
  return (x * dz - z * dx) ** 2 > 2.4 ** 2 * length2
}

// Between the detailed sedan and the horizon silhouette, keep the
// curved sides, sloping glass, wheel faces and lights in one draw.
function shell(sections, cabin = false) {
  const positions = [],
    indices = [],
    visible = []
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
        const strip = [a - 8, a, b - 8, b - 8, a, b]
        indices.push(...strip)
        if (cabin && i !== 7) visible.push(...strip)
      }
  }
  const end = positions.length / 3 - 8
  for (let i = 1; i < 7; i++) {
    indices.push(0, i, i + 1, end, end + i + 1, end + i)
    if (cabin) visible.push(end, end + i + 1, end + i)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  // Keep the original bevel normals. The cabin floor and rear cap
  // are entirely inside the body, so only the exposed skin is drawn.
  if (cabin) geo.setIndex(visible)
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

// Use the same nine perimeter vertices for a flat tire or hub. A fan
// from the first rim vertex needs seven triangles instead of nine.
function wheelFace(radius) {
  const face = new CircleGeometry(radius, 9)
  const indices = []
  for (let i = 2; i < 9; i++) indices.push(1, i, i + 1)
  return face.setIndex(indices)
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
      shell(
        [
          [-1.69, 0.8, 0.86, 0.98],
          [-0.97, 0.87, 0.88, 1.47],
          [0.41, 0.87, 0.9, 1.48],
          [1.24, 0.82, 0.92, 0.99],
        ],
        true,
      ),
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
          layer(
            wheelFace(r)
              .rotateY((side * Math.PI) / 2)
              .translate(side * x, 0.4, z),
            color,
          ),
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
