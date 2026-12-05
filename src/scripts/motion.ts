import { reduced } from './playback'
import type { animate } from './sequence'

let stop: ReturnType<typeof animate> | undefined
let sequence: Promise<typeof import('./sequence')> | undefined
const available = () => !reduced.matches && document.body.dataset.gl === 'on'

function syncMotion() {
  if (!available()) {
    stop?.()
    stop = undefined
  } else if (!stop) {
    sequence ??= import('./sequence')
    sequence.then(({animate}) => {
      if (!stop && available()) stop = animate()
    })
  }
}

document.addEventListener('gl-status',syncMotion)
reduced.addEventListener('change',syncMotion)
syncMotion()
