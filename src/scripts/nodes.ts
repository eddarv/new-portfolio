// A half-twisted strip. Its final cross section connects in reverse order.
const count = 42, rails = 5
const mesh = Array.from({length: count*rails},(_,i)=>{
  const t = Math.floor(i/rails)*Math.PI*2/count
  const s = (i%rails-2)*.2
  const r = 1+s*Math.cos(t*.5)
  return [r*Math.cos(t),r*Math.sin(t),s*Math.sin(t*.5)]
})

// Batch the projection into five depth bands for both Astro's still and GSAP.
export function projectNodes(mx=0, my=0, turn=0) {
  const bands = Array.from({length:5},()=>({links:'',dots:''}))
  const yaw = .42 + mx*1.14 + turn
  const pitch = 1.04 - my*.74
  const roll = -.49 + mx*.25
  const points = mesh.map(([x,y,z])=>{
    const u = x*Math.cos(yaw)+z*Math.sin(yaw)
    const k = z*Math.cos(yaw)-x*Math.sin(yaw)
    const v = y*Math.cos(pitch)-k*Math.sin(pitch)
    const distance = y*Math.sin(pitch)+k*Math.cos(pitch)
    const scale = 111/(1-distance*.18)
    const px = scale*(u*Math.cos(roll)-v*Math.sin(roll))
    const py = scale*(u*Math.sin(roll)+v*Math.cos(roll))
    return {point:px.toFixed(1)+' '+py.toFixed(1),
      band:Math.min(4,Math.max(0,Math.round(distance*1.8+2)))}
  })
  points.forEach(({point,band},i)=>{
    const next = i+rails<points.length ? i+rails : rails-1-i%rails
    bands[band].links += 'M'+points[next].point+'L'+point
    if (i%rails) bands[band].links += 'L'+points[i-1].point
    bands[band].dots += 'M'+point+'h.01'
  })
  return bands
}

export function bindNodes(element:HTMLElement) {
  const paths = element.querySelectorAll('path')
  const state = {mx:0,my:0,turn:0}
  function draw() {
    projectNodes(state.mx,state.my,state.turn).forEach(({links,dots},i)=>{
      paths[2*i].setAttribute('d',links)
      paths[2*i+1].setAttribute('d',dots)
    })
  }
  return {draw,state,reset:()=>{state.mx=state.my=state.turn=0; draw()}}
}
