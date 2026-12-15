import { boatAprons, onBoatApron } from './campus-edge-site.js'
import { westCourtAprons } from './west-court-site.js'
import { yardAprons, yardSigns, yardHatch } from './yards-site.js'
import { servicePaving, works, canal, canalTiles } from './utilities-site.js'
import gravel from '../data/gravel.json' with { type: 'json' }
import { innovationBank, bankFaces, serviceAprons, supportSigns, printHatch } from './support-site.js'
import { neighborSigns } from './neighbors-site.js'
import { apartmentHatch } from './apartments-site.js'
import { brickStrip, housingHatch } from './housing-site.js'
import { parkedProfiles } from './parking-art.js'
import { residenceSigns, residenceHatch } from './residence-site.js'
import { fieldReserves } from './field-site.js'
import { arenaReserves, arenaHatch, athleticsSigns } from './arena-site.js'
import { paintedBay } from './reserved-bays.js'
import { southHatch, southReserves } from './south-site.js'
import { westReserves, greenCourt } from './west-site.js'
import { artsReserves, isMuseumLake } from './arts-site.js'
import { businessReserves } from './business-site.js'
import { islandReserve } from './sites/014A-MMCIC/plan.js'
import { isLibraryLake, northReserves } from './north-site.js'
import { garden as tenGarden } from './sites/010-BT/plan.js'
import { studioReserves } from './studio-site.js'
import { utilityReserve } from './sites/004A-CU1/plan.js'
import * as T from 'three'
import { roads as surface, circles, onStreet, lanes, labels, scale } from './streets.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, group, cyl, navy, white, label, mesh, sedan, serviceVan, batch, combine } from './art.js'

import { scienceGardens } from './science-plans.js'
import { inComplex } from './csc-site.js'
import { garageAt } from './garages.js'
import { sky } from './materials.js'
export { sky }
const atlas = new T.TextureLoader().load('./garden.webp')
atlas.colorSpace = T.SRGBColorSpace
atlas.anisotropy = 4
const crops = [
  [75, 0, 640, 518],
  [704, 0, 1535, 508],
  [0, 534, 739, 997],
  [744, 535, 1536, 996],
]
const shade = new T.MeshBasicMaterial({
  map: atlas,
  transparent: true,
  // A tree shadow is one flat quad. Its front and back never overlap.
  forceSinglePass: true,
  opacity: 0.31,
  depthWrite: false,
  color: 0x09162a,
  side: T.DoubleSide,
})
const leaves = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.39, side: T.DoubleSide })
// Split each tree below the lowest leaves. Most of the extra height goes
// into the trunk, leaving crown widths, root positions and shrubs intact.
const treeHeight = 1.3
const sprites = crops.map(([l, t, r, b], kind) => {
  const trunk = [0.38, 0.1][kind]
  const geo = new T.PlaneGeometry(1, 1, 1, trunk ? 2 : 1)
  const { position, uv } = geo.attributes
  for (let i = 0; i < uv.count; i++) {
    let v = uv.getY(i)
    if (v === 0.5) {
      v = trunk
      const crown = (1 - trunk) * (kind === 0 ? 1 : 1.1)
      position.setY(i, 0.5 - crown / treeHeight)
    }
    uv.setXY(i, (l + uv.getX(i) * (r - l)) / 1536, 1 - (b - v * (b - t)) / 1024)
  }
  return geo
})
// Cylindrical billboards keep individual fronds sharp in portrait and chase views.
const sightLine = { value: new T.Vector3() }
leaves.onBeforeCompile = (s) => {
  s.uniforms.sightLine = sightLine
  s.vertexShader =
    'uniform vec3 sightLine;\nvarying float canopyFade;\n' +
    s.vertexShader.replace(
      '#include <project_vertex>',
      `
 vec3 root=instanceMatrix[3].xyz;
 vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
 vec2 size=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
 vec4 mvPosition=modelViewMatrix*vec4(root+right*position.x*size.x+vec3(0.,transformed.y*size.y,0.),1.);
 gl_Position=projectionMatrix*mvPosition;
 canopyFade=0.;
 // Evaluate the sight line once at each billboard corner. Preserve the
 // shadow on the pavement when its tree passes in front of the driver.
 if(sightLine.z>0. && size.y>3.) {
   vec2 dir=(sightLine.xy-cameraPosition.xz)/sightLine.z;
   vec2 delta=root.xz-cameraPosition.xz;
   float along=dot(delta,dir);
   float side=length(delta-dir*along);
   float y=mix(cameraPosition.y,1.2,clamp(along/sightLine.z,0.,1.));
   float wide=.45*size.x+1.2;
   canopyFade=(1.-smoothstep(wide-.6,wide+1.,side))
      *(1.-smoothstep(sightLine.z+.8,sightLine.z+4.,along))
      *smoothstep(y-.6,y+.5,size.y);
   if(canopyFade>.995)gl_Position=vec4(2.,2.,2.,1.);
 }`,
    )
  // Screen-door fade keeps the opaque depth buffer and a single draw pass.
  selectSprite(s)
  s.fragmentShader =
    'varying float canopyFade;\n' +
    s.fragmentShader.replace(
      '#include <alphatest_fragment>',
      `
    #include <alphatest_fragment>
    if(canopyFade>0. && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<canopyFade)discard;`,
    )
}
// Each pair uses the same grid. Keep both sets of vertex coordinates on
// it so switching between the two atlas crops is exact, including the
// split below the palm or broadleaf crown in the projected shadows.
function pairedSprites(kind, first, total) {
  const geo = sprites[kind].clone()
  const { position, uv } = sprites[kind + 1].attributes
  const alternate = new T.Float32BufferAttribute(new Float32Array(uv.count * 3), 3)
  for (let i = 0; i < uv.count; i++) alternate.setXYZ(i, uv.getX(i), uv.getY(i), position.getY(i))
  geo.setAttribute('otherSprite', alternate)
  geo.setAttribute('useOther', new T.InstancedBufferAttribute(new Uint8Array(total).fill(1, first), 1))
  return geo
}
function selectSprite(shader) {
  shader.vertexShader =
    'attribute vec3 otherSprite;\nattribute float useOther;\n' +
    shader.vertexShader
      .replace('#include <uv_vertex>', 'vMapUv = useOther > .5 ? otherSprite.xy : uv;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nif(useOther > .5) transformed.y = otherSprite.z;',
      )
}

shade.onBeforeCompile = selectSprite
function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(48, 48, 2, 48, 48, 48)
  g.addColorStop(0, '#07152ac0')
  g.addColorStop(0.5, '#16233769')
  g.addColorStop(1, '#06182900')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(c)
}
const ao = new T.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
const plane = new T.PlaneGeometry()
export function contact(p, x, z, w, d, height = 0.09) {
  return mesh(p, plane, ao, x, height, z, w, d, 1).rotateX(-Math.PI / 2)
}
export function garden() {
  const tiles = new Map()
  function plant(i, x, z, h) {
    if (!inComplex(x, z)) place(i, x, z, h, false)
  }
  function surveyed(i, x, z, h, base = 0) {
    place(i, x, z, h, true, base)
  }
  function place(i, x, z, h, measured, base = 0) {
    if (!measured && fieldReserves.some(([a, b, w, d]) => x >= a && x <= a + w && z >= b && z <= b + d))
      return
    if (!measured && i < 2 && x > 642 && x < 688 && Math.abs(z - 509) < 9.5) return
    // Applies to landmark palms, peripheral trees, roundabouts and shrubs.
    // Narrow median islands can carry a trunk with an overhanging crown.
    // A zero-radius verge test still checks all nine adjacent grid cells.
    if (!clearForProp(x, z, measured ? 0 : i === 0 ? 2.6 : i === 1 ? 4 : 1.15)) return
    // Keep broad crowns out of the sight lines to garage entry signs.
    if (i < 2) {
      const garage = garageAt(x, z, 24)
      if (garage?.gates.some((t) => Math.hypot(x - t.x, z - t.z) < t.width / 2 + h * 0.86)) return
    }
    // Batch each species over a wider area. The renderer still selects
    // individual two-meter cells before submitting the visible instances.
    // Share the east-side plant draws across the apartment lots and
    // the split through the Greek houses, retaining per-cell culling.
    const column = Math.floor(x / 440)
    const row = Math.floor(z / 440)
    // Both halves of the Solar House palm row face the same drive as
    // the grove at the conference centre, across the tile boundary.
    const north = (column === 2 || (measured && x >= 851 && z >= 199 && z < 235)) && row <= 0
    const key = north || (column >= 3 && row < 3) ? 300 : row <= 0 ? 0 : column * 100 + row
    if (!tiles.has(key)) tiles.set(key, [[], [], [], [], [], [], []])
    const items = tiles.get(key),
      w = h * (measured && i === 0 ? 0.71 : [1.09, 1.69, 1.57, 1.72][i])
    const height = i < 2 ? h * treeHeight : h
    const matrix = new T.Matrix4().makeScale(w, height, 1).setPosition(x, height * 0.49 + base, z)
    items[i].push(matrix)
    if (base > 0) return
    if (i < 2) {
      // Project tree silhouettes along the afternoon light onto the road.
      const ax = height * 0.92,
        az = height * 0.74
      items[5 + i].push(
        new T.Matrix4().set(
          -w * 0.63,
          ax,
          0,
          x + ax / 2,
          0,
          0,
          1,
          0.085,
          w * 0.78,
          az,
          0,
          z + az / 2,
          0,
          0,
          0,
          1,
        ),
      )
    }
    items[4].push(
      new T.Matrix4()
        .makeRotationX(-Math.PI / 2)
        .scale(new T.Vector3(w * (i === 0 ? 0.38 : 1.26), w * 0.55, 1))
        .setPosition(x, 0.077, z),
    )
  }
  function install(scene) {
    const root = group(scene)
    root.userData.garden = true
    for (const tile of tiles.values())
      tile.forEach((entries, i) => {
        if (i === 1 || i === 3 || i === 6) return
        const first = entries.length
        if (i !== 4) entries = entries.concat(tile[i + 1])
        if (!entries.length) return
        const obj = new T.InstancedMesh(
          i === 4 ? plane : pairedSprites(i === 2 ? 2 : 0, first, entries.length),
          i === 4 ? ao : i >= 5 ? shade : leaves,
          entries.length,
        )
        obj.userData.range = i < 2 ? 239 : 135
        if (i < 4) obj.userData.billboard = true
        // Palms and shade trees share a draw. Their instance flag also selects the collision radius.
        if (i === 0) obj.userData.trunk = [0.19, 0.32]
        entries.forEach((m, j) => obj.setMatrixAt(j, m))
        obj.computeBoundingSphere()
        obj.boundingSphere.radius += 10
        root.add(obj)
      })
    return root
  }
  function clearCamera(camera, player) {
    const distance = Math.hypot(player.x - camera.x, player.z - camera.z)
    sightLine.value.set(player.x, player.z, distance < 26 ? distance : 0)
  }
  return { plant, surveyed, install, clearCamera }
}
function grain(color, amount, kind) {
  // Keep the turf and asphalt consistent across reloads and matched views.
  let seed = color
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d'),
    img = ctx.createImageData(256, 256)
  for (let j = 0; j < img.data.length; j += 4) {
    const value = 255 - random() * amount
    img.data.set([value, value, value, 255], j)
  }
  ctx.putImageData(img, 0, 0)
  // Layer broad and fine variations. Wrap each spot over the tile boundary.
  for (let j = 0; j < 185; j++) {
    const x = random() * 256,
      z = random() * 256,
      r = 3 + random() ** 3 * 54
    for (const u of [x - 256, x, x + 256])
      for (const v of [z - 256, z, z + 256]) {
        if (u + r < 0 || v + r < 0 || u - r > 256 || v - r > 256) continue
        const spot = ctx.createRadialGradient(u, v, 0, u, v, r)
        const tint =
          kind === 'grass' ? (j % 2 ? '54,82,10' : '244,248,130') : j % 2 ? '45,47,52' : '240,233,227'
        spot.addColorStop(0, 'rgba(' + tint + ',' + (kind === 'grass' ? 0.2 : 0.075) + ')')
        spot.addColorStop(1, 'rgba(' + tint + ',0)')
        ctx.fillStyle = spot
        ctx.fillRect(u - r, v - r, r * 2, r * 2)
      }
  }
  if (kind === 'brick') {
    // Stagger the courses and vary individual blocks in the warm pavers.
    for (let z = 0; z < 256; z += 4)
      for (let x = z % 8 ? -4 : 0; x < 256; x += 8) {
        ctx.fillStyle = ['#93645377', '#70493f66', '#ffe6bd49', '#9e705449'][Math.floor(random() * 4)]
        ctx.fillRect(x, z, 7.6, 3.56)
      }
  }
  if (kind === 'walk') {
    for (let i = 0; i < 256; i += 64) {
      ctx.fillStyle = '#86736970'
      ctx.fillRect(i, 0, 1.1, 256)
      ctx.fillRect(0, i, 256, 1.1)
      ctx.fillStyle = '#ffffff85'
      ctx.fillRect(i + 1, 0, 1, 256)
      ctx.fillRect(0, i + 1, 256, 1)
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return new T.MeshLambertMaterial({ color, map: tex, side: T.DoubleSide })
}
const tarmac = grain(0x626773, 87, 'road')
const grass = grain(0x82b053, 85, 'grass')
const pavement = grain(0xf6ead7, 39, 'walk')
import { paths as walks, water, isPantherPool } from './court-site.js'
import { lotSpaces, clearForProp } from './route.js'
// Keep the original triangulation, including holes and long curb returns.
// Group whole triangles so the renderer's frustum can reject distant roads
// and walks without adding seams or changing the driving surface.
function surfaceMesh(p, polys, y, material, tileSize = 0) {
  surfaceLayers(p, material, tileSize, [[polys, y]])
}

// Share one material submission across the asphalt, aprons and aggregate.
// Layer-local vertex maps preserve the original heights and UVs.
function surfaceLayers(p, material, tileSize, layers) {
  const tiles = new Map()
  const split = tileSize > 0
  // Group by centroid. The bounding sphere still covers each full face.
  const size = 3 * tileSize
  for (const [polys, y, tint] of layers)
    for (const rings of polys) {
      const [outer, ...holes] = rings.map((r) => r.map(([x, z]) => new T.Vector2(x, z)))
      const tris = T.ShapeUtils.triangulateShape(outer, holes)
      const pts = outer.concat(...holes)
      for (const face of tris) {
        const a = pts[face[0]],
          b = pts[face[1]],
          c = pts[face[2]]
        const tile = split
          ? Math.floor((a.x + b.x + c.x) / size) * 1000 + Math.floor((a.y + b.y + c.y) / size)
          : 0
        const key = layers.length === 1 ? tile : [tile, y, tint].join('/')
        if (!tiles.has(key)) tiles.set(key, { tint, pos: [], uv: [], indices: [], vertices: new Map() })
        const { pos, uv, indices, vertices } = tiles.get(key)
        for (const idx of face) {
          const pt = pts[idx]
          if (!vertices.has(pt)) {
            vertices.set(pt, pos.length / 3)
            pos.push(pt.x, y, pt.y)
            uv.push(pt.x / 9, pt.y / 9)
          }
          indices.push(vertices.get(pt))
        }
      }
    }
  // Roads, paths and water each use one multi-draw batch. The renderer can
  // skip hidden tiles without re-uploading vertices as the camera moves.
  const pieces = [...tiles.values()]
  const terrain = split
    ? new T.BatchedMesh(
        pieces.length,
        pieces.reduce((n, t) => n + t.pos.length / 3, 0),
        pieces.reduce((n, t) => n + t.indices.length, 0),
        material,
      )
    : null
  for (const { pos, uv, indices, tint } of pieces) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    if (terrain) {
      const instance = terrain.addInstance(terrain.addGeometry(geo))
      if (tint !== undefined) terrain.setColorAt(instance, new T.Color(tint))
      geo.dispose()
      continue
    }
    const surface = mesh(p, geo, material, 0, 0, 0)
    surface.receiveShadow = !material.envMap
    surface.userData.ground = true
  }
  if (terrain) {
    terrain.sortObjects = false
    terrain.receiveShadow = !material.envMap
    terrain.userData.ground = true
    p.add(terrain)
  }
}
function strip(p, color, x, z, X, Z, w = 0.13, y = 0.058) {
  const dx = X - x,
    dz = Z - z
  box(p, color, (x + X) / 2, y, (z + Z) / 2, w, 0.018, Math.hypot(dx, dz)).rotation.y = Math.atan2(dx, dz)
}
// Draw the tagged movements of an approach lane in road-local coordinates.
function arrow(p, x, z, vx, vz, movement) {
  if (!movement || movement === 'none' || !onStreet(x, z) || inCrossing(x, z, 1.8)) return
  function paint(a, b, c, d) {
    const X = x + a * vx - b * vz,
      Z = z + a * vz + b * vx,
      U = x + c * vx - d * vz,
      V = z + c * vz + d * vx
    if (onStreet(X, Z) && onStreet(U, V)) strip(p, 0xfff6e3, X, Z, U, V, 0.18, 0.072)
  }
  paint(-1.6, 0, 0.46, 0)
  if (movement.includes('through')) {
    paint(0.45, 0, 1.65, 0)
    for (const s of [-1, 1]) paint(0.91, s * 0.43, 1.65, 0)
  }
  for (const s of [-1, 1]) {
    if (!movement.includes(s === 1 ? 'right' : 'left')) continue
    paint(0.42, 0, 0.42, s * 0.98)
    paint(0.05, s * 0.59, 0.42, s * 0.98)
    paint(0.79, s * 0.59, 0.42, s * 0.98)
  }
}
import { ribbon, paintStreets, crossings, inCrossing } from './markings.js'
// Group all paint colors and curbs together by neighborhood. Keep each
// entire quad in one tile, even across boundaries. Three derives the
// culling sphere from the actual vertices, so long lines never pop off.
function paintTiles(parent, tileSize) {
  const tiles = new Map()
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  function stripe(color, y) {
    const { r: red, g: green, b: blue } = new T.Color(color)
    // The lane sampler emits short pieces while it tests junctions.
    // Consecutive straight pieces in the same tile share one quad.
    // Keep every dash break, corner and change of width.
    const tails = new Map()
    const tip = (x, z) => Math.round(x * 10000) * 100000000 + Math.round(z * 10000)
    function straight(verts, i, x, z, step = 3) {
      const dx = verts[i + step] - verts[i],
        dz = verts[i + step + 2] - verts[i + 2]
      const u = x - verts[i + step],
        v = z - verts[i + step + 2]
      return dx * u + dz * v > 0 && Math.abs(dx * v - dz * u) < 0.00001 * Math.hypot(dx, dz)
    }
    function add([x, z, a, b], [u, v, c, d], o, width, end = o) {
      const key = Math.floor((x + u) / (2 * tileSize)) * 1000 + Math.floor((z + v) / (2 * tileSize))
      if (!tiles.has(key)) tiles.set(key, { vertices: [], colors: [], indices: [] })
      const { vertices, colors, indices } = tiles.get(key)
      const l = o - width / 2,
        r = o + width / 2,
        left = end - width / 2,
        right = end + width / 2
      const x1 = x + l * a,
        z1 = z + l * b,
        x2 = x + r * a,
        z2 = z + r * b
      const x3 = u + left * c,
        z3 = v + left * d,
        x4 = u + right * c,
        z4 = v + right * d
      const id = tip(x1, z1)
      const prev = tails.get(id)
      if (prev && prev.key === key && prev.right === tip(x2, z2)) {
        const i = prev.start
        // The right edge runs in reverse index order.
        if (straight(vertices, i, x3, z3) && straight(vertices, i + 9, x4, z4, -3)) {
          vertices[i + 3] = x3
          vertices[i + 5] = z3
          vertices[i + 6] = x4
          vertices[i + 8] = z4
          tails.delete(id)
          prev.right = tip(x4, z4)
          tails.set(tip(x3, z3), prev)
          return
        }
      }
      tails.set(tip(x3, z3), { key, start: vertices.length, right: tip(x4, z4) })
      const n = vertices.length / 3
      vertices.push(x1, y, z1, x3, y, z3, x4, y, z4, x2, y, z2)
      indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
      for (let i = 0; i < 4; i++) colors.push(red, green, blue)
    }
    return { add }
  }
  function install() {
    const parts = [...tiles.values()]
    const paint = new T.BatchedMesh(
      parts.length,
      parts.reduce((total, p) => total + p.vertices.length / 3, 0),
      parts.reduce((total, p) => total + p.indices.length, 0),
      material,
    )
    for (const { vertices, colors, indices } of parts) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      paint.addInstance(paint.addGeometry(geo))
      geo.dispose()
    }
    paint.sortObjects = false
    paint.userData.ground = true
    paint.userData.roadPaint = true
    paint.receiveShadow = true
    parent.add(paint)
  }
  return { stripe, install }
}
function lanePaint(p, plants, stripe) {
  const twoWay = 0xf5b331,
    whiteLine = 0xfff6d9
  const gold = stripe(twoWay, 0.063),
    whitePaint = stripe(whiteLine, 0.058)
  for (const [, count, , turns, line] of lanes) {
    if (turns) {
      let distance = 0
      for (let i = line.length - 1; i > 0; i--) {
        const [a, b] = line[i - 1],
          [x, z] = line[i],
          L = Math.hypot(x - a, z - b)
        if (L < 0.05) continue
        if (distance + L < 6) {
          distance += L
          continue
        }
        const vx = (x - a) / L,
          vz = (z - b) / L
        turns.split('|').forEach((move, k) => {
          const d = (k - (count - 1) / 2) * 3.18
          arrow(p, x - (6 - distance) * vx - vz * d, z - (6 - distance) * vz + vx * d, vx, vz, move)
        })
        break
      }
    }
  }
  const studs = stripe(0xffec9c, 0.071)
  paintStreets(gold, whitePaint, studs)
  const crossing = stripe(white, 0.094)
  for (const { x, z, c, s, bars, style } of crossings) {
    for (const [i, offset] of bars.entries()) {
      const start = [x + (offset - 0.435) * -s, z + (offset - 0.435) * c, c, s]
      const end = [x + (offset + 0.435) * -s, z + (offset + 0.435) * c, c, s]
      if (style !== 'spaced') for (const side of [-1.62, 1.62]) crossing.add(start, end, side, 0.13)
      if (style === 'outline' || (style === 'spaced' && (i % 2 === 0 || i === bars.length - 1))) continue
      const u = x - offset * s,
        v = z + offset * c
      crossing.add(
        [u - 1.575 * c, v - 1.575 * s, s, -c],
        [u + 1.575 * c, v + 1.575 * s, s, -c],
        0,
        style === 'spaced' ? 0.54 : 0.39,
      )
    }
  }
  // The Student Health drop-off is two-way. The arrows share the
  // entrance throat with the row of angled parking stalls.
  arrow(p, 876.17, 656.38, -0.663, -0.749, 'through')
  arrow(p, 873.05, 658.29, 0.663, 0.749, 'through')
  for (const [x, z] of circles) {
    const r = x < 1100 ? 16.8 : x < 1550 ? 14.5 : 9.25
    for (let k = 0; k < 30; k++) {
      const a = (k * Math.PI) / 15
      if (onStreet(x + r * Math.cos(a), z + r * Math.sin(a)))
        box(p, white, x + r * Math.cos(a), 0.055, z + r * Math.sin(a), 0.13, 0.017, 1.45).rotation.y = -a
      plants.plant(k % 2 ? 2 : 3, x + r * 0.53 * Math.cos(a), z + r * 0.53 * Math.sin(a), 1.35)
    }
    plants.plant(0, x + 2, z - 1, 10)
    for (const s of [-1, 1])
      label(p, 'FIU', x + s * 3, 1.8, z, 5.8, 2.7, (s * Math.PI) / 2, null, '#092553', 'Georgia')
  }
}
function signSite(x, z) {
  for (let radius = 0; radius <= 45; radius += 1.5)
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16,
        X = x + Math.cos(a) * radius,
        Z = z + Math.sin(a) * radius
      if (clearForProp(X, Z, 1.35)) return [X, Z]
    }
}
export function roads(scene, plants, multiDraw = true, deck) {
  const underDeck = (origin, view, d) => coveredCar(deck, origin, view, d)
  // On drivers that issue a separate draw for every tile, use coarser
  // groups to bound command overhead. Both paths keep whole triangles.
  const tileSize = multiDraw ? 12 : 300
  const root = group(scene)
  surfaceMesh(
    root,
    [
      [
        [
          [-480, -480],
          [2460, -480],
          [2460, 1720],
          [-480, 1720],
        ],
      ],
    ],
    -0.055,
    grass,
  )
  const bank = new T.BufferGeometry()
  bank.setAttribute('position', new T.Float32BufferAttribute(innovationBank.flat(), 3))
  bank.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      innovationBank.flatMap(([x, , z]) => [x / 9, z / 9]),
      2,
    ),
  )
  bank.setIndex(bankFaces.flat())
  bank.computeVertexNormals()
  const slope = mesh(root, bank, grass, 0, 0, 0)
  slope.receiveShadow = true
  slope.userData.ground = true
  surfaceMesh(root, walks, -0.012, pavement, tileSize)
  const paving = tarmac.clone()
  paving.color.setHex(0xffffff)
  surfaceLayers(root, paving, tileSize, [
    [surface, 0.015, tarmac.color],
    [[...serviceAprons, ...servicePaving, ...westCourtAprons, ...yardAprons], 0.046, tarmac.color],
    [boatAprons, 0.04, 0xc5beb1],
    [[...gravel, ...works], 0.033, 0xc3b9a7],
  ])
  surfaceMesh(root, [[brickStrip(0)]], 0.029, tarmac)
  surfaceMesh(root, [[brickStrip(0.45)]], 0.036, grain(0xd8b398, 53, 'brick'))
  surfaceMesh(root, [greenCourt(surface)], 0.031, pavement, tileSize)
  surfaceMesh(
    root,
    water
      .filter(
        (rings) =>
          !canal.includes(rings) && !isPantherPool(rings) && !isLibraryLake(rings) && !isMuseumLake(rings),
      )
      .concat(canalTiles),
    0.02,
    new T.MeshPhongMaterial({
      color: 0x417e75,
      side: T.DoubleSide,
      envMap: sky,
      reflectivity: 0.17,
      combine: T.MixOperation,
    }),
    multiDraw ? 100 : 0,
  )
  // Place vegetation along verges using the road edges, keeping the pavement clear.
  // These courts have no planted ledge on the roof side of the curb.
  const reserves = [
    ...scienceGardens,
    ...artsReserves,
    ...westReserves,
    ...southReserves,
    ...arenaReserves,
    ...fieldReserves,
    utilityReserve,
    tenGarden,
    ...northReserves,
    ...studioReserves,
    islandReserve,
    ...businessReserves,
  ]
  const occupied = new Set(),
    paint = paintTiles(root, tileSize),
    curb = paint.stripe(0xd8cfbb, 0.042)
  for (const poly of surface)
    for (const ring of poly) {
      const border = ribbon(ring, true)
      for (let i = 0; i < ring.length; i++) {
        const [a, b] = ring[i],
          [c, d] = ring[(i + 1) % ring.length],
          L = Math.hypot(a - c, b - d)
        // The boat stands are part of one flush apron. Their driving
        // exclusions have no paint, curb or separate roadside planting.
        if (onBoatApron(a, b, c, d)) continue
        curb.add(border[i], border[(i + 1) % ring.length], 0, 0.24)
        if (L < 1) continue
        for (let j = 0; j < L; j += 14) {
          for (const off of [-4.5, 4.5]) {
            const x = a + ((c - a) * j + (d - b) * off) / L,
              z = b + ((d - b) * j - (c - a) * off) / L
            if (Math.abs(x / scale - 1088) < 20 && Math.abs(z / scale - 794) < 14) continue
            if (reserves.some(([u, v, w, d]) => x >= u && x <= u + w && z >= v && z <= v + d)) continue
            if (!clearForProp(x, z, 2.6)) continue
            const k = Math.floor(x / 12) * 1000 + Math.floor(z / 12)
            if (occupied.has(k)) continue
            occupied.add(k)
            plants.plant(k % 5 ? 0 : 1, x, z, 8.9 + 2 * Math.sin(k))
            for (let q = -2; q <= 2; q++)
              plants.plant(k % 3 === 1 ? 3 : 2, x + q, z, 1.12 + 0.29 * Math.sin(x + q))
          }
        }
      }
    }
  lanePaint(root, plants, paint.stripe)
  // Share the flat road-paint tiles. A stall stripe needs just its top
  // face, with the same two endpoints as the rooftop markings.
  const stallEdge = paint.stripe(0xf8eed5, 0.064)
  for (const { x, z, angle, width } of lotSpaces)
    if (!width) {
      const u = Math.sin(angle),
        v = Math.cos(angle)
      for (const side of [-1.335, 1.335])
        stallEdge.add(
          [x - u * 2.675, z - v * 2.675, v, -u],
          [x + u * 2.675, z + v * 2.675, v, -u],
          side,
          0.105,
        )
    }
  for (const bay of lotSpaces) {
    const hatch =
      printHatch(bay) ??
      southHatch(bay) ??
      arenaHatch(bay) ??
      residenceHatch(bay) ??
      housingHatch(bay) ??
      yardHatch(bay) ??
      apartmentHatch(bay)
    if (hatch !== undefined) paintedBay(paint.stripe, bay, hatch)
  }
  paint.install()
  for (const [code, , x, z] of labels)
    if (code.startsWith('Lot ') && !inComplex(x * scale, z * scale)) {
      // The map pin is often in an aisle. Put the physical sign on the verge.
      const verge =
        yardSigns[code] ??
        supportSigns[code] ??
        neighborSigns[code] ??
        athleticsSigns[code] ??
        residenceSigns[code] ??
        signSite(x * scale, z * scale)
      if (!verge) continue
      const [X, Z, angle = 0, size = 1] = verge
      const height = 3.3 * size
      for (const side of [Math.PI, 0])
        label(root, code.toUpperCase(), X, height, Z, 5 * size, 1.7 * size, angle + side)
      if (yardSigns[code]) box(root, navy, X, 1.3 * size, Z, 0.14, 2.6 * size, 0.14)
      else cyl(root, navy, X, 1.3 * size, Z, 0.085, 2.6 * size)
    }

  batch(root)
  parkedCars(
    scene,
    lotSpaces.filter((bay) => bay.use !== 'fleet'),
    ({ x, z }) =>
      x > 817.4 && x < 854.8 && z > 738.2 && z < 828.6
        ? underDeck
        : x > 280 && x < 391 && z > 887 && z < 932
          ? courtCar
          : null,
  )
  const fleet = lotSpaces.filter((bay) => bay.use === 'fleet' && !bay.open)
  if (fleet.length) {
    const lod = new T.LOD()
    const center = new T.Box3()
    for (const { x, z } of fleet) center.expandByPoint(new T.Vector3(x, 0, z))
    center.getCenter(lod.position)
    const models = [false, true].map((distant) => {
      const { geometry, material } = serviceVan(distant)
      const vans = new T.InstancedMesh(geometry, material, fleet.length)
      vans.userData.distant = distant
      lod.addLevel(vans, distant ? 66 : 0, 0.08)
      return vans
    })
    const shadows = new T.InstancedMesh(plane, ao, fleet.length)
    const matrix = new T.Matrix4()
    fleet.forEach(({ x, z, angle }, i) => {
      matrix.makeRotationY(angle + (i % 2) * Math.PI)
      matrix.setPosition(x - lod.position.x, 0.032, z - lod.position.z)
      for (const model of models) model.setMatrixAt(i, matrix)
      matrix.multiply(new T.Matrix4().makeRotationX(-Math.PI / 2)).scale(new T.Vector3(4.6, 7.5, 1))
      shadows.setMatrixAt(i, matrix.setPosition(x, 0.082, z))
    })
    scene.add(lod, shadows)
  }
  return root
}

// Through the perforated walls, keep low silhouettes at a distance.
// When the garage is cut away the aisle uses the usual close-up cars.
const closeCar = 22,
  farCar = 106
// Both sides of the West 2 court have long, overlapping sight lines.
function courtCar(origin, view, d) {
  if (d > 42 ** 2) return Math.max(d, farCar ** 2)
  return d > 11.5 ** 2 ? Math.max(d, closeCar ** 2) : d
}
function coveredCar(deck, { x, z }, view, d) {
  if (!deck?.visible) return d
  if (view[13] > 3.05) {
    const t = 3.05 / view[13]
    const u = x + (view[12] - x) * t,
      v = z + (view[14] - z) * t
    if (u > 819.9 && u < 852.3 && v > 739.5 && v < 827.3) return Infinity
  }
  return d > 100 ** 2
    ? Infinity
    : d > 28 ** 2
      ? Math.max(d, farCar ** 2)
      : d > 11 ** 2
        ? Math.max(d, closeCar ** 2)
        : d
}

// The lot can extend behind the camera. Pick a level independently per
// parked car in fixedBatches rather than switching a whole lot at once.
export function parkedCars(scene, spaces, cover) {
  const occupied = spaces.filter((bay) => !bay.open)
  if (!occupied.length) return
  const template = sedan(new T.Group(), 0xffffff)
  const [body, windows, roof] = template.children
  template.remove(body, roof)
  combine(template)
  const trim = template.children[0]
  const enamel = new T.MeshPhongMaterial({ shininess: 35, specular: 0x475372 })
  const metal = mergeGeometries([body.geometry, roof.geometry])
  const [street, distant, paint] = parkedProfiles(windows.material.color)
  const palette = [0x97b3c0, 0x304865, 0xe4e4de, 0x525561, 0xa82d23, 0x192639, 0xccc3bd].map(
    (c) => new T.Color(c),
  )
  const matrix = new T.Matrix4()
  const shadow = new T.Matrix4().makeRotationX(-Math.PI / 2).scale(new T.Vector3(4.3, 6.9, 1))
  const close = closeCar,
    far = farCar
  for (const [geometry, material, tint, min, max] of [
    [metal, enamel, true, 0, close],
    [trim.geometry, trim.material, false, 0, close],
    [plane, ao, false, 0, far],
    [street, paint, true, close, far],
    [distant, paint, true, far, Infinity],
  ]) {
    const cars = new T.InstancedMesh(geometry, material, occupied.length)
    cars.userData.lodRange = [min, max]
    if (cover) cars.userData.cover = occupied.map(cover)
    cars.userData.distant = geometry === distant
    occupied.forEach(({ x, z, angle }, i) => {
      const seed = Math.floor(x * 7 + z * 17)
      matrix.makeRotationY(angle + (seed % 2) * Math.PI)
      if (geometry === plane) matrix.multiply(shadow)
      cars.setMatrixAt(i, matrix.setPosition(x, geometry === plane ? 0.082 : 0.032, z))
      if (tint) cars.setColorAt(i, palette[seed % palette.length])
    })
    scene.add(cars)
  }
}
