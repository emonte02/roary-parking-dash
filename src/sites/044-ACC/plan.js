import { rect } from '../../plan-ring.js'

// North faces SW 8th. The public door court is east of the two-storey
// clinic. Leave the entire length of the covered gallery open at grade.
export const stair = { x: 1438.85, z: 73.4, radius: 4.18 }
export const island = { x: 1449.4, z: 87.6, radius: 3.22 }
export const link = { x: 1432.4, z: 105, width: 2.8, y: 4.2 }
export const ACC = [
  rect(1374.5, 68.5, 1430.5, 96.55),
  rect(1373.32, 82.1, 1374.58, 91.8),
  Array.from({ length: 32 }, (_, i) => {
    const a = (Math.PI * i) / 16
    return [stair.x + stair.radius * Math.cos(a), stair.z - stair.radius * Math.sin(a)]
  }),
]
export const view = [1459, 2.15, 85, 1431.3, 4.5, 83.6]
