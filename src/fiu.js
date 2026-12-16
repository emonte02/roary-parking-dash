import { Shape, ShapeGeometry, Vector2 } from 'three'

// FIU primary acronym, fitted to the two supplied light/dark references.
// Draw the gold silhouettes first so the border also follows the inside
// of the U and the recesses of the F. All coordinates share one view box.
const markWidth = 283
const markHeight = 131
const markGold = '#C8A15A'
const markNavy = '#091D3E'
const outer = [
  [
    [0, 0],
    [104, 0],
    [104, 43],
    [70, 43],
    [70, 35],
    [48, 35],
    [48, 51],
    [94, 51],
    [94, 84],
    [48, 84],
    [48, 96],
    [57, 96],
    [57, 131],
    [0, 131],
    [0, 96],
    [9, 96],
    [9, 35],
    [0, 35],
  ],
  [
    [109, 0],
    [166, 0],
    [166, 35],
    [157, 35],
    [157, 96],
    [166, 96],
    [166, 131],
    [109, 131],
    [109, 96],
    [118, 96],
    [118, 35],
    [109, 35],
  ],
  [
    [171, 0],
    [224, 0],
    [224, 35],
    [219, 35],
    [219, 96],
    [235, 96],
    [235, 35],
    [230, 35],
    [230, 0],
    [283, 0],
    [283, 35],
    [274, 35],
    [274, 105],
    [249, 131],
    [204, 131],
    [179, 105],
    [179, 35],
    [171, 35],
  ],
]
const inner = [
  [
    [4, 4],
    [100, 4],
    [100, 39],
    [74, 39],
    [74, 31],
    [44, 31],
    [44, 55],
    [90, 55],
    [90, 80],
    [44, 80],
    [44, 100],
    [53, 100],
    [53, 127],
    [4, 127],
    [4, 100],
    [13, 100],
    [13, 31],
    [4, 31],
  ],
  [
    [113, 4],
    [162, 4],
    [162, 31],
    [153, 31],
    [153, 100],
    [162, 100],
    [162, 127],
    [113, 127],
    [113, 100],
    [122, 100],
    [122, 31],
    [113, 31],
  ],
  [
    [175, 4],
    [220, 4],
    [220, 31],
    [215, 31],
    [215, 98],
    [217, 100],
    [237, 100],
    [239, 98],
    [239, 31],
    [234, 31],
    [234, 4],
    [279, 4],
    [279, 31],
    [270, 31],
    [270, 103],
    [247, 127],
    [206, 127],
    [183, 103],
    [183, 31],
    [175, 31],
  ],
]

// Fit a centred mark inside a panel or texture atlas cell without stretching.
export function drawFiu(ctx, x, y, width, height, dark = false) {
  const scale = Math.min(width / markWidth, height / markHeight)
  const left = x - (markWidth * scale) / 2,
    top = y - (markHeight * scale) / 2
  const previous = ctx.fillStyle
  for (const shapes of [outer, inner]) {
    ctx.fillStyle = shapes === outer ? markGold : dark ? '#ffffff' : markNavy
    ctx.beginPath()
    for (const points of shapes) {
      ctx.moveTo(left + points[0][0] * scale, top + points[0][1] * scale)
      for (const [u, v] of points.slice(1)) ctx.lineTo(left + u * scale, top + v * scale)
    }
    ctx.fill()
  }
  ctx.fillStyle = previous
}

// Architectural lettering uses the same contours. WRC mounts one letter per bay.
export function fiuShapes(height, dark, letter) {
  const scale = height / markHeight
  const center = letter === undefined ? markWidth / 2 : [52, 137.5, 227][letter]
  return [outer, inner].map((layer, i) => {
    const paths = letter === undefined ? layer : [layer[letter]]
    const geometry = new ShapeGeometry(
      paths.map(
        (points) =>
          new Shape(points.map(([x, y]) => new Vector2((x - center) * scale, (markHeight / 2 - y) * scale))),
      ),
    )
    return { geometry, color: parseInt((i === 0 ? markGold : dark ? '#ffffff' : markNavy).slice(1), 16) }
  })
}
