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
import { box, group, mesh } from '../../art.js'

const centerZ = 1001.9,
  halfWidth = 1.415,
  halfDepth = 1.74,
  yaw = 0.105,
  wall = 0xc3c4ba,
  trim = 0x808985,
  soffit = 0x525953,
  sheet = 0xced1cb,
  door = 0x81918e

// A filtered fold across the roof and down the leaves. At parking
// distance the profile fades to its average without extra geometry.
const fold = [114, 177, 232, 255, 242, 238, 238, 239, 240, 241, 242, 243, 244, 245, 244, 216]
const map = new DataTexture(new Uint8Array(fold.flatMap((v) => [v, v, v, 255])), fold.length, 1)
map.wrapS = RepeatWrapping
map.generateMipmaps = true
map.minFilter = LinearMipmapLinearFilter
map.magFilter = LinearFilter
map.needsUpdate = true
const paint = new MeshLambertMaterial({ vertexColors: true, map })

// The high end faces the glasshouse. The fall along the ridge is much
// gentler than the pitch across it.
const height = (x, z) => 2.575 - 0.061 * z - 0.2 * Math.abs(x)
const thickness = 0.078,
  shoulder = 2.05

function cover(face) {
  const ridge = (z) => [0, height(0, z), z]
  const under = ([x, y, z]) => [x, y - thickness, z]
  const corner = (x, z) => [x, height(x, z) - thickness, z]
  for (const side of [-1, 1]) {
    const x = side * 1.49,
      a = -side * 2.2,
      b = -a
    const topA = ridge(a),
      topB = ridge(b),
      edgeA = [x, height(x, a), a],
      edgeB = [x, height(x, b), b]
    face(sheet, topA, topB, edgeB, edgeA)
    face(soffit, under(edgeA), under(edgeB), under(topB), under(topA))
    face(trim, under(edgeB), under(edgeA), edgeA, edgeB)
    face(trim, under(edgeA), under(topA), topA, edgeA)
    face(trim, under(topB), under(edgeB), edgeB, topB)

    const u = side * halfWidth,
      v = side * halfDepth
    face(soffit, [u, shoulder, v], [u, shoulder, -v], corner(u, -v), corner(u, v))
    face(trim, [-u, shoulder, v], [u, shoulder, v], corner(u, v), corner(0, v), corner(-u, v))
  }
}

function enclosure(g, face) {
  const front = -halfDepth,
    inset = 0.12,
    jamb = 0.73,
    back = front + inset - 0.006
  // Two short returns bring the walls forward of the closed leaves.
  // Their inner faces also stop the player and camera at the jambs.
  function solid(x, z, width, depth) {
    box(g, wall, x, (shoulder - 0.07) / 2, z, width, shoulder + 0.07, depth)
  }
  solid(0, inset / 2, 2 * halfWidth, 2 * halfDepth - inset)
  for (const side of [-1, 1]) {
    solid((side * (halfWidth + jamb)) / 2, front + inset / 2, halfWidth - jamb, inset)
    const a = side < 0 ? -jamb : 0.012,
      b = side < 0 ? -0.012 : jamb
    face(door, [a, 0.07, back], [a, 2, back], [b, 2, back], [b, 0.07, back])
  }
  face(soffit, [-jamb, 2, front], [-jamb, shoulder, front], [jamb, shoulder, front], [jamb, 2, front])
  face(soffit, [-jamb, 2, back], [-jamb, 2, front], [jamb, 2, front], [jamb, 2, back])
  face(trim, [-jamb, 0, front - 0.42], [-jamb, 0.075, back], [jamb, 0.075, back], [jamb, 0, front - 0.42])

  // The dark landing meets the straight apron even though the shed is
  // turned. Keep the shared drive, south verge and fence uninterrupted.
  const toe = (x) => [x, -0.025, (997.84 - centerZ + x * Math.sin(yaw)) / Math.cos(yaw)]
  face(0x50524c, toe(-1.92), [-1.92, 0.013, front], [1.92, 0.013, front], toe(1.92))
}

export function westTwoB(root) {
  const g = group(root, 290.62, 0, centerZ)
  g.rotation.y = yaw
  const xyz = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  function face(color, ...points) {
    const first = xyz.length / 3
    tint.setHex(color)
    for (const [x, y, z] of points) {
      xyz.push(x, y, z)
      uv.push(color === sheet ? z / 0.4 : color === door ? x / 0.18 : 0.5, 0.5)
      colors.push(tint.r, tint.g, tint.b)
    }
    for (let i = 2; i < points.length; i++) indices.push(first, first + i - 1, first + i)
  }
  cover(face)
  enclosure(g, face)
  const surface = new BufferGeometry()
  surface.setIndex(indices)
  surface.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  surface.setAttribute('color', new Float32BufferAttribute(colors, 3))
  surface.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  surface.computeVertexNormals()
  const skin = mesh(g, surface, paint, 0, 0, 0)
  skin.castShadow = skin.receiveShadow = true
}
