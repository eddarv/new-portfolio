const dialog = document.querySelector('dialog')!
const sheet = dialog.querySelector<HTMLElement>('.sheet')!
const [minus, plus, closeButton] = dialog.querySelectorAll('button')
const output = dialog.querySelector('output')!
let level = 1

function zoom(to: number, x = sheet.clientWidth/2, y = sheet.clientHeight/2) {
  const image = sheet.querySelector('img')!
  const old = image.getBoundingClientRect()
  const bounds = sheet.getBoundingClientRect()
  const rx = (bounds.left + x - old.left) / old.width
  const ry = (bounds.top + y - old.top) / old.height
  level = Math.min(4, Math.max(1, to))
  image.style.width = `min(${level * 100}%, ${level * 980}px)`
  const rect = image.getBoundingClientRect()
  sheet.scrollBy(rect.left + rect.width*rx - bounds.left-x, rect.top + rect.height*ry - bounds.top-y)
  output.value = level * 100 + '%'
  minus.disabled = level === 1
  plus.disabled = level === 4
}

document.querySelectorAll<HTMLAnchorElement>('[data-board]').forEach(link => {
  link.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !dialog.showModal) return
    e.preventDefault()
    const { alt, width, height } = JSON.parse(link.dataset.board!)
    const image = new Image(width, height)
    image.alt = alt
    image.draggable = false
    image.src = link.href
    sheet.replaceChildren(image)
    dialog.querySelector('strong')!.textContent = link.dataset.title!
    dialog.showModal()
    zoom(1)
    sheet.scrollTo(0, 0)
  }
})
closeButton.onclick = () => dialog.close()
minus.onclick = () => zoom(level-.5)
plus.onclick = () => zoom(level+.5)
dialog.onkeydown = e => {
  if (e.ctrlKey || e.metaKey) return
  if (e.key === '+' || e.key === '=') plus.click()
  if (e.key === '-') minus.click()
}
sheet.ondblclick = e => {
  const rect = sheet.getBoundingClientRect()
  zoom(level === 1 ? 2 : 1, e.clientX-rect.left, e.clientY-rect.top)
}
sheet.onpointerdown = e => {
  if (e.pointerType === 'mouse' && e.button === 0 && e.target instanceof HTMLImageElement) sheet.setPointerCapture(e.pointerId)
}
sheet.onpointermove = e => {
  if (sheet.hasPointerCapture(e.pointerId)) sheet.scrollBy(-e.movementX, -e.movementY)
}
