import { CylinderGeometry, InstancedMesh, Matrix4, MeshLambertMaterial } from 'three'
import { axis, curb, east, link, porch, terrace, west } from './plan.js'

const paving = 0xdccfbc,
  border = 0xbaa78d,
  mulch = 0x975133

function paths({ slab, quad }) {
  // The shared court ends at the same cross section for both walks.
  slab(paving, axis - 2.15, 689.4, axis + 2.15, curb, 0.053)
  slab(paving, link - 3.75, 683.35, link + 3.75, curb, 0.053)
  slab(0xc4b59f, 1603.05, 675.8, west, 683.35, 0.052)
  for (const x of [axis - 2.07, axis + 2.07, link - 3.64, link + 3.64])
    slab(border, x - 0.065, x > 1610 ? 689.4 : 683.35, x + 0.065, curb, 0.06)
  for (const z of [684.1, 686, 687.9, 689.8, 691.7])
    slab(border, link - 3.75, z, link + 3.75, z + 0.045, 0.058)

  // The shallow return wraps around the west arm before reaching the
  // sheltered north walk. Keep its south end against the court edge.
  slab(paving, 1607.9, 652, west, 675.8, 0.044)
  slab(paving, west, 650.9, 1616.5, 652.8, 0.05)
  quad(paving, [1616.5, 0.05, 652.8], [1618.35, 0.05, 653.9], [1618.35, 0.05, 652], [1616.5, 0.05, 650.9])
  quad(paving, [1607.9, 0.05, 652], [1607.9, 0.05, 653.9], [1609.75, 0.05, 652.8], [1609.75, 0.05, 650.9])
  slab(paving, 1616.5, 652.8, 1618.35, 658.2, 0.044)
  slab(paving, west, 657.7, east, 660, 0.055)
  slab(0xcab8a1, 1617.55, 660, 1629.45, terrace, 0.045)
  for (const z of [660, 663.6, 667.2, 670.8, 674.4]) slab(border, 1617.55, z, 1629.45, z + 0.16, 0.059)
  for (const x of [1621, 1625.85]) slab(border, x, 660, x + 0.15, terrace, 0.063)
}

// One low-poly taper per planter. The walking index reads the actual
// bottom radius, and the planted crowns close the open rims.
const bowl = new CylinderGeometry(0.34, 0.23, 0.55, 6, 1, true)
const ceramic = new MeshLambertMaterial({ color: 0xf6e8d8 })
function beds(root, s, plant) {
  const pots = new InstancedMesh(bowl, ceramic, 8)
  let count = 0
  root.add(pots)
  for (const side of [-1, 1]) {
    const middle = axis + side * 8.05
    s.slab(mulch, middle - 5.32, porch, middle + 5.32, 691.56, 0.038)
    s.slab(0x647537, middle - 5.32, 691.56, middle + 5.32, curb, 0.046)
    for (const [offset, height] of [
      [4.38, 6.04],
      [11.42, 6.24],
    ]) {
      plant(0, axis + side * offset, 690.12, height)
    }
    plant(1, middle, 690.5, 2.33)
    for (let i = -4; i <= 4; i++)
      plant(i === 0 || Math.abs(i) === 3 ? 3 : 2, middle + 1.17 * i, 691.15, 0.72 + (i % 2 === 0 ? 0.12 : 0))
    for (const offset of [2.78, 6.09, 9.7, 13.26]) {
      const x = axis + side * offset
      pots.setMatrixAt(count++, new Matrix4().makeTranslation(x, 0.32, 692.1))
      plant(offset < 3 ? 3 : 2, x, 692.1, 0.58, 0.53)
    }
  }
  // Pavilion palms and the long planted strip on the garden side of
  // the court. The drivable area, parking island and lake are shared.
  s.slab(mulch, 1589.8, 683.45, 1601.85, 685.85, 0.031)
  s.slab(mulch, 1592, 654.6, 1607.4, 657, 0.031)
  for (const x of [1591.2, 1595.5, 1599.7]) plant(0, x, 685, 7.6)
  for (const x of [1594.5, 1599.2, 1604.6]) plant(0, x, 656, 6.8)
  for (let i = 0; i < 9; i++) plant(2, 1594 + 1.42 * i, 662.62, 0.99)
}

export function garden(root, s, plant) {
  paths(s)
  beds(root, s, plant)
  // Two pairs frame the lawn. Break the denser east stand at each
  // corner so the canopy and terrace remain visible from the drive.
  for (const [x, z, h] of [
    [1611.45, 655.3, 7.4],
    [1615.23, 655.2, 7.6],
    [1631.45, 655.15, 7.3],
    [1635.2, 655.22, 7.55],
    [1640.2, 661, 8.9],
    [1643.4, 664, 10],
    [1648.3, 668.9, 9.4],
    [1641.6, 671.75, 11.1],
    [1645.3, 673.5, 9.3],
    [1649.6, 677.8, 9.9],
    [1642.2, 679.1, 8.5],
    [1646.9, 683.3, 9.8],
    [1640.9, 686.25, 8.5],
    [1638.9, 690, 7.4],
    [1612.2, 624.4, 9.8],
    [1618.7, 627.25, 10.1],
    [1628.5, 630, 11.4],
    [1636, 626.81, 12.4],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1591.1, 643, 8.5],
    [1600, 622, 7.2],
    [1644, 633.4, 8.3],
    [1649, 630, 9.1],
  ])
    plant(1, x, z, h)
}
