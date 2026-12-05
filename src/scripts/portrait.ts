import { playback, reduced } from './playback'
import fragmentShader from './portrait.frag?raw'
import vertexShader from './portrait.vert?raw'

const frame = document.querySelector<HTMLElement>('#portrait')!
const poster = frame.querySelector('img')!
const video = frame.querySelector('video')
const toggle = document.querySelector<HTMLButtonElement>('#portrait-toggle')
const enableVideo = video && toggle && playback(video, toggle, 'portrait light loop', frame.dataset.auto === 'on')

async function initialize() {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { antialias: false })
  if (!context) return
  const [T] = await Promise.all([import('./portrait-gl'), poster.decode()])
  const maps = new T.TextureLoader()
  const [depth, mask] = await Promise.all([frame.dataset.depth!, frame.dataset.mask!].map(
    url => url ? maps.loadAsync(url).catch(() => null) : null
  ))
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  const still = new T.Texture(poster)
  still.generateMipmaps = false
  still.minFilter = T.LinearFilter
  still.needsUpdate = true
  const movie = video && new T.VideoTexture(video)
  const target = new T.Vector2()
  const lens = new T.Vector2()
  const size = new T.Vector2()
  const uniforms = {
    relief: { value: depth }, face: { value: mask }, travel: { value: 0 },
    size: { value: size }, lens: { value: lens },
    crop: { value: new T.Vector2() }, offset: { value: new T.Vector2() },
    source: { value: still as import('three').Texture },
    speed: { value: 0 }, drift: { value: 0 }, amount: { value: 0 },
    eye: { value: Number(frame.dataset.eye) },
  }
  const material = new T.ShaderMaterial({
    uniforms, fragmentShader, vertexShader,
  })
  const scene = new T.Scene()
  const camera = new T.Camera()
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2, 160, 96), material))
  canvas.hidden = true
  canvas.setAttribute('aria-hidden', 'true')
  frame.append(canvas)

  let visible = false
  let active = false
  let faded = false
  let hovered = false
  let pulse = 0
  let request = 0
  let last = 0

  function resize() {
    const width = frame.clientWidth, height = frame.clientHeight
    size.set(width, height)
    renderer.setSize(width, height, false)
    // Match CSS object-fit: cover in UV space, accounting for the inverted Y axis.
    const [x,y] = getComputedStyle(poster).objectPosition.split(' ').map(parseFloat)
    const aspect = video && !video.hidden ? video.videoWidth/video.videoHeight : poster.naturalWidth/poster.naturalHeight
    const r = width / height / aspect
    const crop = uniforms.crop.value.set(Math.min(1, r), Math.min(1, 1/r))
    uniforms.offset.value.set((1-crop.x)*x/100, (1-crop.y)*(1-y/100))
    wake()
  }

  function wake() {
    if (!request && active) request = requestAnimationFrame(render)
  }

  function render(now: number) {
    request = 0
    const dt = Math.min(36, Math.max(1, now-last))
    last = now
    const {amount, speed, drift, source} = uniforms
    const goal = hovered || now < pulse ? 1 : 0
    amount.value += (goal-amount.value) * (1-Math.exp(-dt/94))
    uniforms.travel.value = Number(frame.dataset.travel || 0)
    if (!goal && amount.value < .004 && !uniforms.travel.value) {
      canvas.hidden = true
      return
    }
    const dx = (target.x-lens.x)*size.x
    const dy = (target.y-lens.y)*size.y
    lens.lerp(target, 1-Math.exp(-dt/43))
    const damping = 1-Math.exp(-dt/81)
    speed.value += (Math.min(1, Math.hypot(dx,dy)/32)-speed.value)*damping
    drift.value += (Math.tanh(dx/27)-drift.value)*damping
    const playing = movie && video && !video.hidden && video.readyState >= 2
    source.value = playing ? movie : still
    renderer.render(scene, camera)
    canvas.hidden = false
    if (playing || now < pulse || Math.abs(goal-amount.value)>.001 || speed.value>.001 || Math.abs(dx)+Math.abs(dy)>.1) wake()
  }

  function point(e: PointerEvent) {
    const box = frame.getBoundingClientRect()
    target.set((e.clientX-box.left)/box.width, 1-(e.clientY-box.top)/box.height)
    if (canvas.hidden) lens.copy(target)
    wake()
  }
  frame.onpointermove = e => {
    if (!active || e.pointerType === 'touch') return
    hovered = true
    point(e)
  }
  const leave = () => { hovered = false; wake() }
  frame.onpointerleave = leave
  window.addEventListener('blur', leave)
  let touch: PointerEvent | undefined
  frame.onpointerdown = e => { if (e.pointerType === 'touch') touch = e }
  frame.onpointercancel = () => { touch = undefined; leave() }
  frame.onpointerup = e => {
    if (active && touch?.pointerId === e.pointerId && e.timeStamp-touch.timeStamp < 450 &&
        Math.hypot(e.clientX-touch.clientX,e.clientY-touch.clientY) < 10) {
      hovered = false
      pulse = performance.now()+490
      point(e)
    }
    touch = undefined
  }

  function sync() {
    active = visible && !faded && !document.hidden && !reduced.matches && !context!.isContextLost()
    const gl = context!.isContextLost() ? 'off' : 'on'
    if (document.body.dataset.gl !== gl) {
      document.body.dataset.gl = gl
      document.dispatchEvent(new Event('gl-status'))
    }
    enableVideo?.(!faded && !context!.isContextLost())
    if (active) wake()
    if (!active) {
      cancelAnimationFrame(request)
      request = pulse = 0
      hovered = false
      canvas.hidden = true
      uniforms.amount.value = uniforms.speed.value = uniforms.drift.value = 0
    }
  }
  video?.addEventListener('playing', resize)
  frame.addEventListener('portrait-scroll', () => {
    // Perspective can leave the frame's bounding box visible after the scene
    // has faded. Stop both video decoding and shader work at that point.
    const hidden = Number(frame.dataset.travel || 0) >= .76
    if (hidden !== faded) { faded = hidden; sync() }
    wake()
  })
  video?.addEventListener('pause', resize)
  canvas.addEventListener('webglcontextlost', sync)
  canvas.addEventListener('webglcontextrestored', sync)
  new ResizeObserver(resize).observe(frame)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(frame)
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
}

function start() {
  if (reduced.matches) return
  reduced.removeEventListener('change', start)
  initialize().catch(() => enableVideo?.(false))
}
reduced.addEventListener('change', start)
start()
