import { box, group } from './art.js'

// The walk between the two ponds crosses a short timber span. Keep the
// walking plane continuous at both ends. The balustrades remain solid.
function pondBridge(root) {
  const span = group(root, 1022.1, 0, 501.96)
  span.rotation.y = -Math.atan(0.47)
  box(span, 0x9d8266, 0, 0.012, 0, 10.82, 0.112, 2.12)
  for (const side of [-1, 1]) {
    const z = side * 1.014
    box(span, 0x624e3a, 0, 0.965, z, 10.88, 0.097, 0.12)
    box(span, 0x7c644d, 0, 0.47, z, 10.76, 0.105, 0.065).userData.detailDistance = 39
    for (let i = -3; i <= 3; i++) {
      box(span, 0x614a37, i * 1.77, 0.521, z, 0.116, 1.06, 0.123)
    }
  }
}

export function edgeGrounds(root, plant) {
  pondBridge(root)
  for (const [x, z, h] of [
    [495.21, 333.16, 9.57],
    [493.68, 339.23, 7.73],
    [511.81, 331.82, 8.2],
    [512.38, 339.3, 8.9],
    [512.21, 354.52, 7.6],
    [511.88, 362.22, 8.8],
    [1484.43, 188.81, 8.4],
    [1480.66, 201.34, 7.29],
    [1051.91, 481.83, 9.66],
    [1059.19, 475.48, 11.76],
    [1066.31, 480.22, 10.64],
    [1074.41, 486.12, 9.63],
    [1083.78, 488.51, 10.21],
    [1054.15, 498.32, 11.09],
    [1061.04, 503.88, 10.66],
    [1071.57, 498.52, 11.55],
    [1051.39, 504.55, 7.63],
  ])
    plant(1, x, z, h)
}
