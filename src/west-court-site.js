import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

export const westCourtArrivals = { W03: [329, 865, Math.PI / 2] }

export const westCourtReserves = [
  [259, 871, 131, 78],
  [386, 882, 27, 66],
  [339, 684, 26, 12],
]

// Keep asphalt up to both covered loading edges without allowing
// cars into posts. The smaller aprons meet the closed door sills.
export const westCourtAprons = [
  rect(272.58, 901.95, 281.3, 904.5),
  [
    [280.41, 905.98],
    [280.41, 907.18],
    [346.04, 905.4],
    [346.04, 904.1],
  ],
  [
    [263.13, 915.53],
    [263.13, 916.9],
    [346.58, 917.33],
    [346.58, 915.31],
  ],
  rect(276.68, 915.7, 278.35, 925.81),
  rect(315.61, 915.7, 317.32, 925.05),
  [
    [278, 943.3],
    [278, 944.56],
    [336.39, 943.46],
    [345.72, 939.15],
    [347, 936.63],
    [345.2, 936.36],
    [335.98, 941.81],
  ],
  rect(354.02, 941.14, 371.06, 947.18),
  rect(384.76, 941.11, 411, 946.49),
  rect(338.71, 685.56, 349.3, 694.44),
  rect(336.38, 687.85, 340.3, 694.51),
  rect(349.28, 691.53, 360.49, 694.42),
].map((ring) => [ring])

export const westCourtWalks = [
  // The east spur bends back to the existing Lot 7 crossing.
  ribbon(1.92, [
    [336.42, 875.15],
    [365.12, 877.1],
    [385.36, 878.52],
    [389.98, 874.85],
  ]),
  rect(387.25, 873.69, 389.91, 876.63),
  ribbon(1.82, [
    [346.53, 888.05],
    [346.93, 906.87],
    [345.11, 910.03],
  ]),
  rect(337.8, 684.95, 361.29, 686.51),
]

export const westCourtWalls = [
  [274.6, 891.14, 345.05, 889.24, 0, 3.31, 96],
  [274.83, 899.31, 345.24, 897.4, 0, 3.31, 96],
  [262.2, 928.68, 345.4, 926.88, 0, 3.32, 96],
  [269.7, 936.89, 343.92, 935.27, 0, 3.32, 96],
]

// On the northbound turn the low camera can pass behind the small
// buildings on the south curb. Ease it above their roofline while
// the boom reaches across the curb. The high view is already clear.
export function courtDriveHeight(x, z, yaw, distance, height) {
  if (z < 920 || z > 942 || x < 336 || x > 431 || height >= 10) return height
  const dz = -Math.cos(yaw)
  if (dz <= 0 || z + distance * dz < 940) return height
  const ease = (t) => {
    const a = Math.max(0, Math.min(1, t))
    return a * a * (3 - 2 * a)
  }
  const reach = distance * dz
  let lift = 0
  for (const [west, east, front] of [
    [356.5, 367.4, 944],
    [386.1, 409.9, 942.9],
  ]) {
    const gap = front - z
    const cross = x - Math.sin(yaw) * Math.min(distance, gap / dz)
    const amount = ease((reach - gap + 4) / 4) * ease(1 - Math.max(west - cross, cross - east) / 5)
    lift = Math.max(lift, amount * (1 + (2.35 * reach) / Math.max(gap, 2.4) - height))
  }
  return height + lift
}
