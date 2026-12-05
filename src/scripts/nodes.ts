export const terrainWidth = 1120
export const terrainHeight = 560
const columns = 72
const rows = 17

// Draw the farthest rows first. The same colors and widths are used by the still.
export const terrainDepths = [
  { color: '#91afc0', line: .08, dot: .17, radius: .60 },
  { color: '#a1bac9', line: .13, dot: .28, radius: .73 },
  { color: '#aecbd3', line: .18, dot: .43, radius: .90 },
  { color: '#bfdadf', line: .24, dot: .62, radius: 1.07 },
  { color: '#d3eae6', line: .30, dot: .78, radius: 1.23 },
]

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function peak(x: number, z: number, centerX: number, centerZ: number, width: number, depth: number) {
  return Math.exp(-(((x - centerX) / width) ** 2 + ((z - centerZ) / depth) ** 2))
}

export const terrainMesh = Array.from({length: columns * rows}, (_, index) => {
  const column = index % columns
  const row = Math.floor(index / columns)
  // Nudge points off the grid without changing their neighbors.
  const depth = row / (rows - 1)
  const across = column / (columns - 1)
  const edge = (1 - smooth(across / .36)) * (
    .045 * Math.cos(depth * Math.PI * 2.4) + .022 * Math.sin(depth * Math.PI * 5)
  )
  const x = across + edge + .18 * Math.sin(index * 19.17) / (columns - 1)
  const width = .80 + .20 * smooth(x / .34) * smooth((1.19 - x) / .33)
  return {
    x,
    z: .5 + (depth - .5 + .01 * Math.cos(index * 8.73)) * width,
    band: Math.min(terrainDepths.length - 1, Math.floor(depth * terrainDepths.length)),
    across: column > 0 ? index - 1 : -1,
    back: row > 0 ? index - columns : -1,
  }
})

export function projectTerrain(time = 0, magnet?: {x: number; y: number; strength: number}) {
  const mainX = .72 + .065 * Math.sin(time * .82)
  const mainZ = .35 + .14 * Math.sin(time * .69 + .7)
  const ridgeX = .89 + .08 * Math.sin(time * .55 + 1.6)
  const ridgeZ = .64 + .14 * Math.cos(time * .73)
  const rise = 98 + 17 * Math.sin(time * .88 + 1.4)
  const crest = 63 + 24 * Math.sin(time * .70 - .4)
  return terrainMesh.map(({x, z}) => {
    // Two moving peaks, with smaller ridges between them. The slope dies out at the title.
    const height = 2.48 * smooth((x - .04) / .54) * (
      rise * peak(x, z, mainX, mainZ, .115, .23) +
      crest * peak(x, z, ridgeX, ridgeZ, .120, .18) +
      (35 + 14 * Math.sin(time * .62 + 2.1)) *
        peak(x, z, .48 + .065 * Math.sin(time * .66), .64, .135, .23) +
      24 * peak(x, z, .27 + .06 * Math.sin(time * .48), .49, .15, .26) +
      6 * Math.sin(x * 35 + z * 17 - time * 1.6) * Math.sin(z * 9 + time * .53)
    )
    let px = 560 + (x - .5) * (942 + z * 22) + (z - .5) * 60
    let py = 390 + z * 109 + (x - .5) * 15 - height
    let attraction = 0
    if (magnet) {
      const dx = magnet.x - px
      const dy = magnet.y - py
      const distance = Math.hypot(dx, dy)
      attraction = smooth(1 - distance / 105) * magnet.strength
      px += dx * attraction * .80
      py += dy * attraction * .80
    }
    return {x:px,y:py,attraction}
  })
}

export function terrainStill() {
  const paths = terrainDepths.map(style => ({...style, links:'', dots:''}))
  const points = projectTerrain().map(({x,y})=>x.toFixed(1)+' '+y.toFixed(1))
  terrainMesh.forEach(({band, across, back}, i)=>{
    const path = paths[band]
    if (across >= 0) path.links += 'M'+points[across]+'L'+points[i]
    if (back >= 0) path.links += 'M'+points[back]+'L'+points[i]
    path.dots += 'M'+points[i]+'h.01'
  })
  return paths
}
