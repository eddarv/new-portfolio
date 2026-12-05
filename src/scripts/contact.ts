import emailjs from '@emailjs/browser'

declare global {
  interface Window {
    grecaptcha?: {
      render(target: string, config: Record<string, unknown>): number
      execute(id: number): void
      reset(id: number): void
    }
    captchaReady?: () => void
  }
}

emailjs.init({
  publicKey: 'DvW4Ws9oIhhaqHVDv',
  blockHeadless: true,
  limitRate: { id: 'app', throttle: 10000 },
})

const form = document.querySelector<HTMLFormElement>('#contact form')!
const button = form.querySelector('button')!
const status = form.querySelector('.status')!
let widget: number | undefined
let pending: Record<string, string> | undefined
const unavailable = 'Verification unavailable. Please try again or email me directly.'

function reset(text: string) {
  pending = undefined
  status.textContent = text
  button.disabled = false
  if (widget !== undefined) window.grecaptcha?.reset(widget)
}

async function send(token: string) {
  if (!pending || !token) return
  const fields = pending
  pending = undefined
  button.disabled = true
  status.textContent = 'Sending your message…'
  try {
    await emailjs.send('service_bigjkc5', 'template_46h1cte', {
      ...fields,
      'g-recaptcha-response': token,
    })
    reset('Thanks! Your message has been sent.')
  } catch {
    reset('Your message could not be sent. Please try again or email me directly.')
  }
}

function loadCaptcha() {
  if (widget !== undefined) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => { clearTimeout(timeout); script.remove(); reject() }
    const timeout = setTimeout(fail, 12000)
    window.captchaReady = () => {
      clearTimeout(timeout)
      try {
        widget ??= window.grecaptcha!.render('captcha', {
          sitekey: '6LeHN0orAAAAAGCUY9xWq-Hb7E3skGCvdd7QWpLc',
          size: 'invisible', callback: send,
          'expired-callback': () => reset('Verification expired. Please submit again.'),
          'error-callback': () => reset(unavailable),
        })
        resolve()
      } catch { fail() }
    }
    script.src = 'https://www.google.com/recaptcha/api.js?render=explicit&onload=captchaReady'
    script.onerror = fail
    document.head.append(script)
  })
}

button.disabled = false
form.onsubmit = async e => {
  e.preventDefault()
  if (button.disabled) return
  const fields: Record<string, string> = {}
  for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('label input,label textarea')) {
    const value = field.value.trim()
    if (!value || (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value))) {
      status.textContent = !value ? 'Please fill in all fields.' : 'Please enter a valid email address.'
      field.focus()
      return
    }
    fields[field.name] = value
  }
  button.disabled = true
  status.textContent = 'Loading verification…'
  try {
    await loadCaptcha()
    // Google may close a challenge without a callback. Allow a fresh attempt.
    reset('Complete verification if prompted. If it closes, submit again.')
    pending = fields
    window.grecaptcha!.execute(widget!)
  } catch { reset(unavailable) }
}
