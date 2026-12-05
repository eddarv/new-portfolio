// Files in public/media are served at /media. Positions are [x, y] percentages.
// Set video to undefined to use only the poster. Keep the clip and poster framed alike.
export type Media = {
  poster: string
  video?: string
  alt: string
  ratio: string
  position: [number, number]
}

export const portrait = {
  depth: '/media/depth.png',
  mask: '/media/mask.png',
  poster: '/media/edward.webp',
  video: '/media/edward.mp4',
  alt: 'Front-facing portrait of Edward in a glass and concrete hall',
  ratio: '16 / 9',
  position: [65, 8],
  mobilePosition: [69, 0],
  eyeLine: 0.37, // from the top of the source image
  autoplay: false,
} satisfies Media & { depth: string; mask: string; mobilePosition: [number, number]; eyeLine: number; autoplay: boolean }

export const profile = {
  poster: '/media/profile-rest.webp', alt: 'Edward Ramirez in three-quarter view',
  ratio: '1 / 1', position: [50, 50],
  // Equal-size frames ordered left to right, top to bottom. Rest is zero-based.
  turn: { src: '/media/profile-turn.webp', columns: 3, rows: 2, rest: 3, inset: 4 },
}

function mockup(file: string, alt: string, loop = false): Media {
  return {
    poster: '/media/screens/' + file + '.webp',
    video: loop ? '/media/screens/' + file + '.mp4' : undefined,
    alt, ratio: file.startsWith('web') ? '8 / 5' : '6 / 13', position: [50, 50],
  }
}

export const designs = [
  {
    name: 'UnloopNow', type: 'Mobile app',
    contribution: 'I designed a habit-change app where a growing inner light makes progress visible, one day at a time.',
    detail: mockup('Unloop-detail', 'UnloopNow welcome screen'),
    media: mockup('Unloop', 'Daily progress and craving support', true),
    board: { src: '/media/unloop-design.webp', width: 1921, height: 4721, alt: 'UnloopNow onboarding, habit selection, progress calendar, rewards and craving support' },
  },
  {
    name: 'RelaxApp', type: 'iOS app',
    contribution: 'I designed a space for healthcare professionals to unwind with meditation, soundscapes, ASMR, journaling and AI chat.',
    detail: mockup('Relax-detail', 'RelaxApp chat screen'),
    media: mockup('Relax', 'RelaxApp home and guided breathing player', true),
    board: { src: '/media/relax-design.webp', width: 2000, height: 4000, alt: 'RelaxApp recommendations, audio player, chat, journal and activity calendar' },
  },
]

function mobile(file: string): Media {
  return { ...mockup(file + '-mobile', 'Mobile concept preview'), ratio: '21 / 44' }
}

export const websites = [
  {
    name: 'Sales Funnels (Checkouts + Upsells)',
    contribution: 'Built checkout and upsell flows at eJam for consumer brands including Shameless Snacks and Cleanomic.',
    url: 'https://cart.eatshameless.com/champeatshameless-consentbox/',
    layout: 'right', tint: '#efa388',
    detail: mobile('web1'),
    media: mockup('web1', 'Shameless Snacks bundle selector'),
  },
  {
    name: 'eJam Landing Pages',
    contribution: 'Developed conversion-focused landing pages for consumer products, including Earthwash.',
    url: 'https://about.buyearthwash.com/supercheck/',
    layout: 'left', tint: '#91ccb4',
    detail: mobile('web2'),
    media: mockup('web2', 'Earthwash laundry sheet offer'),
  },
  {
    name: 'NovaMD eCommerce Site',
    contribution: 'Built a responsive CheckoutChamp storefront with custom JavaScript, HTML and CSS.',
    url: 'https://www2.novamd.com/app/presell',
    layout: 'right', tint: '#dca8bc',
    detail: mobile('web3'),
    media: mockup('web3', 'NovaMD product collection'),
  },
  {
    name: 'Difor Automotive Sales Website',
    contribution: 'Designed and developed the vehicle browsing and sales experience with Vue.js and Themosis.',
    url: 'https://www.difor.cl/',
    layout: 'cinema', tint: '#768fc8',
    detail: mobile('web4'),
    media: mockup('web4', 'Difor SUV catalog'),
  },
  {
    name: 'Imagina Real Estate Website',
    contribution: 'Built interactive property browsing with Vue.js and a custom WordPress implementation.',
    url: 'https://www.imagina.cl/',
    layout: 'right', tint: '#adc387',
    detail: mobile('web5'),
    media: mockup('web5', 'Imagina property landing page'),
  },
  {
    name: 'VM Elite Travel Agency Platform',
    contribution: 'Developed a platform for exploring destinations and discovering tours.',
    url: 'https://vmelite.com/',
    layout: 'cinema', tint: '#94b9d5',
    detail: mobile('web6'),
    media: mockup('web6', 'VM Elite destination photography and tour navigation'),
  },
  {
    name: 'Universidad Católica de la Santísima Concepción Website',
    contribution: 'Built responsive navigation to help students and visitors find university information.',
    url: 'https://ucsc.cl/',
    layout: 'left', tint: '#c98978',
    detail: mobile('web7'),
    media: mockup('web7', 'University admissions homepage'),
  },
  {
    name: 'Binance Cryptocurrency Visualization Tool',
    contribution: 'Integrated real-time futures data and open interest with interactive TradingView charts.',
    url: 'https://binance-futures-zeta.vercel.app/',
    layout: 'chart', tint: '#53e7c5',
    detail: mobile('web8'),
    media: mockup('web8', 'Futures candlestick chart and order book', true),
  },
]

export const email = 'edward.ramirez.developer@gmail.com'
