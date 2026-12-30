/**
 * Draw the maps for the es, us, ca-en and ca-fr A ads into creatives/maps/. Run `node creatives/make-maps.mjs`.
 * maps/uk.svg is the approved art and is not generated here.
 * Coastlines are from world-atlas 10m. Dots are a hex lattice on land; a magenta boundary is the outer edge of the
 * cells picked for a place. Lakes, rivers and region outlines are APPROXIMATE, entered by hand.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { geoConicConformal, geoContains, geoDistance, geoGraticule, geoPath } from 'd3-geo'
import { feature, merge, mesh } from 'topojson-client'
import { canadaMap } from '../src/content/canadaMap.ts'

const require = createRequire(import.meta.url)
const world = JSON.parse(readFileSync(require.resolve('world-atlas/countries-10m.json'), 'utf8'))
const countries = world.objects.countries
// A coarser atlas for the widest map, where 10m coastlines turn the Arctic islands into noise.
const coarse = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'))
const WIDTH = 1080

const only = (...ids) => countries.geometries.filter((g) => ids.includes(g.id))
const shapeOf = (id) => feature(world, only(id)[0])

/** Comunidad de Madrid, the same outline as in scripts/generate-map.mjs. */
const MADRID = [
  [-3.57, 41.16], [-3.45, 41.07], [-3.48, 40.95], [-3.53, 40.82], [-3.43, 40.72], [-3.22, 40.66], [-3.16, 40.48],
  [-3.06, 40.36], [-3.08, 40.18], [-3.18, 40.07], [-3.42, 40.08], [-3.62, 39.98], [-3.76, 40.1], [-3.92, 40.2],
  [-4.15, 40.21], [-4.32, 40.2], [-4.58, 40.24], [-4.4, 40.42], [-4.34, 40.58], [-4.15, 40.67], [-4.02, 40.8],
  [-3.82, 40.98], [-3.69, 41.08],
]

const GREAT_LAKES = [
  // Superior
  [[-92.1, 46.75], [-91.4, 47.25], [-90.3, 47.75], [-89.3, 48.0], [-89.2, 48.4], [-88.4, 48.35], [-88.3, 48.85],
   [-87.3, 48.75], [-86.4, 48.75], [-85.9, 48.2], [-84.8, 47.95], [-85.0, 47.55], [-84.6, 47.25], [-84.5, 46.5],
   [-85.1, 46.75], [-86.2, 46.65], [-87.0, 46.5], [-87.7, 46.8], [-87.8, 47.45], [-88.5, 47.3], [-88.9, 46.95],
   [-89.8, 46.8], [-90.6, 46.6], [-91.2, 46.85]],
  // Michigan
  [[-87.8, 41.75], [-87.3, 41.6], [-86.6, 41.85], [-86.2, 42.4], [-86.25, 43.0], [-86.5, 43.7], [-86.2, 44.2],
   [-86.1, 44.9], [-85.6, 45.2], [-85.4, 44.8], [-85.0, 45.4], [-84.8, 45.8], [-85.5, 46.05], [-86.3, 45.9],
   [-86.6, 45.7], [-87.1, 45.7], [-87.6, 45.1], [-87.9, 44.7], [-87.95, 44.55], [-87.4, 44.85], [-87.5, 44.2],
   [-87.9, 43.4], [-87.9, 42.5]],
  // Huron and Georgian Bay
  [[-84.7, 45.85], [-84.0, 46.0], [-83.0, 46.2], [-82.0, 46.1], [-81.2, 46.0], [-80.6, 45.7], [-80.0, 45.2],
   [-79.85, 44.8], [-80.4, 44.6], [-81.0, 44.65], [-81.1, 44.95], [-81.65, 45.25], [-81.3, 44.6], [-81.7, 44.2],
   [-81.75, 43.6], [-82.4, 43.05], [-82.65, 43.6], [-82.8, 44.0], [-83.3, 43.9], [-83.9, 43.65], [-83.85, 44.0],
   [-83.3, 44.35], [-83.4, 45.1], [-84.0, 45.45]],
  // Erie
  [[-83.45, 41.75], [-82.7, 41.45], [-81.8, 41.5], [-80.6, 41.95], [-79.6, 42.4], [-78.9, 42.85], [-79.8, 42.85],
   [-80.4, 42.6], [-81.3, 42.65], [-81.9, 42.3], [-82.5, 42.0], [-83.1, 42.05]],
  // Ontario
  [[-79.8, 43.3], [-79.05, 43.25], [-77.8, 43.35], [-76.9, 43.3], [-76.3, 43.55], [-76.2, 43.9], [-76.5, 44.2],
   [-77.1, 43.9], [-78.0, 43.95], [-78.9, 43.85], [-79.4, 43.65]],
]

// d3 reads a ring's direction on the sphere, so a ring that covers more than a hemisphere is the wrong way round.
function polygon(ring) {
  const make = (points) => ({ type: 'Polygon', coordinates: [[...points, points[0]]] })
  return geoContains(make(ring), [0, -89]) ? make([...ring].reverse()) : make(ring)
}

const RIVERS = [
  // St Lawrence, Cornwall to below Quebec City
  [[-74.75, 45.0], [-74.2, 45.2], [-73.6, 45.45], [-73.45, 45.7], [-73.1, 46.05], [-72.55, 46.33], [-72.0, 46.6],
   [-71.3, 46.78], [-70.95, 46.9]],
  // Ottawa River
  [[-77.3, 46.0], [-76.7, 45.7], [-76.2, 45.5], [-75.7, 45.45], [-74.9, 45.62], [-74.35, 45.56], [-73.95, 45.42],
   [-73.6, 45.45]],
  // Saguenay, Lac Saint-Jean to Tadoussac
  [[-71.75, 48.55], [-71.25, 48.43], [-70.9, 48.42], [-70.4, 48.33], [-69.72, 48.13]],
]
const LAC_SAINT_JEAN = [
  [-72.3, 48.55], [-72.25, 48.68], [-72.1, 48.76], [-71.9, 48.74], [-71.75, 48.65], [-71.68, 48.55], [-71.8, 48.45],
  [-71.95, 48.42], [-72.1, 48.44], [-72.2, 48.5],
]

// A Catmull-Rom curve through the points, so a hand-entered river bends instead of turning corners.
function smooth(points) {
  return points.slice(0, -1).flatMap((b, i) => {
    const [a, c, d] = [points[i - 1] ?? b, points[i + 1], points[i + 2] ?? points[i + 1]]
    return Array.from({ length: 8 }, (_, step) => {
      const t = step / 8
      return [0, 1].map(
        (k) =>
          b[k] +
          0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))),
      )
    })
  }).concat([points.at(-1)])
}

const HEX = [[0, -1], [Math.sqrt(3) / 2, -0.5], [Math.sqrt(3) / 2, 0.5], [0, 1], [-Math.sqrt(3) / 2, 0.5], [-Math.sqrt(3) / 2, -0.5]]
const n = (v) => Math.round(v * 10) / 10

/** The outer edges of a set of hex cells, as closed SVG paths. */
function outline(cells, spacing) {
  const r = spacing / Math.sqrt(3)
  const edges = new Map()
  for (const [x, y] of cells) {
    const corners = HEX.map(([dx, dy]) => [n(x + dx * r), n(y + dy * r)])
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 6]
      // Neighbouring cells share an edge in opposite directions, give or take rounding.
      const key = [n((a[0] + b[0]) / 2), n((a[1] + b[1]) / 2)].map(Math.round).join()
      if (edges.has(key)) edges.delete(key)
      else edges.set(key, [a, b])
    })
  }
  const left = [...edges.values()]
  let d = ''
  while (left.length) {
    const [start, end] = left.shift()
    const loop = [start, end]
    for (;;) {
      const tip = loop[loop.length - 1]
      const i = left.findIndex(([a]) => Math.hypot(a[0] - tip[0], a[1] - tip[1]) < 1)
      if (i < 0) break
      loop.push(left.splice(i, 1)[0][1])
    }
    loop.pop()
    d += `M${loop.map((p) => p.join(',')).join('L')}Z`
  }
  return d
}

/**
 * height: of the map window. view: conic projection with `centre` in the middle of the window at `scale`.
 * land: countries merged into one coastline. dotted: whether a [lon, lat] gets a grey dot.
 * areas: one test per boundary. anchor: the [lon, lat] the lattice is centred on.
 */
function draw({ file, note, height, centre, scale, parallels, land, lakes = [], rivers = [], borders, graticule, spacing, dot, areas, anchor, atlas = world }) {
  const projection = geoConicConformal()
    .rotate([-centre[0], 0])
    .parallels(parallels)
    .scale(scale)
    .translate([0, 0])
  const [cx, cy] = projection(centre)
  projection.translate([WIDTH / 2 - cx, height / 2 - cy]).clipExtent([[-20, -20], [WIDTH + 20, height + 20]]).precision(0.1)
  const path = geoPath(projection).digits(1)

  const water = lakes.map(polygon)
  const row = (spacing * Math.sqrt(3)) / 2
  const [ax, ay] = projection(anchor)
  const grey = []
  const picked = areas.map(() => [])
  for (let j = Math.floor(-ay / row); ay + j * row < height + row; j++) {
    const y = ay + j * row
    const start = (((ax + ((((j % 2) + 2) % 2) * spacing) / 2) % spacing) + spacing) % spacing
    for (let x = start - spacing; x < WIDTH + spacing; x += spacing) {
      const point = projection.invert([x, y])
      if (!dot.on(point) || water.some((lake) => geoContains(lake, point))) continue
      const at = areas.findIndex((inside) => inside(point))
      if (at < 0) grey.push([x, y])
      else picked[at].push([x, y])
    }
  }
  // Water inside an area would leave a hole in its boundary, so a cell with four picked neighbours joins it.
  const around = [[1, 0], [-1, 0], [0.5, 1], [-0.5, 1], [0.5, -1], [-0.5, -1]]
  for (const cells of picked) {
    const has = (x, y) => cells.some((c) => Math.hypot(c[0] - x, c[1] - y) < 1)
    for (let grown = true; grown; ) {
      grown = false
      for (const [x, y] of [...cells]) {
        for (const [dx, dy] of around) {
          const gap = [x + dx * spacing, y + dy * row]
          if (has(...gap) || around.filter(([a, b]) => has(gap[0] + a * spacing, gap[1] + b * row)).length < 4) continue
          cells.push(gap)
          grown = true
        }
      }
    }
  }
  if (picked.some((cells) => !cells.length)) throw new Error(`${file}: a boundary has no cells`)

  const circles = (list, r) => list.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}"/>`).join('')
  const boundaries = picked.map((cells) => outline(cells, spacing))
  const svg = [
    `<!-- Generated by creatives/make-maps.mjs. Do not edit. ${note} -->`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}">`,
    `<rect width="${WIDTH}" height="${height}" fill="#CFE3EF"/>`,
    `<path d="${path(merge(atlas, land))}" fill="#fff" stroke="#1F6F9F" stroke-width="3" stroke-linejoin="round"/>`,
    ...water.map((lake) => `<path d="${path(lake)}" fill="#CFE3EF" stroke="#1F6F9F" stroke-width="3" stroke-linejoin="round"/>`),
    `<path d="${path(geoGraticule().extent(graticule.extent).step(graticule.step)())}" fill="none" stroke="#1F6F9F" stroke-width="2" opacity=".3"/>`,
    borders ? `<path d="${path(borders)}" fill="none" stroke="#7B8794" stroke-width="2.5" stroke-linejoin="round"/>` : '',
    // Lakes again, over the border lines that cross them.
    ...(borders ? water.map((lake) => `<path d="${path(lake)}" fill="#CFE3EF" stroke="#1F6F9F" stroke-width="3" stroke-linejoin="round"/>`) : []),
    ...rivers.map((points) => `<path d="${path({ type: 'LineString', coordinates: smooth(points) })}" fill="none" stroke="#1F6F9F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
    `<g fill="#7B8794">${circles(grey, dot.r)}</g>`,
    ...boundaries.map((d) => `<path d="${d}" fill="#FBEAF2"/>`),
    `<g fill="#B0125B">${circles(picked.flat(), dot.picked)}</g>`,
    ...boundaries.map((d) => `<path d="${d}" fill="none" stroke="#B0125B" stroke-width="${dot.line}"/>`),
    '</svg>',
  ].filter(Boolean)
  writeFileSync(new URL(`maps/${file}`, import.meta.url), svg.join('\n') + '\n')
  console.log(`${file}: ${grey.length} grey dots, cells per boundary ${picked.map((c) => c.length).join(', ')}`)
}

const near = ([lon, lat], km) => (point) => geoDistance([lon, lat], point) * 6371 <= km
const onAny = (shapes) => (point) => shapes.some((shape) => geoContains(shape, point))

const spain = shapeOf('724')
const madrid = polygon(MADRID)
draw({
  file: 'es.svg',
  note: 'The Iberian peninsula; the boundary is the Comunidad de Madrid.',
  height: 662,
  centre: [-3.4, 39.9],
  scale: 4720,
  parallels: [37, 43],
  // Spain, Portugal, France, Andorra, Morocco, Algeria.
  land: only('724', '620', '250', '020', '504', '012'),
  borders: mesh(world, { type: 'GeometryCollection', geometries: only('724', '620', '250', '020', '504', '012') }, (a, b) => a !== b),
  graticule: { extent: [[-16, 32], [10, 48]], step: [2, 2] },
  spacing: 17,
  dot: { on: onAny([spain]), r: 2.8, picked: 5, line: 6 },
  areas: [(point) => geoContains(madrid, point)],
  anchor: [-3.7, 40.45],
})

const NORTH_AMERICA = only('840', '124', '484', '192', '044') // US, Canada, Mexico, Cuba, Bahamas.
const landBorders = mesh(world, { type: 'GeometryCollection', geometries: only('840', '124', '484') }, (a, b) => a !== b)

draw({
  file: 'us.svg',
  note: 'The contiguous US; Canada and Mexico are left plain. Each boundary is one unnamed city.',
  height: 640,
  centre: [-96, 38.4],
  scale: 1360,
  parallels: [29.5, 45.5],
  land: NORTH_AMERICA,
  lakes: GREAT_LAKES,
  borders: landBorders,
  graticule: { extent: [[-160, 10], [-30, 70]], step: [10, 10] },
  spacing: 18,
  dot: { on: onAny([shapeOf('840')]), r: 2.8, picked: 5.4, line: 7 },
  areas: [
    near([-122.3, 47.4], 190), // north west
    near([-117.9, 34.4], 220), // south west
    near([-104.9, 39.7], 175), // mountains
    near([-96.9, 32.6], 210), // southern plains
    near([-87.9, 41.7], 200), // lake shore
    near([-74.0, 41.0], 190), // Atlantic coast
    near([-84.3, 33.7], 180), // south east
  ],
  anchor: [-96.9, 32.6],
})

// City positions are the ones the planner's Canada map uses.
const cityAt = (id, km) => near([canadaMap.cities[id].lon, canadaMap.cities[id].lat], km)

draw({
  file: 'ca-en.svg',
  note: 'Canada from coast to coast; the US is left plain. Each boundary is one unnamed city.',
  height: 640,
  centre: [-95.5, 55.5],
  scale: 1220,
  parallels: [49, 70],
  // Canada, US, Greenland.
  atlas: coarse,
  land: coarse.objects.countries.geometries.filter((g) => ['124', '840', '304'].includes(g.id)),
  lakes: GREAT_LAKES,
  borders: mesh(coarse, { type: 'GeometryCollection', geometries: coarse.objects.countries.geometries.filter((g) => ['124', '840'].includes(g.id)) }, (a, b) => a !== b),
  graticule: { extent: [[-170, 30], [-20, 80]], step: [10, 10] },
  spacing: 18,
  dot: { on: onAny([feature(coarse, coarse.objects.countries.geometries.find((g) => g.id === '124'))]), r: 2.8, picked: 5.4, line: 7 },
  areas: [
    cityAt('vancouver', 165),
    cityAt('calgary', 165),
    cityAt('winnipeg', 165),
    cityAt('toronto', 165),
    cityAt('montreal', 165),
    cityAt('halifax', 165),
  ],
  anchor: [canadaMap.cities.winnipeg.lon, canadaMap.cities.winnipeg.lat],
})

draw({
  file: 'ca-fr.svg',
  note: 'Southern Quebec and the St Lawrence. Boundaries are rough city areas.',
  height: 640,
  centre: [-71.35, 46.95],
  scale: 6900,
  parallels: [45, 49],
  land: only('124', '840'),
  lakes: [LAC_SAINT_JEAN],
  rivers: RIVERS,
  graticule: { extent: [[-84, 40], [-56, 54]], step: [2, 1] },
  spacing: 19,
  dot: { on: onAny([shapeOf('124'), shapeOf('840')]), r: 2.8, picked: 5.8, line: 7 },
  areas: [
    near([-73.65, 45.55], 58), // Montreal
    near([-71.3, 46.85], 43), // Quebec City
    near([-75.75, 45.55], 35), // Gatineau
    near([-71.9, 45.4], 33), // Sherbrooke
    near([-72.65, 46.45], 29), // Trois-Rivieres
    near([-71.15, 48.4], 35), // Saguenay
  ],
  anchor: [-73.65, 45.55],
})
