import { gsap } from 'gsap'
import type { profile } from '../data/portfolio'

// During a turn the slits progressively expose the next photograph.
// At each stop they close completely, leaving just one clear view.
export function bindTurn(photo: HTMLElement, signal: AbortSignal) {
  const {src, rows, columns, rest, inset}: typeof profile.turn = JSON.parse(photo.dataset.turn!)
  const count = rows * columns
  const range = photo.querySelector('input')!
  const label = photo.querySelector('label')!
  const sheet = new Image()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !src || count < 2) return () => {}
  let current = rest
  const angle = {value: rest}

  async function load() {
    sheet.src = src
    try { await sheet.decode() } catch { return }
    if (signal.aborted) return
    const tileW = Math.floor(sheet.naturalWidth / columns)
    const tileH = Math.floor(sheet.naturalHeight / rows)
    const w = tileW-2*inset, h = tileH-2*inset
    if (w<=0 || h<=0) return
    canvas.width = w
    canvas.height = h
    canvas.hidden = true
    canvas.setAttribute('aria-hidden','true')
    photo.append(canvas)
    label.hidden = false
    const brush = ctx!
    const frame = (i:number) => brush.drawImage(sheet,
      (i%columns)*tileW+inset, Math.floor(i/columns)*tileH+inset,w,h,0,0,w,h)

    function draw() {
      canvas.hidden = angle.value === rest
      if(canvas.hidden) return
      const index = Math.floor(angle.value)
      const fraction = angle.value-index
      frame(index)
      if(!fraction) return
      const pitch = Math.max(4,Math.round(w/84))
      brush.save()
      brush.beginPath()
      for(let x=0; x<w; x+=pitch){
        const open = Math.min(1,Math.max(0,fraction*1.48-.48*x/w))
        brush.rect(x,0,pitch*open,h)
      }
      brush.clip()
      frame(index+1)
      brush.restore()
    }

    function seek(to:number) {
      if (to===current) return
      current=to
      range.value=String(to)
      gsap.to(angle,{value:to,ease:'power2.inOut',overwrite:true,
        duration:Math.min(.7,.22+.1*Math.abs(angle.value-to)),onUpdate:draw})
    }
    function follow(event:PointerEvent) {
      if (label.contains(event.target as Node)) return
      const rect=photo.getBoundingClientRect()
      const x=(event.clientX-rect.left)/rect.width
      seek(Math.min(count-1,Math.max(0,Math.floor(x*count))))
    }
    range.addEventListener('input',()=>seek(range.valueAsNumber),{signal})
    range.addEventListener('blur',()=>seek(rest),{signal})
    photo.addEventListener('pointerdown',follow,{signal})
    photo.addEventListener('pointermove',follow,{signal})
    photo.addEventListener('pointercancel',()=>seek(rest),{signal})
    photo.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='touch' && document.activeElement!==range) seek(rest)
    },{signal})
    window.addEventListener('blur',()=>seek(rest),{signal})
  }

  const observer = new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting) {
      observer.disconnect()
      void load()
    }
  },{rootMargin:'400px'})
  observer.observe(photo)
  return () => {
    observer.disconnect()
    gsap.killTweensOf(angle)
    canvas.remove()
    range.value=String(rest)
    label.hidden=true
  }
}
