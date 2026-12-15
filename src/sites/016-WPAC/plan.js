import { rect } from '../../plan-ring.js'

// The music building and theatre meet at a 45 degree angle. Both axes
// pass through the open drum and continue down the two rear walks.
export const center = [1297.68, 1011.85]
export const music = (2.75 * Math.PI) / 180
export const theatre = music + Math.PI / 4
export const court = (music + theatre) / 2
export const stage = 0.64
export const radius = 8.65
export const pitch = 3.17
export const galleries = [
  { angle: music, side: 1, start: -67.4, bays: 15, height: 5.21, wall: 1.36 },
  { angle: theatre, side: -1, start: -60.8, bays: 13, height: 5.33, wall: 1.62 },
]

export function sitePoint(angle, x, z) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [center[0] + c * x + s * z, center[1] - s * x + c * z]
}

// Separate flat roof fields from the public footprint. Split the plinth
// behind the colonnades so their open walks continue to the two door banks.
const concert = [
  [9.85, -8.2],
  [12.75, -11.1],
  [50, -11.1],
  [52.8, -8.3],
  [52.8, 7.9],
  [50, 10.6],
  [12.75, 10.6],
  [9.85, 7.8],
]
const rehearsal = [
  [9.55, -25.3],
  [20.3, -36.1],
  [29.6, -36.1],
  [34.6, -31.1],
  [34.6, -21],
  [29.7, -16.2],
  [25.1, -20.8],
  [15.8, -11.4],
  [9.55, -17.6],
]
const playhouse = [
  [-31, -10.65],
  [-12.1, -10.65],
  [-9.7, -8.25],
  [-9.7, 7.8],
  [-12.35, 10.45],
  [-31, 10.65],
]
const backstage = [
  [-53.4, 2.7],
  [-40.7, 2.7],
  [-40.7, 8.1],
  [-23.3, 8.1],
  [-37.1, 22],
  [-40.5, 22],
  [-40.5, 32.6],
  [-53.4, 32.6],
]
const loading = [
  [-40.5, 22],
  [-37, 22],
  [-22.2, 36.8],
  [-22.2, 44.4],
  [-32.5, 44.4],
  [-32.5, 40.4],
  [-36.6, 40.4],
  [-36.6, 36.6],
  [-40.5, 36.6],
]

export const volumes = [
  [music, 16.94, concert],
  [music, 11.43, rehearsal],
  [music, 11.45, rect(52.8, -5.7, 59, 5)],
  [
    music,
    8.27,
    [
      [15.6, -11.1],
      [25.1, -20.8],
      [29.7, -16.2],
      [34.6, -21],
      [34.6, -11.1],
    ],
  ],
  [
    music,
    5.21,
    [
      [1.36, -67.4],
      [13.5, -67.4],
      [13.5, -40.9],
      [41.2, -40.9],
      [41.2, -25.1],
      [58.55, -25.1],
      [58.55, -5.7],
      [52.8, -5.7],
      [52.8, -8.3],
      [50, -11.1],
      [15.6, -11.1],
      [9.55, -17.6],
      [9.55, -16.9],
      [1.36, -19.15],
    ],
  ],
  [
    music,
    5.43,
    [
      [6.9, -17.8],
      [9.55, -17.6],
      [15.8, -11.1],
      [12.75, -11.1],
      [9.85, -8.2],
      [6.9, -10.35],
    ],
  ],
  [
    theatre,
    5.43,
    [
      [-11.3, -19],
      [-7, -17.8],
      [-7, -11.2],
      [-9.7, -8.25],
      [-12.1, -10.65],
      [-16, -10.65],
    ],
  ],
  [music, 4.34, rect(41.2, -35.65, 48.85, -25.1)],
  [
    music,
    5.21,
    [
      [34.4, 10.6],
      [50, 10.6],
      [52.8, 7.9],
      [52.8, 5],
      [58.55, 5],
      [58.55, 12.4],
      [34.4, 12.4],
    ],
  ],
  [theatre, 18.96, rect(-42.35, -10.65, -31, 10.65)],
  [theatre, 8.09, playhouse],
  [
    theatre,
    5.33,
    [
      [-11.3, -60.8],
      [-1.62, -60.8],
      [-1.62, -19.25],
      [-9.6, -17.1],
      [-11.3, -19],
    ],
  ],
  [
    music,
    9.02,
    [
      [-40.7, -8.3],
      [-22, -8.3],
      [-22, 6.8],
      [-23.3, 8.1],
      [-40.7, 8.1],
    ],
  ],
  [
    music,
    5.33,
    [
      [-53.4, -18.8],
      [-30, -18.8],
      [-19, -7.8],
      [-22, -8.3],
      [-40.7, -8.3],
      [-40.7, 2.7],
      [-53.4, 2.7],
    ],
  ],
  [
    music,
    5.11,
    [
      [-22, -8.3],
      [-18.8, -5.3],
      [-18.8, 3.6],
      [-22, 6.8],
    ],
  ],
  [music, 7.77, backstage],
  [music, 5.88, loading],
]

export const WPAC = volumes.map(([angle, , ring]) => ring.map(([x, z]) => sitePoint(angle, x, z)))

// Allow for the westward pan in the vehicle reveal. The same sightline
// brings the pedestrian 22 m from the drum, aimed between the front piers.
export const view = [1286.78, 2.65, 986.45, 1297.68, 5.7, 1011.85]
