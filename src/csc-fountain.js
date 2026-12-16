import * as T from 'three'
import { cyl, group, mesh } from './art.js'
import { cscPoint } from './csc-site.js'
import { flightHeightLayer } from './flight.js'
import { dancers } from './sites/023-CSC/dancers.js'

const level = 0.395
const manifold = 1.43
const landing = 0.91

// One continuous profile from the radial paving, over the moulded stone
// coping and down the dark tiled return to the water and bronze jet ring.
function basin(p, time) {
  const profile = [
    [5.86, 0.077],
    [2.08, 0.077],
    [2.08, 0.132],
    [2.04, 0.148],
    [2.072, 0.185],
    [2.064, 0.243],
    [2.003, 0.348],
    [2.006, 0.423],
    [2.077, 0.451],
    [2.071, 0.51],
    [2.04, 0.533],
    [1.808, 0.533],
    [1.785, 0.516],
    [1.785, level],
    [manifold + 0.022, level],
    [manifold, 0.422],
    [manifold - 0.022, level],
    [0, level],
  ]
  const points = profile.map(([r, y]) => new T.Vector2(r, y))
  const near = new T.LatheGeometry(points, 56)
  const far = new T.LatheGeometry(
    [0, 1, 9, 11, 13, 17].map((i) => points[i]),
    24,
  )
  const stone = new T.MeshLambertMaterial()
  stone.onBeforeCompile = (s) => {
    s.uniforms.seconds = time
    s.vertexShader =
      'varying vec3 pool;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      pool = position;
    `,
      )
    s.fragmentShader =
      `
      varying vec3 pool;
      uniform float seconds;
      float seam(float x, float width){
        float aa=max(.0001,fwidth(x));
        return 1.-smoothstep(width-aa*.5,width+aa*.5,abs(fract(x+.5)-.5));
      }
    ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      vec2 p = pool.xz;
      float r = length(p), y = pool.y;
      float angle = atan(p.y,p.x)/6.2831853;
      vec3 cell = fract(floor(pool*235.) * vec3(.1031,.103,.0973));
      cell += dot(cell,cell.yzx+33.33);
      float fleck = fract((cell.x+cell.y)*cell.z);
      if (y < .078) {
        vec2 grid = vec2(p.x+p.y,p.x-p.y)*1.58;
        float grout = max(seam(grid.x,.01),seam(grid.y,.01));
        float strip = max(seam(angle*12.,.028),1.-smoothstep(.09,.11,abs(r-2.19)));
        float tile = sin(dot(floor(grid),vec2(9.3,17.1)));
        diffuseColor.rgb = mix(vec3(.87,.748,.643),vec3(.52,.34,.267),strip);
        diffuseColor.rgb *= (.93+.061*tile-.27*grout)*smoothstep(1.94,2.22,r);
      } else if (r < 1.79 && y < .508) {
        diffuseColor.rgb = vec3(.011,.022,.028)+.055*seam(angle*64.,.018);
      } else {
        float shade = .74 + .26*smoothstep(.08,.24,y) - .23*smoothstep(.33,.43,y);
        shade = mix(shade,1.08,smoothstep(.421,.49,y));
        diffuseColor.rgb = vec3(.99,.846,.706)*shade*(1.-.33*seam(angle*12.,.0035));
      }
      diffuseColor.rgb *= .90+.2*fleck;
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      if(r < 1.78 && y < .425) {
        // Wavelets cross the outward ripples from the impact circle.
        float t = seconds;
        float d = abs(r-${landing});
        float crossWave = sin(25.*p.x+13.*p.y+3.1*t)+sin(41.*p.y-2.5*t+sin(14.*p.x));
        float swell = sin(73.*d-10.*t+crossWave);
        float chop = sin(80.*p.x+50.*p.y+5.*t+2.*swell)+sin(113.*p.y-7.*t+crossWave);
        float foam = (1.-smoothstep(0.,.17,d)) * (.32+.33*swell+.16*chop);
        float sky = pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
        vec3 water = mix(vec3(.025,.213,.23),vec3(.195,.63,.61),.4+.08*crossWave+.064*swell);
        water *= 1.-.63*smoothstep(1.5,1.80,r);
        float feet = abs(sin(2.*atan(p.x,-p.y)-.48+chop*.034));
        water *= 1.-.55*smoothstep(1.05,1.75,r)*(1.-smoothstep(.0,.16,feet));
        float sparkle = smoothstep(1.64,2.,chop);
        outgoingLight = mix(water,vec3(.89,.99,1.),clamp(foam+.34*sparkle+.16*sky,0.,1.));
        if (y > .396) outgoingLight = vec3(.052,.037,.031)+.19*smoothstep(.41,.422,y);
      }
      #include <opaque_fragment>
    `,
        )
  }
  const bowl = mesh(p, near, stone, 0, 0, 0)
  bowl.userData.ground = true
  bowl.receiveShadow = true
  // Only the raised foundation is solid. The surrounding tiles are flush.
  cyl(p, 0x393134, 0, 0.139, 0, 2.03, 0.172)
  return (close) => {
    bowl.geometry = close ? near : far
  }
}

// All the nozzles share a single point buffer and the game clock. A
// continuous lower jet breaks into beads on the way down. Short secondary
// arcs scatter out of the impact ring instead of falling through the pool.
function spray(time) {
  const positions = [],
    phases = []
  const count = 96
  for (let i = 0; i < count; i++) {
    const angle = (2 * Math.PI * i) / count
    for (let j = 0; j < 96; j++) {
      const splash = j >= 80
      const a = angle + (splash ? 0.043 * Math.sin(j * 6.1 + i) : 0)
      const height = splash ? 0.022 + 0.08 * Math.sin(j * i + 1) ** 2 : 0.43 + 0.018 * Math.sin(17 * i)
      positions.push(Math.cos(a), height, Math.sin(a))
      phases.push(
        (splash ? (j - 80) / 16 : j / 80) + 0.34 * Math.sin(15 * i),
        splash ? 1 : 0,
        Math.sin(78.23 * j + 31.84 * i),
      )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('flow', new T.Float32BufferAttribute(phases, 3))
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 0.22, 0), 1.55)
  const drops = new T.PointsMaterial({ color: 0xd7f4ff, size: 0.017, transparent: true, depthWrite: false })
  drops.onBeforeCompile = (s) => {
    s.uniforms.seconds = time
    s.vertexShader =
      'uniform float seconds; attribute vec3 flow; varying float glint; varying vec2 trail;\n' +
      s.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
      float t = fract(flow.x + seconds*sqrt(9.81/(8.*position.y)));
      float spread = flow.z*smoothstep(.26,1.,t);
      float r = mix(${manifold},${landing},t) + spread*.035;
      if(flow.y > .5) r = ${landing}+t*flow.z*.14;
      vec3 transformed = vec3(position.x*r,4.*position.y*t*(1.-t),position.z*r);
      glint = .43+.21*cos(26.*t+flow.z*3.)+.13*flow.z;
      // Stretch along the projected velocity until the rising stream breaks up.
      vec2 velocity = (mat3(modelViewMatrix) * vec3(
        position.x*(${landing}-${manifold}), 4.*position.y*(1.-2.*t), position.z*(${landing}-${manifold})
      )).xy;
      trail = vec2(velocity.x,-velocity.y) * (1.-flow.y)*(1.-smoothstep(.22,.49,t));
    `,
        )
        .replace(
          '#include <logdepthbuf_vertex>',
          `
      #include <logdepthbuf_vertex>
      float width = gl_PointSize * projectionMatrix[1][1] * (1.+.55*spread+.4*glint);
      gl_PointSize = clamp(width+gl_PointSize*projectionMatrix[1][1]*length(trail)*.83,1.65,18.);
      glint *= min(1.,width/1.65);
    `,
        )
    s.fragmentShader =
      'varying float glint; varying vec2 trail;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      vec2 p = gl_PointCoord-.5;
      vec2 axis = trail / max(.001,length(trail));
      vec2 lateral = p-axis*dot(p,axis);
      diffuseColor.a *= glint*(1.-smoothstep(.1,.5,length(p+1.8*length(trail)*lateral)));
    `,
      )
  }
  const jets = new T.Points(geo, drops)
  // The positions encode trajectories, not physical surfaces for ray tests.
  jets.raycast = () => {}
  jets.position.y = level
  return jets
}

export function courtyardFountain(parent) {
  const pool = group(parent, 6.8, 0, -10.05)
  const time = { value: 0 }
  const { sculpture, silhouette } = dancers()
  const jets = spray(time)
  const setBasinDetail = basin(pool, time)
  pool.add(sculpture, jets)
  const [x, z] = cscPoint(pool.position.x, pool.position.z)
  // Keep the trailing camera out of the figures. Both crossed spans
  // fit inside the raised basin's circular walking obstacle.
  sculpture.geometry.computeBoundingBox()
  const top = sculpture.geometry.boundingBox.max.y
  sculpture.userData.barriers = [0, Math.PI / 2].map((a) => [x, z, 3.2, a, level, top, 2.16])
  // The depth pass at takeoff cannot see the fine, distance-culled rods.
  const clearance = mesh(pool, new T.CircleGeometry(1.78, 16), 0, 0, top, 0)
  clearance.rotation.x = -Math.PI / 2
  clearance.layers.set(flightHeightLayer)
  clearance.userData.ground = true
  return (eye, seconds) => {
    time.value = seconds
    const distance2 = (eye.x - x) ** 2 + (eye.z - z) ** 2 + eye.y ** 2
    const close = distance2 < 30 ** 2
    setBasinDetail(close)
    sculpture.geometry.setDrawRange(0, close ? Infinity : silhouette)
    jets.visible = distance2 < 44 ** 2
    sculpture.visible = distance2 < 104 ** 2
  }
}
