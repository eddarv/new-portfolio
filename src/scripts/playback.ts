export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// A poster stays behind each video until playback actually starts.
export function playback(video: HTMLVideoElement, button: HTMLButtonElement, label: string, auto = false) {
  let wanted = auto
  let enabled = false
  let failed = false
  let visible = false

  function sync() {
    button.hidden = !enabled || failed || reduced.matches
    const play = !button.hidden && visible && !document.hidden && wanted
    const action = (play ? 'Pause ' : 'Play ') + label
    button.classList.toggle('playing', play)
    button.setAttribute('aria-label', action)
    button.title = action
    if (!play) {
      video.pause()
      video.hidden = true
    } else {
      if (!video.src) video.src = video.dataset.src!
      video.muted = true
      video.play().catch(error => {
        if (error.name === 'AbortError') return
        wanted = false
        sync()
      })
    }
  }

  video.addEventListener('playing', () => { video.hidden = video.paused })
  video.addEventListener('error', () => { failed = true; sync() })
  button.onclick = () => { wanted = !wanted; sync() }
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(video.parentElement!)
  return (active: boolean) => { enabled = active; sync() }
}
