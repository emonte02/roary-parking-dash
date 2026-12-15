import { Group } from 'three'
import { combine } from '../../art.js'
import { mass } from '../../core-art.js'
import { courtStone } from '../../materials.js'
import { rect } from '../../plan-ring.js'

const walk = 0xe3dccc,
  apron = 0xd6d1c5,
  shade = 0xb6b4ae

export function grounds(root, plant) {
  const ground = new Group()
  function pad(color, ring, y = 0.037) {
    mass(ground, ring, 0, y, color)
  }
  // The track arrives from the northwest. The sidewalk wraps the two
  // curved planting pockets, then turns southeast toward the crossing.
  pad(walk, [
    [684.6, 660],
    [686.8, 662.5],
    [687.7, 664.2],
    [688.05, 665.45],
    [687.85, 666.2],
    [685.5, 666.2],
    [685.5, 674.2],
    [687.6, 674.2],
    [688.75, 675.25],
    [689.4, 676.7],
    [689.4, 678.5],
    [688.86, 679.82],
    [688, 680.5],
    [685.5, 680.5],
    [685.5, 685.3],
    [689.1, 685.3],
    [689.95, 688],
    [691, 689.7],
    [691, 666.2],
    [690.35, 663.68],
    [689.45, 661.45],
    [688.4, 660],
  ])
  // Three distinct gates through the west fence. Leave lawn between them.
  pad(apron, [
    [669, 666.2],
    [685.5, 666.2],
    [685.5, 674.2],
    [677.3, 674.2],
    [677.3, 680.5],
    [674.15, 680.5],
    [674.15, 677.7],
    [669, 677.7],
    [669, 676],
    [674.15, 676],
    [674.15, 670.6],
    [669, 670.6],
  ])
  pad(apron, [
    [669, 680.6],
    [674.15, 680.5],
    [685.5, 680.5],
    [685.5, 685.3],
    [677.3, 685.3],
    [677.3, 691.65],
    [676.9, 691.65],
    [676.9, 702.2],
    [684.5, 702.2],
    [684.5, 705],
    [669, 705],
  ])
  pad(shade, rect(675.85, 667.1, 685.34, 673.5), 0.043)
  pad(shade, rect(675.84, 681.05, 685.35, 684.85), 0.043)
  pad(shade, rect(669.22, 686.02, 676.9, 701.89), 0.043)
  // The two beds are shallow. The palm sits back from the southeast
  // turn, leaving an unobstructed line from the curb to the link.
  const mulch = 0x79664f
  pad(mulch, rect(684.4, 674.2, 685.64, 680.5))
  pad(mulch, [
    [684.4, 685.3],
    [685.73, 685.3],
    [686.03, 697.1],
    [686.5, 701.85],
    [686.14, 703.04],
    [685.1, 703.24],
    [684.8, 702.2],
    [684.8, 691.65],
    [684.4, 691.65],
  ])
  for (const [x, z, n] of [
    [685.02, 674.82, 5],
    [685.03, 686.02, 5],
    [685.43, 691.95, 9],
  ]) {
    for (let i = 0; i < n; i++)
      plant(2, x + 0.114 * Math.sin(2 * i), z + i * 1.1, 0.78 + 0.15 * Math.cos(i * 1.58))
  }
  plant(2, 685.49, 702.01, 1.32)
  plant(0, 690.38, 699.53, 7.04)
  combine(ground, courtStone)
  root.add(ground)
}
