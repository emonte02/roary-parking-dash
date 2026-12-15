// Metres from the centre of the glazed court. North and south turn about
// this point. The lecture wings and the outside stairs have different plans.
export const cx = 1093.1,
  cz = 598.9
const world = (ring, sign = 1) => ring.map(([x, z]) => [cx + sign * x, cz + sign * z])

// Each classroom has two recessed end portals, two side doors and a chamfer
// on each approach from the court. The upper cantilevers don't block grade.
const half = [
  [4.5, 7],
  [4.5, 13.2],
  [6.6, 13.2],
  [6.6, 9.55],
  [11.4, 9.55],
  [19, 17.15],
  [19, 19.35],
  [17.75, 19.35],
  [17.75, 21.65],
  [19, 21.65],
  [19, 29],
  [15.4, 29],
  [15.4, 32.5],
  [4.25, 32.5],
  [4.25, 30.45],
  [1.95, 30.45],
  [1.95, 32.5],
]
const classroom = [...half, ...half.map(([x, z]) => [-x, z]).reverse()]
const hall = [
  [10.35, -5.8],
  [19, -6.95],
  [26.7, -11.65],
  [33.5, -4.4],
  [33.5, 4.4],
  [25, 9.6],
  [19, 6.95],
  [10.35, 5.8],
]
// The east canopy covers a setback facing the mall. The additional, low
// faceted block beyond the west hall is visible from the parking approach.
const east = [...hall.slice(0, 4), [33.5, -3.55], [29, -3.55], [29, 3.55], [33.5, 3.55], ...hall.slice(4)]
const west = [
  [-10.35, 5.8],
  [-19, 6.95],
  [-25, 9.6],
  [-27.6, 10],
  [-31.6, 6.15],
  [-33.5, 4.3],
  [-33.5, -4.25],
  [-31.5, -6.35],
  [-26.5, -10.9],
  [-19, -6.95],
  [-10.35, -5.8],
]
const annex = [
  [-33.5, -4.25],
  [-35.65, -10.05],
  [-41.55, -4.1],
  [-41.55, 3.7],
  [-35.65, 9.75],
  [-33.5, 4.3],
]

export const DM = [world(classroom, -1), world(classroom), world(east), world(west), world(annex).reverse()]
export const hallRoof = world(hall)
export const maisonColumns = [-21, -12.6, -4.2, 4.2, 12.6, 21].flatMap((x) =>
  (Math.abs(x) === 21 ? [13.25, 21.65, 30.05, 38.45] : [38.45]).flatMap((z) => [
    [cx + x, cz - z],
    [cx + x, cz + z],
  ]),
)
export const view = [1128, 2.2, 653, 1101, 7.2, 631]
