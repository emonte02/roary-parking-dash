import { cscPoint, site } from '../../csc-site.js'
import { rect } from '../../plan-ring.js'

// The surveyed perimeter includes the roof over the loading apron. Keep
// the setbacks in the same rotated frame as the court and parking rows.
const rim = site.shops
export const west = 6.84,
  middle = 5.54,
  east = 6.82,
  link = 4.19
export const court = rim[9][1]
export const loading = [
  { left: rim[3][0], right: rim[14][0], edge: rim[3][1], wall: rim[1][1], height: west, bays: 4 },
  { left: rim[14][0], right: rim[4][0], edge: rim[4][1], wall: -50.1, height: middle, bays: 4 },
  { left: rim[5][0], right: rim[6][0], edge: -51.75, wall: -51.3, height: middle, bays: 3 },
  { left: rim[7][0], right: rim[8][0], edge: -47.7, wall: -45.55, height: east, bays: 5 },
]
const [a, b, c, d] = loading
export const fields = [
  [west, [...rim.slice(0, 4), [a.right, a.edge], rim[15]]],
  [
    middle,
    [[b.left, b.edge], [b.right, b.edge], [c.left, c.edge], [c.right, c.edge], [c.right, court], rim[14]],
  ],
  [east, rect(d.left, d.edge, d.right, court)],
]

// The two sheltered thresholds face the court and close at the back of
// shallow reveals. Follow the south wall from east to west.
export const doors = [
  { x: 25.7, width: 3.3, depth: 0.38 },
  { x: 15.75, width: 2.2, depth: 0.32 },
]
export const walls = [
  rim[0],
  rim[1],
  [a.right, a.wall],
  ...loading.slice(1).flatMap(({ left, right, wall }) => [
    [left, wall],
    [right, wall],
  ]),
  rim[9],
  ...doors.flatMap(({ x, width, depth }) => {
    const r = x + width / 2,
      l = x - width / 2
    return [
      [r, court],
      [r, court - depth],
      [l, court - depth],
      [l, court],
    ]
  }),
  rim[14],
  rim[15],
]
export const annex = rect(...rim[13], ...rim[11])
// The eastern awning faces the accessible bay, outside the first arch.
export const shopEntries = [-41.87, -20.1]
const world = ([x, z]) => cscPoint(x, z)
// Only masonry at grade. The walking index adds individual columns,
// fence, bollards and equipment from the placed meshes.
export const CSCS = [walls, annex].map((ring) => ring.map(world))

function eye(x, y, z) {
  const [u, v] = cscPoint(x, z)
  return [u, y, v]
}
// Frame the western hood from the Lot 26 aisle, clear of the arrival car.
export const view = [...eye(-37.7, 2.42, 2.44), ...eye(-41.87, 3.18, -9.35)]
