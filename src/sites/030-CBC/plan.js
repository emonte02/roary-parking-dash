// Ground-level enclosures only. The gallery projects into the court, and
// the pointed end of Student Hall cantilevers over the entry from Ryder.
export const academic = [
  [827.8, 355.2],
  [829.65, 368.05],
  [887, 367.1],
  [887.55, 401.55],
  [900.1, 406.2],
  [899.25, 351.45],
  [858.4, 352.1],
]
export const commons = [
  [817.25, 377],
  [812.3, 431.35],
  [835.4, 412.95],
  [830.25, 382.45],
]
export const student = [
  [812.3, 431.35],
  [901.55, 429.8],
  [901.5, 426.05],
  [886.65, 416.35],
  [835.4, 412.95],
]
export const CBC = [academic, commons, student]

// Looking through the cut corner into the two courts.
export const view = [921, 1.85, 420, 900, 7.5, 426.6]

// Local +Z points downhill from the top tread. The two flights have
// closed plinths, with a wider stair beside the stepped seating.
export const stairs = [
  { x: 845.25, z: 388.3, yaw: 0.73, half: 1.96, run: 9.4, count: 30, landing: 2.2, centerRail: true },
  { x: 882.65, z: 398.5, yaw: -1.922, half: 0.96, run: 9.2, count: 30, landing: 1.9, centerRail: false },
]
export const balcony = 5.03

export function stairPoint(s, across, down) {
  const u = Math.cos(s.yaw),
    v = Math.sin(s.yaw)
  return [s.x + u * across + v * down, s.z - v * across + u * down]
}

// Match the ordinary outdoor index away from the two stair runs. The
// retaining walls are closed to the ground. Stop at the landing parapet.
export function cbcFloor(x, z, previous, pad) {
  if (x < 839 || x > 887 || z < 382 || z > 403) return
  for (const s of stairs) {
    const u = Math.cos(s.yaw),
      v = Math.sin(s.yaw)
    const side = Math.abs((x - s.x) * u - (z - s.z) * v),
      down = (x - s.x) * v + (z - s.z) * u
    if (side > s.half + pad || down > s.run + pad || down < -s.landing - pad) continue
    if (down < -s.landing + pad + 0.08 || side > s.half - pad - 0.09) return null
    if (s.centerRail && down > -0.15 - pad && side < pad + 0.04) return null
    const y = balcony * Math.max(0, Math.min(1, 1 - down / s.run))
    return Math.abs(previous - y) <= 0.28 ? y : null
  }
}
