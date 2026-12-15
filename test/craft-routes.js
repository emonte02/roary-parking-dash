// Match the center of the registered lane between the glasshouse and
// sculpture. Sweep both bends continuously instead of cutting the corner.
export function serviceTurn(x, south) {
  const z = south ? 995.65 : 960.29
  const points = [[x, 978]]
  for (let i = 0; i <= 12; i++) {
    const a = (i * Math.PI) / 24
    points.push([x + 5.15 * (1 - Math.cos(a)), z + (south ? -1 : 1) * 5.15 * (1 - Math.sin(a))])
  }
  return points.concat(
    south
      ? [
          [320, 995.43],
          [347.7, 994.79],
          [367.3, 994.2],
          [392.7, 993.84],
          [424, 993.07],
        ]
      : [
          [322, 960.3],
          [354, 960.3],
          [388, 959.83],
          [422, 959.55],
        ],
  )
}

// There is no cross-lot opening through the fence at the glasshouse.
// Follow the grass verge to the Lot 7 return, then use the service lane.
export const aroundYard = [
  [272, 1008.12],
  [432, 1007.2],
  [432, 999.08],
  [425, 993.61],
  [369, 994.24],
  [318.6, 995.43],
  [272, 995.4],
]
