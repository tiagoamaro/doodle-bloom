import { themes, type Item } from './rules.ts'

export function footwear(theme: number) {
  return ['Mermaid', 'Unicorn', 'Cake', 'Fashion'].includes(themes[theme]) ? 'shoes' : 'boots'
}

const palettes = [
  ['#394260', '#ff7772', '☠'],
  ['#57dfcc', '#c799fc', '✿'],
  ['#ffbada', '#99edff', '★'],
  ['#ffdfaa', '#ff729f', '♥'],
  ['#ff7394', '#ffe398', '✿'],
  ['#ebf6ff', '#61acff', '★'],
  ['#ffcf51', '#ba86ee', '♦'],
  ['#8ed86c', '#ffb048', '▲'],
]
const hats = [
  'M85 62Q141 96 164 33Q256 -66 348 33Q371 96 427 62L396 145Q252 106 116 145Z',
  'M122 140L90 53Q132 26 175 64Q169 14 219 21Q256 -38 293 21Q343 14 337 64Q380 26 422 53L390 140Q256 104 122 140Z',
  'M120 147Q166 61 222 78L256 -50L290 78Q350 63 392 147Q256 103 120 147Z',
  'M131 136V54Q143 26 203 32Q253 -50 309 32Q369 26 381 54V136Q255 105 131 136Z',
  'M66 126Q101 94 151 88L171 16Q257 -4 341 16L361 88Q411 94 446 126Q256 169 66 126Z',
  'M72 186Q64 -23 256 -23Q448 -23 440 186L391 180Q376 88 256 91Q136 88 121 180Z',
  'M119 139L92 8L181 71L256 -31L331 71L420 8L393 139Q256 103 119 139Z',
  'M90 154Q98 62 143 50L142 3L205 24L256 -36L307 24L370 3L369 50Q414 62 422 154Q256 106 90 154Z',
]
const crops: Record<Item, string> = {
  hat: '50 -60 412 260',
  shirt: '106 301 300 130',
  necklace: '168 302 176 110',
  gloves: '99 354 114 126',
  pants: '139 361 234 103',
  skirt: '112 360 288 104',
  boots: '116 394 144 100',
  glasses: '108 139 296 140',
  sunglasses: '108 139 296 140',
}
export function art(item: Item, theme: number, preview = false) {
  const [base, trim, icon] = palettes[theme]
  const path = (d: string, color = base) => `<path d="${d}" fill="${color}"/>`
  const badge = (x: number, y: number, size: number) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" stroke-width="2" fill="${trim}">${icon}</text>`
  const pair = (left: string) =>
    left + (preview ? '' : `<g transform="translate(512) scale(-1 1)">${left}</g>`)
  function draw() {
    switch (item) {
      case 'hat':
        return (
          path(hats[theme]) +
          path('M126 116Q256 87 386 116L389 141Q256 113 123 141Z', trim) +
          badge(256, theme === 5 ? 69 : 101, 72)
        )
      case 'necklace':
        return (
          path('M190 326Q256 413 322 326Q256 380 190 326Z', base) +
          `<circle cx="256" cy="374" r="26" fill="${base}"/>` +
          badge(256, 389, 41)
        )
      case 'shirt':
        return (
          path(
            'M191 319L157 331L121 380L168 402L187 380L180 410H332L325 380L344 402L391 380L355 331L321 319Q256 349 191 319Z',
          ) +
          path('M183 383H329V404H183Z', trim) +
          badge(256, 382, 48)
        )
      case 'pants':
        return (
          path('M174 378H338L363 448L265 452L256 421L247 452L149 448Z') +
          path('M175 375H337V395H175Z', trim)
        )
      case 'skirt':
        return (
          path(
            'M177 378H335L389 434Q357 466 322 442Q290 468 256 445Q222 468 190 442Q155 466 123 434Z',
          ) +
          path('M177 378H335L347 396H165Z', trim) +
          badge(256, 436, 38)
        )
      case 'gloves':
        return pair(
          path('M137 395Q92 409 128 452Q175 488 188 439Q217 405 189 406L188 391Z') +
            path('M129 395L139 372L194 383L188 406Z', trim) +
            badge(155, 442, 34),
        )
      case 'boots':
        if (footwear(theme) === 'shoes')
          return pair(
            path('M244 432Q213 456 190 437Q132 429 140 472Q177 488 246 478Z') +
              path('M142 466Q190 476 246 465V478Q184 488 142 477Z', trim) +
              badge(184, 462, 36),
          )
        return pair(
          path('M186 417L179 438Q122 439 136 477Q193 487 249 478L246 418Z') +
            path('M178 407H248V430H177Z', trim) +
            badge(210, 471, 38),
        )
      default: {
        const dark = item === 'sunglasses'
        return `<g stroke="${base}" stroke-width="13"><path fill="none" d="M123 193L142 205M236 207Q256 189 276 207M370 205L389 193"/>${[190, 322].map((x) => `<rect x="${x - 48}" y="164" width="96" height="90" rx="${dark ? 26 : 45}" fill="${dark ? '#343258' : '#bff6ff'}" fill-opacity="${dark ? 1 : 0.25}"/><path stroke="white" stroke-width="7" d="M${x - 25} 194l12 -12"/>`).join('')}</g>`
      }
    }
  }
  const layer = `<g stroke="#543c51" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${draw()}</g>`
  return preview ? `<svg viewBox="${crops[item]}" aria-hidden="true">${layer}</svg>` : layer
}
