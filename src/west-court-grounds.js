import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box } from './art.js'
import { westFive } from './sites/W05-W05/model.js'
import { westFiveA } from './sites/W05A-W05A/model.js'

// Both small roofs fit in a single cell. Keep their individual vertices
// and colours, with one draw for the two sets of untextured panels.
export function westPair(root, plant) {
  const shed = westFive(root, plant)
  const hip = westFiveA(root)
  hip.updateWorldMatrix(true, false)
  shed.updateWorldMatrix(true, false)
  const local = shed.matrixWorld.clone().invert().multiply(hip.matrixWorld)
  hip.geometry.applyMatrix4(local).deleteAttribute('uv')
  shed.geometry = mergeGeometries([shed.geometry.toNonIndexed(), hip.geometry])
  shed.geometry.setIndex(Array.from({ length: shed.geometry.attributes.position.count }, (_, i) => i))
  shed.userData.staticPanels = true
  // A solid core casts the shade while back-facing trim can be skipped.
  shed.castShadow = false
  box(shed, 0xd1ccc2, 0, 1.38, 0, 7.35, 2.74, 4.72)
  hip.removeFromParent()
}

// The row turns with the verge. Leave the fork, curb ramps, parking
// return and the approach between the low buildings unobstructed.
export function westCourtGrounds(plant) {
  for (const [x, z, h] of [
    [348.27, 873.48, 8.53],
    [354.68, 874.07, 8.95],
    [361.57, 874.61, 9.85],
    [368.12, 874.6, 8.7],
    [375.4, 875.08, 8.1],
    [382.28, 875.47, 8.68],
    [349.79, 879.73, 9.76],
    [358.25, 880.15, 8.41],
    [366.21, 880.43, 9.51],
    [374.67, 880.84, 8.63],
    [382.38, 881.4, 8.7],
    [349.03, 917.6, 6.18],
    [351.52, 921.1, 5.84],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [276.35, 874.8, 9.86],
    [294.1, 873.51, 10.1],
    [303.5, 876.4, 11.36],
    [317.75, 875.36, 9.36],
    [378.56, 945.12, 7.42],
    [382.46, 951.34, 9.65],
    [348.38, 950.85, 9.73],
  ])
    plant(1, x, z, h)
  for (let i = 0; i < 14; i++) plant(2, 352.8 + i * 1.14, 948.05 - i * 0.028, 1.26)
}
