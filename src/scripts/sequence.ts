import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createWire } from './wire'
import { bindNodes } from './nodes'
import { bindTurn } from './turn'

gsap.registerPlugin(ScrollTrigger)

const frame = document.querySelector<HTMLElement>('#portrait')!
const root = document.documentElement
const all = (selector: string) => document.querySelectorAll<HTMLElement>(selector)
const smooth = (v: number) => {
  const p = Math.min(1, Math.max(0, v))
  return p*p*(3-2*p)
}

// Scroll and pointer animate separate variables so they never fight for a transform.
export function animate() {
  const cleanup: (()=>void)[] = []
  const events = new AbortController()
  const opts = {signal: events.signal}
  root.classList.add('kinetic')
  cleanup.push(bindTurn(document.querySelector<HTMLElement>('.profile-photo')!, opts.signal))
  const desktop = matchMedia('(hover:hover) and (pointer:fine)').matches

  const scroll = desktop ? new Lenis({lerp:.135, syncTouch:false, autoRaf:false,
    prevent: node => node.matches('dialog,textarea')}) : undefined
  if (scroll) {
    const tick = (s:number) => scroll.raf(s*1000)
    scroll.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    // Reset inertia without issuing a synthetic scroll that can swallow
    // the native scroll event from a subsequent hash jump.
    const reset = () => scroll.reset()
    document.addEventListener('keydown',reset,opts)
    window.addEventListener('popstate',reset,opts)
    cleanup.push(()=>{gsap.ticker.remove(tick); scroll.destroy()})
  }

  document.addEventListener('click',event=>{
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    scroll?.reset()
    if (!(event.target instanceof Element) || !event.target.closest('a[href="#hero"]')) return
    event.preventDefault()
    if (location.hash !== '#hero') history.pushState(history.state,'','#hero')
    document.getElementById('hero')!.focus({preventScroll:true})
    if (scroll) {
      scroll.scrollTo(0,{
        duration: Math.min(1.45,.52 + scrollY / innerHeight * .13),
        easing: smooth,
      })
    } else window.scrollTo({top:0,behavior:'smooth'})
  },opts)

  function pointer(hit:HTMLElement, target:HTMLElement, update?:(x:number,y:number,h:number)=>void) {
    const state = {x:0,y:0,h:0}
    function draw() {
      target.style.setProperty('--mx',String(state.x))
      target.style.setProperty('--my',String(state.y))
      target.style.setProperty('--hover',String(state.h))
      update?.(state.x,state.y,state.h)
    }
    const move = (x:number,y:number,h:number) =>
      gsap.to(state,{x,y,h,duration:h?.48:.86,overwrite:true,ease:'power3.out',onUpdate:draw})
    const reset = () => { move(0,0,0) }
    hit.addEventListener('pointermove',e=>{
      if (e.pointerType === 'touch') return
      const box = hit.getBoundingClientRect()
      move((e.clientX-box.left)*2/box.width-1,(e.clientY-box.top)*2/box.height-1,1)
    },opts)
    hit.addEventListener('pointerleave',e=>{if (e.pointerType!=='touch') reset()},opts)
    hit.addEventListener('pointerup',e=>{
      if(e.pointerType==='touch') move(.4,-.3,1).then(()=>{if(!opts.signal.aborted)reset()})
    },opts)
    const focus = hit.closest('article') || hit
    focus.addEventListener('focusin',e=>{
      if ((e.target as HTMLElement).matches(':focus-visible')) move(.28,-.15,1)
    },opts)
    focus.addEventListener('focusout',reset,opts)
    window.addEventListener('blur',reset,opts)
    cleanup.push(()=>{
      gsap.killTweensOf(state)
      for(const key of ['--mx','--my','--hover','--start','--pass'])target.style.removeProperty(key)
    })
  }

  const context = gsap.context(()=>{
    const hero = gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:'#hero',start:'top top',end:'bottom top',scrub:.26,
    }})
    const icons = Array.from(all('.wire-box'),box=>{
      const wire = createWire(box, box.dataset.wire==='torus')
      const link = box.parentElement!
      cleanup.push(wire.remove)
      pointer(link,link,(x,y,h)=>{
        wire.state.ax = x + h*.96
        wire.state.ay = y + h*.9
        wire.draw()
      })
      return wire
    })
    const travel = {p:0}
    hero.to(travel,{p:1,duration:1,onUpdate:()=>{
      frame.dataset.travel = String(travel.p)
      frame.dispatchEvent(new Event('portrait-scroll'))
      icons.forEach((wire,i)=>{
        wire.state.spin = travel.p * (i?-2.35:2.35)
        wire.draw()
      })
    }},0)
    .to('.scene',{yPercent:desktop?42:19,scale:.83,rotationX:17,transformPerspective:1550,duration:.83},0)
    .to('.intro',{yPercent:-25,scale:.91,opacity:0,duration:.58},.06)
    .to('.scene',{opacity:0,duration:.4},.36)
    .to('.routes a',{rotationX:-15,rotationY:(i)=>i?-9:9,scale:.96,duration:.36},.39)
    .to('.routes a',{rotationX:0,rotationY:0,scale:1,duration:.23},.75)

    all('.stage').forEach(stage=>{
      const shape = stage.dataset.echo
      const echo = shape && createWire(stage,shape==='torus',true)
      if(echo)cleanup.push(echo.remove)
      pointer(stage,stage)
      const progress = {p:0}
      function paint() {
        const p = progress.p
        const enter = smooth((p-.018)/.39)
        stage.style.setProperty('--start',String(1-enter))
        stage.style.setProperty('--pass',String(2*p-1))
        if(echo) {
          echo.state.morph = enter
          echo.state.spin = 1.5+enter*.7
          echo.draw()
        }
      }
      gsap.to(progress,{p:1,ease:'none',onUpdate:paint,scrollTrigger:{
        trigger:stage,start:'top bottom',end:'bottom top',scrub:.28,
      }})
      paint()
    })

    all('.section-head h2, .development-head h2, .profile h2, #tools h2, .contact h2').forEach(title=>{
      gsap.from(title,{rotationX:36,transformOrigin:'0% 100%',transformPerspective:1350,y:36,
        ease:'power1.out',scrollTrigger:{trigger:title.parentElement,start:'top 96%',end:'top 54%',scrub:.26}})
    })
    all('.node-loop').forEach(element=>{
      const nodes = bindNodes(element)
      pointer(element,element,(x,y)=>{
        nodes.state.mx=x
        nodes.state.my=y
        nodes.draw()
      })
      gsap.fromTo(nodes.state,{turn:-1.1},{turn:0,ease:'power1.out',onUpdate:nodes.draw,
        scrollTrigger:{trigger:element,start:'top bottom',end:'center 46%',scrub:.42}})
      cleanup.push(nodes.reset)
    })

    // The SVG strokes of the home link come apart and rejoin at each chapter.
    const mark = document.querySelector<HTMLAnchorElement>('.brand')!.cloneNode(true) as HTMLAnchorElement
    mark.className = 'chapter-mark'
    mark.ariaLabel = 'Back to top'
    document.body.append(mark)
    cleanup.push(()=>mark.remove())
    const strokes = mark.querySelectorAll('path')
    ScrollTrigger.create({trigger:'#designs',start:'top 50%',endTrigger:'#contact',end:'bottom bottom',
      toggleClass:{targets:mark,className:'shown'}})
    all('main > section:not(#hero), #tools').forEach(section=>{
      gsap.timeline({scrollTrigger:{trigger:section,start:'top 55%',end:'top 10%',scrub:.28}})
        .to(strokes,{x:i=>i===1?-16:10,y:i=>(i-1)*19})
        .to(strokes,{x:0,y:0})
    })
  })

  return () => {
    events.abort()
    context.revert()
    cleanup.reverse().forEach(fn=>fn())
    delete frame.dataset.travel
    frame.dispatchEvent(new Event('portrait-scroll'))
    root.classList.remove('kinetic')
  }
}
