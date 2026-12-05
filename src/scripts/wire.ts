// Project a stack of closed 3D curves, then interpolate each curve into a
// rounded screen. Both route icons and the project entrances use these meshes.
const {sin,cos,PI,abs,sign,pow} = Math
const steps = 60
const samples = Array.from({length:steps},(_,i)=>{
  const x = cos(i*2*PI/steps), y = sin(i*2*PI/steps)
  return {x, y, boxX: sign(x)*pow(abs(x),.19), boxY: sign(y)*pow(abs(y),.19)}
})

export function createWire(parent: HTMLElement, torus: boolean, echo = false) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  canvas.setAttribute('aria-hidden','true')
  canvas.className = echo ? 'echo' : 'wire'
  parent.append(canvas)
  const dpr = Math.min(devicePixelRatio,echo ? 1.25 : 2)
  const state = {spin:0, ax:0, ay:0, morph:0}
  function draw() {
    const {spin,ax,ay,morph} = state
    if(echo && (morph <= 0 || morph >= 1)) {
      canvas.hidden = true
      return
    }
    canvas.hidden = false
    const w = canvas.width, h = canvas.height
    ctx.clearRect(0,0,w,h)
    const fan = echo ? sin(PI*morph) : 0
    const radius = echo ? w*(.105+fan*.23) : w*.47
    const stepsZ = torus ? 64 : 30
    const a = .72+ay*.38+spin*.32
    const b = ax*.52+spin*1.12
    const roll = torus ? -.72+spin*.5 : -.21+spin*.32
    const color = ctx.createLinearGradient(.2*w,0,.68*w,h)
    color.addColorStop(.1,'#fff')
    color.addColorStop(.4,torus?'#f4e6c3':'#b3e8dd')
    color.addColorStop(.72,'#ffffff')
    color.addColorStop(1,torus?'#e1c898':'#a6cae3')
    ctx.strokeStyle = color
    ctx.globalAlpha = echo ? fan*.7 : .88
    ctx.lineWidth = echo ? dpr*.92 : Math.max(.58*dpr,w*.005)
    ctx.beginPath()
    for (let i=0; i<stepsZ; i++) {
      const t=i/stepsZ, theta=torus ? t*2*PI : .66+.57*sin(t*3.7-1)
      const f=echo ? Math.min(1,Math.max(0,morph*1.65-.24-t*.33)) : 0
      const scale=1+fan*(t-.5)*.32
      samples.forEach(({x,y,boxX,boxY},j)=>{
        const u = torus ? .64+x*.31 : boxX*.54
        const v = torus ? 0 : boxY*.54
        const z = torus ? y*.31 : (t-.5)*1.13
        const h1=u*cos(theta)-v*sin(theta), h2=u*sin(theta)+v*cos(theta)
        const ry=h2*cos(a)+z*sin(a)
        const rz=z*cos(a)-h2*sin(a)
        const rx=h1*cos(b)+rz*sin(b)
        const r=radius*(1-f)/(1-(rz*cos(b)-h1*sin(b))*.12)
        const px=w*.5+r*(rx*cos(roll)-ry*sin(roll))+w*f*(boxX*scale*(torus?.159:.408)+(torus?.1:-.04))
        const py=h*.5+r*(ry*cos(roll)+rx*sin(roll))+w*f*(boxY*scale*(torus?.336:.275))
        if (!j) ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
      })
      ctx.closePath()
    }
    ctx.stroke()
  }
  const resize = new ResizeObserver(()=>{
    canvas.width = Math.round(parent.clientWidth*dpr)
    canvas.height = Math.round(parent.clientHeight*dpr)
    draw()
  })
  resize.observe(parent)
  return {state,draw,remove:()=>{resize.disconnect();canvas.remove()}}
}
