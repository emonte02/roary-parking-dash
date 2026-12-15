import { north, south, span } from './plan.js'

const aluminum = 0xc4cbca,
  rail = 0x858f8c,
  shadow = 0x39433f

// Coordinates on each end are across the face, above grade and out from
// the wall. Mirror both local axes at the north end to keep front winding.
export function endFrame({ vertex, quad }, center, sign, bow) {
  const end = sign < 0 ? north : south
  function point([x, y, depth], color, u = 0.25, v = 8) {
    return vertex(center + sign * x, y, end + sign * depth, u, v, color)
  }
  function plate(a, b, c, d, color) {
    quad(point(a, color), point(b, color), point(c, color), point(d, color))
  }
  function panel(left, right, low, top, depth, color, light = color, pattern = 8, height = 0) {
    quad(
      point([left, low, depth], color, 0, pattern),
      point([right, low, depth], color, 1, pattern),
      point([right, top, depth], light, 1, pattern + height),
      point([left, top, depth], light, 0, pattern + height),
    )
  }

  // Fold the edge of a projecting rail back against the wall. The left
  // and right faces wind in opposite directions.
  function returns(left, right, bottom, top, depth) {
    for (const x of [left, right]) {
      const a = [x, bottom, 0],
        b = [x, top, 0],
        c = [x, top, depth],
        d = [x, bottom, depth]
      if (x === right) plate(a, b, c, d, rail)
      else plate(d, c, b, a, rail)
    }
  }

  // End bows, tension bars and low kick rail.
  for (let i = 1; i < bow.length; i++) {
    const [x, y] = bow[i - 1],
      [u, v] = bow[i]
    plate([x, y - 0.095, 0.014], [u, v - 0.095, 0.014], [u, v, 0.014], [x, y, 0.014], aluminum)
  }
  panel(-span / 2, span / 2, -0.07, 0.17, 0.035, rail)
  panel(-span / 2, span / 2, 2.45, 2.53, 0.035, aluminum)

  // Narrow returns in front of the fluted leaves keep the tracks, central
  // overlap and handles legible from the shallow approach along the apron.
  panel(-1.56, 1.56, 0, 2.5, 0.05, shadow)
  for (const s of [-1, 1]) {
    const edge = 1.51 * s
    panel(edge - 0.055, edge + 0.055, 0, 4.47, 0.13, rail, aluminum)
    returns(edge - 0.055, edge + 0.055, 0, 4.47, 0.13)
    const x = 0.743 * s
    panel(x - 0.7, x + 0.7, 0.12, 2.41, 0.068, 0x526761, 0xb0c7c9, 130, 59)
    for (const h of [0.12, 0.93, 2.34]) panel(x - 0.7, x + 0.7, h, h + 0.068, 0.088, aluminum)
    const grip = s * 0.142
    panel(grip - 0.03, grip + 0.03, 0.98, 1.3, 0.122, shadow)
    returns(grip - 0.03, grip + 0.03, 0.98, 1.3, 0.122)
  }
  panel(-0.038, 0.038, 0.11, 2.42, 0.1, aluminum)
  panel(-2.95, 2.95, 2.45, 2.57, 0.18, rail, aluminum)
  returns(-2.95, 2.95, 2.45, 2.57, 0.18)
  plate([-2.95, 2.45, 0], [2.95, 2.45, 0], [2.95, 2.45, 0.18], [-2.95, 2.45, 0.18], shadow)
  plate([-2.95, 2.57, 0.18], [2.95, 2.57, 0.18], [2.95, 2.57, 0], [-2.95, 2.57, 0], aluminum)
  plate([-1.64, 0.08, 0.53], [1.64, 0.08, 0.53], [1.64, 0.08, 0], [-1.64, 0.08, 0], 0xc8c4b8)
  panel(-1.64, 1.64, -0.07, 0.08, 0.53, rail)
  returns(-1.64, 1.64, -0.07, 0.08, 0.53)

  // Laser returns resolve a small raised projection over each pair. The
  // north caps slope away from the wall. The south ones are nearly flat.
  const lip = sign < 0 ? 3.86 : 4.02,
    back = sign < 0 ? 4.1 : 4.05
  panel(-0.86, 0.86, 2.66, 2.86, 0.012, 0xb6c1c0, 0x616e69)
  plate([-0.83, lip, 0.82], [0.83, lip, 0.82], [0.83, back, 0], [-0.83, back, 0], aluminum)
  plate([-0.8, 2.81, 0], [0.8, 2.81, 0], [0.8, 2.99, 0.75], [-0.8, 2.99, 0.75], rail)
  for (const s of [1, -1]) {
    const x = s * 0.8
    const a = [x, 2.81, 0],
      b = [x, back, 0],
      c = [x, lip, 0.75],
      d = [x, 2.99, 0.75]
    if (s > 0) plate(a, b, c, d, rail)
    else plate(d, c, b, a, rail)
  }
  panel(-0.8, 0.8, 2.99, lip, 0.75, rail)
  panel(-0.72, 0.72, 3.06, lip - 0.08, 0.76, 0x425052, 0x899795, 193, 61)
  panel(-0.83, 0.83, lip - 0.07, lip, 0.82, aluminum)
}
