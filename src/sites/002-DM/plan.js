const reflect = (ring, axis, center) =>
  ring
    .map((p) => {
      const q = [...p]
      q[axis] = 2 * center - p[axis]
      return q
    })
    .reverse()

// DM has a mirrored pair of classroom blocks and two lower lecture wings.
// The setback changes at each chamfer. The middle stays open under a skylight.
const north = [
  [1074, 569.8],
  [1074, 581.5],
  [1081.5, 589.3],
  [1086.4, 589.3],
  [1086.4, 585.6],
  [1088.5, 585.6],
  [1088.5, 592],
  [1097.5, 592],
  [1097.5, 585.6],
  [1099.7, 585.6],
  [1099.7, 589.3],
  [1104.5, 589.3],
  [1112, 581.5],
  [1112, 569.8],
  [1108.4, 569.8],
  [1108.4, 566.3],
  [1077.6, 566.3],
  [1077.6, 569.8],
]
const east = [
  [1103.3, 593],
  [1103.3, 604.6],
  [1112, 605.8],
  [1117.6, 608.4],
  [1126.5, 602.9],
  [1126.5, 594.6],
  [1119.8, 587.3],
  [1112, 591.8],
]
export const DM = [north, reflect(north, 1, 598.85), east, reflect(east, 0, 1093)]
export const maisonColumns = [1072, 1080.3, 1088.7, 1097.3, 1105.7, 1114].flatMap((x, j) =>
  (j === 0 || j === 5 ? [560.3, 568.5, 577, 585.6] : [560.3]).flatMap((z) => [
    [x, z],
    [x, 1197.7 - z],
  ]),
)

export const view = [1128, 2.2, 653, 1101, 7.2, 631]
