import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { profile } from '../data/portfolio'

// During a turn the slits progressively expose the next photograph.
// At each stop they close completely, leaving just one clear view.
export function bindTurn(photo: HTMLElement, signal: AbortSignal) {
  const {src, rows, columns, rest, inset}: typeof profile.turn = JSON.parse(photo.dataset.turn!)
  const last = rows * columns - 1
  const sheet = new Image()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !src || last < 1) return () => {}
  const scroll = {angle: rest}
  const pointer = {angle: rest, weight: 0}
  let scrollTween: gsap.core.Tween | undefined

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
    const brush = ctx!
    function frame(index:number) {
      brush.drawImage(sheet, (index % columns) * tileW + inset,
        Math.floor(index / columns) * tileH + inset, w, h, 0, 0, w, h)
    }

    function draw() {
      const angle = gsap.utils.clamp(0, last, scroll.angle + (pointer.angle - scroll.angle) * pointer.weight)
      canvas.hidden = angle === rest
      if(canvas.hidden) return
      const index = Math.floor(angle)
      const fraction = angle-index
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

    scrollTween = gsap.fromTo(scroll, {angle:0}, {
      angle:last, ease:'none', onUpdate:draw,
      scrollTrigger:{trigger:photo,start:'top 92%',end:'bottom 18%',scrub:.32},
    })
    ScrollTrigger.refresh()

    const seek = gsap.quickTo(pointer,'angle',{duration:.32,ease:'power2.out',onUpdate:draw})
    const blend = gsap.quickTo(pointer,'weight',{duration:.4,ease:'power2.out',onUpdate:draw})
    let hovering = false
    function follow(event:PointerEvent) {
      if (event.pointerType === 'touch') return
      const rect=photo.getBoundingClientRect()
      const x=(event.clientX-rect.left)/rect.width
      seek(gsap.utils.clamp(0, last, (x-.04)/.92*last))
      if (!hovering) {
        hovering = true
        blend(1)
      }
    }
    const reset = () => {
      hovering = false
      blend(0)
    }
    photo.addEventListener('pointerenter',follow,{signal})
    photo.addEventListener('pointermove',follow,{signal})
    photo.addEventListener('pointercancel',reset,{signal})
    photo.addEventListener('pointerleave',reset,{signal})
    window.addEventListener('blur',reset,{signal})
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
    scrollTween?.scrollTrigger?.kill()
    scrollTween?.kill()
    gsap.killTweensOf(pointer)
    canvas.remove()
  }
}
