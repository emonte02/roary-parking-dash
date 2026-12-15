import { edgePaths } from './campus-edge-site.js'
import { westCourtWalks } from './west-court-site.js'
import { yardPaths } from './yards-site.js'
import { craftPaths } from './crafts-site.js'
import { stationPaths } from './stations-site.js'
import { arcadePaths } from './arcade-site.js'
import { utilityPaths, canal } from './utilities-site.js'
import { supportPaths } from './support-site.js'
import { neighborPaths } from './neighbors-site.js'
import { apartmentPaths } from './apartments-site.js'
import { housingPaths } from './housing-site.js'
import { poolWater } from './sites/019P-19P/plan.js'
import { residencePaths } from './residence-site.js'
import { northPaths as recreationWalks } from './sites/034A-34A/plan.js'
import { diamondPaths } from './diamond-site.js'
import { fieldPaths } from './field-site.js'
import { arenaPaths } from './arena-site.js'
import { southPaths } from './south-site.js'
import { westPaths } from './west-site.js'
import { artsPaths, isMuseumLake, museumShore, isChapelLake, chapelShore } from './arts-site.js'
import { curbWalks, dropOffApron, medicalPaths, servicePaths } from './medical-site.js'
import { businessPaths } from './business-site.js'
import { northPaths, isLibraryLake, roundBends } from './north-site.js'
import { walks as tenWalks } from './sites/010-BT/plan.js'
import { studioPaths } from './studio-site.js'
import { aprons } from './sites/004A-CU1/plan.js'
// Founders Court, registered between DM's east lecture hall, PC and GL.
// Radii include the outer seat lip for collision. Angles run east to south.
import walks from '../data/walks.json' with { type: 'json' }
import original from '../data/water.json' with { type: 'json' }
import { rect } from './plan-ring.js'

export const fountain = { name: 'The Fountain', x: 1190.8, z: 595, radius: 7.86 }
export const fountainView = [1180, 2, 582.5, fountain.x, 2, fountain.z]
export function radial(radius, degrees) {
  const a = (degrees * Math.PI) / 180
  return [fountain.x + radius * Math.cos(a), fountain.z + radius * Math.sin(a)]
}
const pool = Array.from({ length: 64 }, (_, i) => radial(fountain.radius, (i * 360) / 64))
export const isPantherPool = ([ring]) => ring === poolWater
export const water = original
  .map((rings) => {
    // The pavilion supplies its own surface. Use the same outline on the
    // map and for collision so the curved deck remains accessible.
    if (rings[0].every(([x, z]) => x > 921 && x < 951 && z > 758 && z < 789)) return [poolWater]
    if (isChapelLake(rings)) return chapelShore(rings)
    if (isMuseumLake(rings)) return museumShore(rings)
    // Round the banks on either side of the path south of the quad.
    if (rings[0].every(([x, z]) => x > 919 && x < 1017 && z > 893 && z < 927))
      return [roundBends(rings[0], true)]
    if (isLibraryLake(rings)) return [roundBends(rings[0], true)]
    if (rings[0].every(([x, z]) => Math.hypot(x - fountain.x, z - fountain.z) < 10)) return [pool]
    return rings
  })
  .concat(canal)

// Continue the limestone walk over the slivers of turf at the four
// approaches. Keep the map, paving and procedural planting mask in sync.
export const paths = [
  ...walks,
  ...supportPaths,
  ...utilityPaths,
  ...arcadePaths.map((ring) => [ring]),
  ...edgePaths.map((ring) => [ring]),
  ...westCourtWalks.map((ring) => [ring]),
  ...yardPaths.map((ring) => [ring]),
  ...craftPaths.map((ring) => [ring]),
  ...stationPaths.map((ring) => [ring]),
  ...neighborPaths,
  ...apartmentPaths,
  ...housingPaths,
  ...residencePaths,
  ...recreationWalks.map((ring) => [ring]),
  ...diamondPaths.map((ring) => [ring]),
  ...fieldPaths.map((ring) => [ring]),
  ...arenaPaths.map((ring) => [ring]),
  ...southPaths.map((ring) => [ring]),
  ...westPaths.map((ring) => [ring]),
  ...artsPaths.map((ring) => [ring]),
  ...curbWalks.map((ring) => [ring]),
  ...servicePaths.map((ring) => [ring]),
  [dropOffApron],
  ...[...aprons, ...northPaths, ...tenWalks, ...studioPaths, ...medicalPaths, ...businessPaths].map(
    (ring) => [ring],
  ),
  [rect(1200, 591.4, 1228, 594.8)],
  [rect(1182.1, 605.8, 1192, 615.8)],
  [rect(1205.9, 615.8, 1223.6, 642.5)],
  [rect(1223.6, 626.9, 1241, 636.38)],
  [rect(1176.1, 582.1, 1181.4, 591.6)],
  [rect(1171.2, 591.3, 1180, 597.8)],
  [rect(1134, 587.4, 1138.3, 615.8)],
]

// Planting islands leave gaps toward GL, GC and PC and the west path.
export const beds = [
  [-162, -148],
  [-115, -62],
  [-48, -16],
  [16, 92],
  [126, 161],
]
export function arcBed(start, end) {
  const n = Math.ceil((end - start) / 6)
  const edge = (r) => Array.from({ length: n + 1 }, (_, i) => radial(r, start + ((end - start) * i) / n))
  return [...edge(12.3), ...edge(14.8).reverse()]
}
export const islands = beds.map(([start, end]) => arcBed(start, end))

// The three chevron terraces face DM. Use identical outlines for the
// visible treads and pedestrian elevations, including their diagonal ends.
export const terraces = []
for (let i = 0; i < 3; i++) {
  const x = 1132.9 + i * 3
  const z = 594.4 - i * 1.65
  const nose = [
    [x - 2.6, z],
    [x, 596],
    [x, 606],
    [x - 2.6, 1202 - z],
  ]
  if (i === 2) {
    // Carry the top landing to both flights along the second tier's bevel.
    nose.unshift([1134, 592.365])
    nose.push([1134, 609.635])
  }
  const rear =
    i === 2
      ? [
          [1134, 590.75],
          [1138.3, 590.75],
          [1143, 595.6],
          [1143, 606.4],
          [1138.3, 611.25],
          [1134, 611.25],
        ]
      : [
          [x + 0.4, z - 1.65],
          [x + 3, 596],
          [x + 3, 606],
          [x + 0.4, 1202 - z + 1.65],
        ]
  terraces.push({ ring: [...nose, ...rear.reverse()], nose, y: (i + 1) * 0.24 })
}
for (const side of [-1, 1]) {
  for (let j = 0; j < 4; j++) {
    const z = 601 + side * (10.25 + j * 0.52)
    terraces.push({
      ring: rect(1134, z, 1138.3, z + side * 0.52),
      nose: [
        [1134, z + side * 0.52],
        [1138.3, z + side * 0.52],
      ],
      y: 0.72 - 0.15 * j,
    })
  }
}
