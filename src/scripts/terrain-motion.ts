import { reduced } from './playback'
import { projectTerrain, terrainDepths, terrainHeight, terrainMesh, terrainWidth } from './nodes'

export function animateTerrain(element: HTMLElement) {
  const still = element.querySelector('svg')!
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const brush = context
  canvas.width = canvas.height = 0
  canvas.hidden = true
  element.append(canvas)

  const rowsByDepth = terrainDepths.map((_, band) => terrainMesh.flatMap((node, index) =>
    node.band === band ? [index] : []
  ))
  const magnet = {x: 0, y: 0, strength: 0}
  let pointer: {clientX: number; clientY: number} | undefined
  let visible = false
  let lastTime: number | undefined
  let time = 0
  let request = 0

  function draw() {
    const points = projectTerrain(time, magnet.strength > .001 ? magnet : undefined)
    brush.clearRect(0, 0, terrainWidth, terrainHeight)
    terrainDepths.forEach(({color, line, dot, radius}, band) => {
      const indices = rowsByDepth[band]
      brush.strokeStyle = brush.fillStyle = color
      brush.globalAlpha = line
      brush.lineWidth = .65
      brush.beginPath()
      for (const index of indices) {
        const {x,y} = points[index]
        const {across,back} = terrainMesh[index]
        for (const neighbor of [across,back]) {
          if (neighbor < 0) continue
          brush.moveTo(x,y)
          brush.lineTo(points[neighbor].x,points[neighbor].y)
        }
      }
      brush.stroke()

      brush.globalAlpha = dot
      brush.beginPath()
      for (const index of indices) {
        const {x,y,attraction} = points[index]
        const size = radius + attraction * .80
        brush.moveTo(x + size,y)
        brush.arc(x,y,size,0,Math.PI*2)
      }
      brush.fill()
    })
    brush.fillStyle = '#e9e9d8'
    points.forEach(({x,y,attraction}, index) => {
      if (attraction < .025) return
      const {dot,radius} = terrainDepths[terrainMesh[index].band]
      brush.globalAlpha = attraction * dot * .85
      brush.beginPath()
      brush.arc(x,y,radius + attraction * .9,0,Math.PI*2)
      brush.fill()
    })
  }

  function render(now: number) {
    const delta = Math.min(42, now - (lastTime ?? now))
    lastTime = now
    time += delta / 1000
    let active = false
    if (pointer) {
      const rect = element.getBoundingClientRect()
      const x = (pointer.clientX - rect.left) / rect.width
      const y = (pointer.clientY - rect.top) / rect.height
      active = x >= 0 && x <= 1 && y >= 0 && y <= 1
      if (active) {
        const follow = magnet.strength < .01 ? 1 : 1 - Math.exp(-delta / 54)
        magnet.x += (x * terrainWidth - magnet.x) * follow
        magnet.y += (y * terrainHeight - magnet.y) * follow
      }
    }
    magnet.strength += (Number(active) - magnet.strength) * (1 - Math.exp(-delta / 145))
    draw()
    request = requestAnimationFrame(render)
  }

  function sync() {
    if (visible && !document.hidden && !reduced.matches) {
      if (!request) request = requestAnimationFrame(render)
    } else {
      cancelAnimationFrame(request)
      request = 0
      magnet.strength = 0
      lastTime = undefined
    }
    const showCanvas = !reduced.matches && canvas.width > 0 && canvas.height > 0
    canvas.hidden = !showCanvas
    still.style.visibility = showCanvas ? 'hidden' : ''
  }

  new ResizeObserver(([entry]) => {
    const {width,height} = entry.contentRect
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    brush.setTransform(canvas.width / terrainWidth, 0, 0, canvas.height / terrainHeight, 0, 0)
    if (canvas.width && canvas.height) draw()
    sync()
  }).observe(element)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(element)
  const header = element.parentElement!
  header.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') pointer = event
  })
  const release = () => { pointer = undefined }
  header.addEventListener('pointerleave', release)
  header.addEventListener('pointercancel', release)
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
}
