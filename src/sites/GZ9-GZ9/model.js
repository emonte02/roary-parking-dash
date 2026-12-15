import { BufferGeometry, Float32BufferAttribute } from 'three'
import { box, combinePanels, group, mesh } from '../../art.js'
import { bearing, east, halfRoof, south } from './plan.js'

const pier = 3.03,
  eave = 2.52,
  peak = 3.78,
  steel = 0x35424a

function canopy(root) {
  const skin = group(root)
  const barriers = []
  function surface(color, ...points) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
    geometry.computeVertexNormals()
    mesh(skin, geometry, color, 0, 0, 0)
  }
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const corner = (u, y, v = halfRoof) => [u * c - v * s, y, u * s + v * c]
    const left = corner(-halfRoof, eave),
      right = corner(halfRoof, eave),
      lowerLeft = corner(-halfRoof, eave - 0.11),
      lowerRight = corner(halfRoof, eave - 0.11)
    surface(0x5c6c79, [0, peak, 0], left, right)
    surface(0x9d9178, [0, peak - 0.11, 0], lowerRight, lowerLeft)
    surface(steel, left, lowerLeft, lowerRight, left, lowerRight, right)

    // Fold a narrow flashing across each hip. Below it a sloping member
    // meets the beam at the post, leaving the four bays open.
    const crown = [0, peak + 0.04, 0],
      tip = corner(halfRoof, eave + 0.04),
      lip = corner(halfRoof - 0.08, eave),
      back = corner(halfRoof, eave, halfRoof - 0.08)
    surface(0x80909a, crown, lip, tip, crown, tip, back, tip, lip, back)
    const run = pier * Math.SQRT2
    const drop = ((peak - eave) * pier) / halfRoof
    const hip = box(
      root,
      steel,
      (pier * (c - s)) / 2,
      peak - 0.18 - drop / 2,
      (pier * (c + s)) / 2,
      0.12,
      0.16,
      Math.hypot(run, drop),
    )
    hip.rotation.set(Math.atan2(drop, run), Math.PI / 4 - angle, 0, 'YXZ')

    // The camera samples the backs of the four slopes as it approaches
    // from the field or follows a walker out onto the trail.
    const a = angle + bearing
    for (let r = 0.2; r < halfRoof; r += 0.4) {
      const y = peak - ((peak - eave) * r) / halfRoof
      barriers.push([east - r * Math.sin(a), south + r * Math.cos(a), 2 * r, -a, y - 0.2, y + 0.04])
    }
  }
  const roof = combinePanels(skin)
  roof.userData.barriers = barriers
  roof.castShadow = roof.receiveShadow = true
}

export function gazeboNine(root) {
  const shelter = group(root, east, 0, south)
  shelter.rotation.y = -bearing
  box(shelter, 0xd5cbb6, 0, -0.02, 0, 7.26, 0.12, 7.26)
  for (const u of [-pier, pier]) {
    for (const v of [-pier, pier]) {
      const column = group(shelter, u, 0, v)
      column.rotation.y = Math.PI / 4
      box(column, steel, 0, 1.32, 0, 0.152, 2.56, 0.152)
      box(column, 0xaaa294, 0, 0.12, 0, 0.4, 0.18, 0.4)
      const shoe = box(column, 0x485154, 0, 0.23, 0, 0.25, 0.04, 0.25)
      shoe.userData.detailDistance = 32
    }
    box(shelter, steel, u, 2.54, 0, 0.14, 0.2, 6.2)
    box(shelter, steel, 0, 2.54, u, 5.92, 0.2, 0.14)
  }
  canopy(shelter)
}
