import { box } from './art.js'
import { yardFence } from './yard-fence.js'

// The small light roof north of the nursery is separate from the long
// dark shade house. A shallow arched cover spans the short sides.
function growHouse(root) {
  box(root, 0x95a897, 573.52, 0.99, 762.83, 7.8, 1.98, 6.05)
  for (const side of [-1, 1]) {
    box(root, 0xd2dcd5, 573.52, 2.53, 762.83 + side * 1.525, 7.93, 0.09, 3.22).rotation.x = side * 0.332
    for (let i = -3; i <= 3; i++)
      box(root, 0xadbab9, 573.52 + i * 1.24, 2.585, 762.83 + side * 1.525, 0.05, 0.068, 3.22).rotation.x =
        side * 0.332
  }
  box(root, 0x879d9b, 569.59, 1, 762.88, 0.06, 2, 1.56)
}

export function craftGrounds(root, plant) {
  // The north and south breaks in the sculpture yard face the work
  // aisle. Keep the east return open across the last pair of posts.
  yardFence(root, [
    [265.36, 948.21, 265.78, 1005.36],
    [265.78, 1005.36, 430.5, 1002.34],
    [359.64, 965.32, 362.19, 965.28],
    [365.51, 965.22, 367.1, 965.19],
    [371.15, 965.11, 372.17, 965.09],
    [372.17, 965.09, 372.19, 967.57],
    [372.25, 970.61, 372.43, 982.36],
    [372.72, 990.33, 370.22, 990.39],
    [361.92, 990.56, 352.18, 990.73],
  ])
  for (const [x, z, h] of [
    [275.18, 947.49, 10.8],
    [334.68, 955.49, 14.38],
    [378.6, 971.93, 11.1],
    [386.95, 981.1, 8.94],
    [303.42, 1000.37, 7.85],
    [316.5, 1001.5, 8.5],
    [264.8, 1008.12, 9.44],
    [554.3, 785.65, 7.1],
    [570.98, 832.38, 7.83],
  ])
    plant(1, x, z, h)
  for (const [x, z, h] of [
    [299.97, 968.16, 6.16],
    [299.94, 974.92, 6.85],
    [299.89, 980.16, 6.56],
    [383.3, 966.08, 6.75],
    [379.51, 987.04, 7.18],
    [403.1, 953.73, 7.8],
    [413.3, 953.34, 6.4],
  ])
    plant(0, x, z, h)
  growHouse(root)
  // A dark running surface beside the concrete walk follows the
  // outfield. The short grass crossing lines up with the nursery gates.
  box(root, 0x57514b, 550.53, 0.03, 823.56, 2.61, 0.062, 77.9)
}
