import { rect } from '../../plan-ring.js'

// The studio bar follows University Drive. Its open gallery projects past
// these walls. The long southern bar sits square to the walk toward BT.
export const yaw = 0.0237
export const origin = [985.1, 258]
function studioPoint([x, z]) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [origin[0] + x * c + z * s, origin[1] - x * s + z * c]
}

export const portal = [1029.8, 1035.3]
export const south = [rect(987.1, 308.5, portal[0], 323.35), rect(portal[1], 308.5, 1064.1, 323.35)]

// Keep the shadowed landings under the projecting tile bands accessible.
export const lecture = [
  [985.3, 286.9],
  [1001.3, 285.4],
  [1005.5, 286.5],
  [1005.5, 299.35],
  [1001.4, 301.8],
  [985.3, 300.5],
]
export const gallery = [
  [1029.3, 284.9],
  [1046.5, 286.35],
  [1045.15, 300.25],
  [1040.1, 302.6],
  [1029.6, 303.8],
]
export const PCA = [
  rect(0, 0, 56.8, 14.8).map(studioPoint),
  rect(5.2, 14.8, 54.4, 19.85).map(studioPoint),
  ...south,
  // Follow the outer tile at grade and turn in at each recessed door.
  // The hoods and upper galleries remain clear underneath.
  [
    [985.2, 286.85],
    [1005.32, 284.9],
    [1007.44, 285.65],
    lecture[2],
    lecture[3],
    [1004.65, 299.84],
    [1004.65, 302.41],
    [985.2, 300.54],
  ],
  [
    [1029.18, 284.78],
    [1047.18, 286.32],
    [1046.23, 296.12],
    [1045.55, 296.12],
    gallery[2],
    gallery[3],
    [1029.5, 303.86],
  ],
]

// Look towards the stair and open terraces, leaving space behind the walker.
export const view = [1024.3, 2.6, 305.6, 1006.9, 7.6, 294.8]
