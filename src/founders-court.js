import { courtStone } from './materials.js'
import { group, box, combine } from './art.js'
import { mass } from './core-art.js'
import { beds, islands, radial, terraces } from './court-site.js'
import { buildFountain } from './fountain.js'
import { bench, lamp } from './grounds.js'

function strip(root, path, color, y, depth, height) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    box(
      root,
      color,
      (x + u) / 2,
      y,
      (z + v) / 2,
      Math.hypot(u - x, v - z) + 0.012,
      height,
      depth,
    ).rotation.y = Math.atan2(z - v, u - x)
  }
}

function amphitheater(root, plant) {
  const stone = group(root)
  mass(
    stone,
    [
      [1127, 594],
      [1134, 590.7],
      [1138, 590.7],
      [1143, 595],
      [1143, 607],
      [1138, 611.3],
      [1134, 611.3],
      [1127, 608],
    ],
    -0.06,
    0.023,
    0xcbbcaf,
  )
  for (const { ring, y, nose } of terraces) {
    mass(stone, ring, 0.003, y, 0xd4c8b7)
    strip(stone, nose, 0x948472, y - 0.09, 0.06, 0.16)
    strip(stone, nose, 0xe7b448, y, 0.116, 0.022)
  }
  for (const side of [-1, 1]) {
    const rear = [
      [1138.5, 601 + side * 12.6],
      [1138.5, 601 + side * 10.25],
      [1143, 601 + side * 5.4],
      [1143, 601],
    ]
    strip(root, rear, 0x9d7761, 0.61, 0.41, 1.24)
    strip(stone, rear, 0xd4bc9e, 1.22, 0.5, 0.1)
    for (let i = 0; i < 8; i++) {
      plant(2, 1144.2, 601 + side * (i + 0.5) * 1.52, 1.86)
      if (i < 4) plant(3, 1140.3 + i, 601 + side * (11.3 - i * 0.81), 1.42)
    }
    const border = [
      [1128.3, 601 + side * 7],
      [1130.1, 601 + side * 7.75],
      [1134, 601 + side * 10],
      [1134, 601 + side * 12.9],
    ]
    strip(root, border, 0xa27461, 0.255, 0.32, 0.57)
    strip(root, border, 0xdbc4ac, 0.56, 0.38, 0.085)
    for (let j = 0; j < 4; j++) {
      plant(2, 1129.2 + j * 1.16, 601 + side * (8.8 + j * 0.74), 1.45)
      plant(j % 3 ? 2 : 3, 1129.2 + j * 1.16, 601 + side * 12.2, 1.66)
    }
    plant(1, 1130.3, 601 + side * 10.2, 7.7)
    plant(0, 1147.2, 601 + side * 9.3, 9.4)
    plant(1, 1148.4, 601 + side * 4.1, 8.4 + side * 0.9)
  }
  combine(stone, courtStone)
}

function courtGarden(root, plant) {
  const walls = group(root)
  for (const [i, ring] of islands.entries()) {
    mass(walls, ring, -0.06, 0.5, 0xa97364)
    mass(walls, ring, 0.5, 0.56, 0xdbc4ac)
    const [a, b] = beds[i]
    const n = Math.ceil((b - a) / 5)
    for (let k = 0; k < n; k++) {
      const angle = a + ((b - a) * (k + 0.5)) / n
      plant(k % 4 === 0 ? 3 : 2, ...radial(13.35, angle), 1.15 + 0.11 * Math.sin(k), 0.54)
      plant(k % 3 === 0 ? 2 : 3, ...radial(14.2, angle), 1.33 + 0.17 * Math.cos(k), 0.54)
    }
  }
  combine(walls, courtStone)
  for (const angle of [-108, -71, 30, 48, 69, 85, 131, 150])
    plant(0, ...radial(13.8, angle), (angle < 0 ? 3.6 : 5.4) + 0.57 * Math.sin(angle))
  for (const angle of [-155, -39, 21, 153]) plant(1, ...radial(16.8, angle), 8.4 + 0.8 * Math.sin(angle))
  // The GL frontage already supplies the tall row along the north walk.
  for (const [x, z, h] of [
    [1135, 568, 11],
    [1147, 572, 10],
    [1160, 573, 10],
    [1168, 570, 9.6],
    [1173, 578, 9],
    [1157, 596, 8.2],
    [1167, 604, 10.4],
    [1212, 586, 9.1],
    [1215, 602, 11],
    [1223, 611, 9.5],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [1138, 575],
    [1143, 565],
    [1163, 564],
    [1185, 571],
    [1165, 611],
    [1170, 607],
    [1174, 611],
    [1179, 611],
    [1210, 611],
    [1216, 611],
  ]) {
    plant(0, x, z, 8.1 + Math.cos(x) * 1.3)
    for (let i = -2; i <= 2; i++) plant(i % 3 ? 2 : 3, x + i * 0.88, z, 1.24 + 0.22 * Math.sin(x + i))
  }
  for (const angle of [56, 153, -86]) {
    const [x, z] = radial(11.82, angle)
    const seat = group(root, x, 0, z)
    seat.rotation.y = -Math.PI / 2 - (angle * Math.PI) / 180
    bench(seat)
  }
  for (const [x, z] of [
    [1150, 588.7],
    [1173.4, 588.5],
    [1197.1, 581.6],
    [1206.4, 601],
    [1179, 607],
  ])
    lamp(root, x, z)
}

// Two rectangular planted margins flank the PC–GC crossing. The west
// paths stay flush with the plaza as the tall canopy continues south.
function crosswalkGarden(root, plant) {
  for (const [x, z, w, d] of [
    [1229.9, 623.7, 11.8, 3.3],
    [1229.6, 639.3, 10.9, 4.6],
  ]) {
    box(root, 0x765f49, x, 0.045, z, w, 0.125, d)
    for (const side of [-1, 1]) {
      box(root, 0xcfc3af, x, 0.17, z + (side * d) / 2, w + 0.17, 0.39, 0.17)
      box(root, 0xcfc3af, x + (side * w) / 2, 0.17, z, 0.17, 0.39, d - 0.15)
    }
    for (let i = -4; i <= 4; i++) {
      plant(i % 4 ? 2 : 3, x + i * 1.14, z - 0.55, 1.37 + 0.22 * Math.sin(i))
      plant(2, x + i * 1.23, z + 0.48, 1.64 + 0.17 * Math.cos(i))
    }
  }
  for (const [x, z, h] of [
    [1218.3, 617.6, 10.4],
    [1228.4, 622.75, 9.7],
    [1232.2, 639.4, 8.9],
    [1235.4, 655, 10.7],
    [1234.5, 666.7, 8.6],
  ])
    plant(1, x, z, h)
  lamp(root, 1224.7, 626.28)
}

export function foundersCourt(root, plant) {
  amphitheater(root, plant)
  courtGarden(root, plant)
  crosswalkGarden(root, plant)
  return buildFountain(root)
}
