// East is +X, south is +Z. The pavilion looks southeast across the quad.
// u runs northeast along the frontage, v runs out toward the path junction.
export function gate(u, v) {
  return [948.45 + (u + v) * Math.SQRT1_2, 794.75 + (v - u) * Math.SQRT1_2]
}

export const join = { point: [952.75, 799.05], width: 3.2, heading: 135 }
export const apron = [
  gate(-1.6, -1.65),
  gate(-1.6, 4.3 * Math.SQRT2),
  gate(1.6, 4.3 * Math.SQRT2),
  gate(1.6, -1.65),
]

// The two arcs share their centre well beyond the east side of the water.
// Break the inner sweep at the narrow neck to the shallow steps.
function arc(radius, start, end) {
  return Array.from({ length: 9 }, (_, i) => {
    const a = ((start + ((end - start) * i) / 8) * Math.PI) / 180
    return [958.32 - radius * Math.cos(a), 803.42 - radius * Math.sin(a)]
  })
}

export const poolWater = [
  ...arc(43.65, 50, 70),
  ...arc(31.25, 70, 48.65),
  [939.4, 782.2],
  [936.2, 785.45],
  [929.65, 779.8],
  [934.48, 775.13],
]

// Only masonry goes on the map. The check-in passage, the recessed bay on
// its southwest side and the curved shade arcade are open at ground level.
export const west = [
  gate(-1.15, -4.65),
  gate(-1.15, -1.45),
  gate(-4.6, -0.85),
  gate(-7.25, 0),
  gate(-9.8, 1.2),
  gate(-13.3, -3.6),
  gate(-10.1, -5.55),
  gate(-5.95, -7.04),
  gate(-5, -3.9),
  gate(-4.55, -2.22),
  gate(-2.55, -2.7),
  gate(-2.55, -4.65),
]
export const east = [
  gate(1.45, -4.65),
  gate(3.48, -4.65),
  gate(4.2, -9.05),
  gate(10.15, -7.02),
  gate(11.16, -8.83),
  gate(15.28, -6.23),
  gate(9.9, 1.3),
  gate(7.25, 0),
  gate(4.6, -0.85),
  gate(1.45, -1.45),
]
export const poolPlan = [west, east]

// The dogleg on the west leaves the adjacent sand court outside the gate.
export const fence = [
  west[5],
  [927.4, 802.2],
  [920.1, 801.7],
  [921, 795.6],
  [923.2, 789.45],
  [925.1, 785.3],
  [922.25, 783.7],
  [926.55, 777.45],
  [920.8, 772.25],
  [924.9, 768.2],
  [929.25, 764.65],
  [934.4, 761.45],
  [939.65, 758.78],
  [945.25, 756.85],
  [948.4, 764.95],
  [950.7, 771.55],
  [952.72, 777.6],
  east[5],
]

export const deck = [...fence, ...east.slice(6), ...west.slice(1, 5)]
