import { box, cyl, group, navy, white } from './art.js'
import { equipment } from './field-fabric.js'
import { bench, lamp } from './grounds.js'
import { hub } from './residence-site.js'

// Panther Hall's sand court sits along the west fence of the pool.
// Reuse the athletics fabric so its net is both visible and solid.
function sandCourt(root) {
  const x = 913.44,
    z = 771.66
  box(root, 0xf1e6d0, x, 0.009, z, 11.91, 0.072, 20.25)
  for (const s of [-1, 1]) {
    box(root, navy, x + s * 4.88, 1.28, z, 0.12, 2.56, 0.12)
    box(root, 0x738299, x + s * 4, 0.054, z, 0.06, 0.012, 16.06)
    box(root, 0x738299, x, 0.054, z + s * 8, 8, 0.012, 0.06)
  }
  box(root, white, x, 2.43, z, 9.76, 0.064, 0.05)
  const cloth = equipment()
  cloth.net(x, z)
  cloth.install(root)
}

// Raised circular edges are low enough to step over. The central palms
// are indexed separately, leaving the entire outer path clear at grade.
function palmIsland(root, plant, x, z, r, points) {
  cyl(root, 0xd6caba, x, 0.033, z, r, 0.142)
  cyl(root, 0x80614a, x, 0.078, z, r - 0.19, 0.081)
  for (const [dx, dz, height] of points) plant(0, x + dx, z + dz, height)
  for (let j = 0; j < 15; j++) {
    const a = (j * 2 * Math.PI) / 15
    plant(j % 4 === 0 ? 3 : 2, x + (r - 0.77) * Math.cos(a), z + (r - 0.77) * Math.sin(a), 1.03)
  }
}

function hallTrees(plant) {
  // From University Towers to the round walk and back to the
  // Everglades rotunda. The rows follow each diagonal independently.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = 968.7 + 5.75 * j
      plant(0, x + side * 2.86, 805.1 - (x - hub[0]) * 1.081 + side * 2.66, 9.7 + 0.7 * Math.sin(j + side))
    }
    for (let j = 0; j < 7; j++) {
      const x = 969.5 + 5.93 * j
      plant(0, x - side * 2.55, 805.1 + (x - hub[0]) * 0.933 + side * 2.75, 9.5 + 0.84 * Math.cos(j + side))
    }
  }
  for (const x of [918.2, 927.65, 937.3, 947.27, 952.9, 967.51, 977.27, 986.24, 995.46, 1005.39])
    plant(0, x, x > 960 ? 856 : 860.15, 9.5 + Math.sin(x))
  for (const [x, z] of [
    [946.1, 800.1],
    [947.5, 798.5],
    [952.8, 793.5],
    [955.3, 792.4],
    [960.2, 805.5],
    [966.2, 770.55],
    [968.3, 771.23],
    [903.4, 786.1],
    [918.2, 785.14],
    [906.12, 799.15],
    [1012.3, 812.25],
    [1011.88, 825.5],
    [1011.67, 840.62],
    [1014.67, 885.25],
    [1024.7, 881.64],
    [895.15, 881.39],
    [881.18, 900.01],
  ])
    plant(0, x, z, z > 791 && z < 801 ? 5.28 : 8.4 + Math.sin(x))
  // Deep shade on the west lawn. Keep the middle of the east lawn
  // open for the view toward the lettering and upper stair windows.
  for (const [x, z, h] of [
    [911.3, 793.17, 8.24],
    [917.48, 795.25, 8.65],
    [923.31, 810.69, 7.96],
    [932.57, 813.91, 9.11],
    [941.55, 829.1, 9.35],
    [951.86, 813.01, 8.43],
    [954.17, 834.55, 8.79],
    [917.68, 824.87, 7.77],
    [912.64, 843.06, 9.17],
    [926.13, 838.31, 8.08],
    [947.28, 843.67, 7.65],
    [976.94, 800.18, 8.88],
    [988.33, 799.67, 9.06],
    [1000.23, 795.79, 8.58],
    [985.5, 812.48, 9.36],
    [972.53, 811.03, 7.37],
    [1007.38, 800.54, 7.45],
    [1042.7, 814.25, 7.92],
    [1051.67, 833.73, 8.7],
    [1047.06, 838.68, 7.87],
    [1051.18, 863.45, 7.3],
    [1039.52, 894.76, 6.55],
    [1046.15, 899.12, 6.41],
    [909.44, 891.66, 8.2],
    [920.62, 889.12, 9.27],
    [934.59, 894.61, 9.22],
    [945.55, 891.02, 7.87],
    [966.06, 891.52, 7.86],
    [978.51, 888.09, 7.16],
  ])
    plant(1, x, z, h)
}

function parkingGroves(plant) {
  for (const [x, z, h] of [
    [883, 703.5, 6.24],
    [882.34, 718.31, 5.45],
    [882.1, 738.34, 5.2],
    [903.4, 700.81, 9.17],
    [902.2, 708.98, 9.57],
    [902.7, 718.88, 9.5],
    [903.72, 729.71, 8.42],
    [906.63, 738.3, 9.12],
    [923.11, 737.19, 6.12],
    [927.09, 715.78, 7.34],
    [974.32, 695.96, 8.13],
    [965.85, 695.09, 8.5],
    [960.66, 694.04, 7.22],
    [971.42, 737.47, 6.61],
    [980.35, 738.2, 7.1],
  ])
    plant(1, x, z, h)
  for (const x of [933.42, 945.1, 955.3, 961.41, 968.24]) plant(0, x, 713.25, 7.82 + Math.sin(x))
  for (const [x, z] of [
    [895.3, 738.7],
    [895.3, 699.62],
    [923.98, 695.22],
    [985.78, 719.71],
    [866.51, 909.37],
    [866.26, 915.04],
    [854.06, 914.62],
    [878.8, 916.6],
  ]) {
    plant(0, x, z, 9.28)
    for (let j = -1; j <= 1; j++) plant(2, x + 0.77 * j, z + 0.15, 1.13)
  }
}

export function residenceGrounds(root, plant) {
  sandCourt(root)
  palmIsland(root, plant, ...hub, 4.53, [
    [-1.03, -0.27, 10.18],
    [0.71, -1.22, 8.82],
  ])
  palmIsland(root, plant, 867.24, 888.37, 4.42, [
    [0.04, 0, 10.74],
    [-1.47, -1.72, 8.15],
  ])
  palmIsland(root, plant, 1021.26, 893.83, 4.39, [
    [-1.42, -0.73, 9.26],
    [0.78, 1, 8.87],
  ])
  parkingGroves(plant)
  hallTrees(plant)
  for (const [x, z, yaw] of [
    [965.61, 773.94, -Math.PI / 2],
    [937.43, 807.68, 0],
    [982.27, 802.18, 0],
    [909.16, 825.22, Math.PI / 2],
  ]) {
    const seat = group(root, x, 0, z)
    seat.rotation.y = yaw
    bench(seat)
  }
  for (const [x, z] of [
    [964.49, 780.65],
    [969.24, 807.54],
    [951.09, 810.06],
    [1006.21, 839.7],
    [904.75, 819.64],
    [883.13, 740.62],
    [956.92, 736.41],
  ])
    lamp(root, x, z)
}
