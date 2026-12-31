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
// Both standing pets share a 704 by 960 canvas and a center line at x=352.
const crops: Record<Item, string> = {
  hat: '50 -60 412 260',
  shirt: '145 455 414 240',
  necklace: '226 470 252 167',
  gloves: '95 528 167 180',
  pants: '190 630 324 220',
  skirt: '136 630 432 200',
  boots: '175 760 180 200',
  glasses: '115 202 474 205',
  sunglasses: '115 202 474 205',
}
export function art(item: Item, theme: number, preview = false) {
  const [base, trim, icon] = palettes[theme]
  const path = (d: string, color = base) => `<path d="${d}" fill="${color}"/>`
  const badge = (x: number, y: number, size: number, color = trim) =>
    themes[theme] === 'Pirate'
      ? `<g transform="translate(${x} ${y - size * 0.42}) scale(${size / 64})" stroke="none" fill="${color}"><path d="M-25 20L25 36M25 20L-25 36" stroke="${color}" stroke-width="7"/><circle cy="-7" r="24"/><rect x="-13" y="6" width="26" height="15" rx="4"/><g fill="#394260"><circle cx="-9" cy="-6" r="6"/><circle cx="9" cy="-6" r="6"/></g></g>`
      : `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" stroke-width="3" fill="${color}">${icon}</text>`
  const pair = (left: string) =>
    left + (preview ? '' : `<g transform="translate(704) scale(-1 1)">${left}</g>`)
  function hatTrim() {
    switch (themes[theme]) {
      case 'Cake':
        return (
          path(
            'M132 52Q142 26 203 32Q253 -50 309 32Q369 26 380 52Q365 98 332 66Q303 109 276 66Q232 102 208 65Q161 102 132 52Z',
            trim,
          ) + '<circle cx="256" cy="-14" r="22" fill="#ff525c"/>'
        )
      case 'Mermaid':
        return (
          path('M171 60L226 107M340 60L283 107M214 22L242 102M296 22L267 102', 'none') +
          '<circle cx="256" cy="96" r="31" fill="#fffbea"/>'
        )
      case 'Unicorn':
        return (
          path('M238 24L267 9M231 56L275 34M224 83L282 64', 'none') +
          '<g fill="#ffdb59"><circle cx="190" cy="98" r="23"/><circle cx="322" cy="98" r="23"/></g>' +
          badge(256, 121, 64)
        )
      case 'Dinosaur':
        return (
          [189, 323]
            .map(
              (x) =>
                `<circle cx="${x}" cy="67" r="24" fill="white"/><circle cx="${x}" cy="70" r="10" fill="#433458"/>`,
            )
            .join('') + path('M144 140L168 168L184 134Z M328 134L344 168L368 140Z', 'white')
        )
      case 'Astronaut':
        return path('M83 105H119V188H77ZM429 105H393V188H435Z', trim) + badge(256, 69, 65)
      default:
        return badge(256, 95, 65, theme === 0 ? 'white' : trim)
    }
  }
  function draw() {
    switch (item) {
      case 'hat': {
        const hat =
          path(hats[theme]) +
          path('M126 116Q256 87 386 116L389 141Q256 113 123 141Z', trim) +
          hatTrim()
        return preview
          ? hat
          : `<g transform="translate(352 8) scale(1.3) translate(-256 0)">${hat}</g>`
      }
      case 'necklace':
        return (
          path('M251 488Q352 633 453 488Q352 591 251 488Z', '#ffda73') +
          `<circle cx="352" cy="578" r="42" fill="${base}"/>` +
          badge(352, 599, 60)
        )
      case 'shirt':
        return (
          path(
            'M261 480Q352 508 443 480Q494 518 537 562L479 618L457 586Q483 630 482 680Q352 696 222 680Q221 630 247 586L225 618L167 562Q210 518 261 480Z',
          ) +
          path('M167 562L184 542L244 597L225 618Z M537 562L520 542L460 597L479 618Z', trim) +
          path('M224 639Q352 657 480 639L482 669Q352 687 222 669Z', trim) +
          (theme === 0
            ? path('M302 501H402L418 654H286Z', '#fff5d7') +
              '<path stroke="#ff7772" stroke-width="20" d="M303 535H401M300 580H404M295 625H409"/>' +
              path('M268 487L305 493L286 655L236 650Z M436 487L399 493L418 655L468 650Z', base)
            : badge(352, 594, 86))
        )
      case 'pants':
        return (
          path('M220 656Q352 675 484 656L481 825L367 825L357 750H347L337 825H223Z') +
          path('M220 653Q352 670 484 653V688Q352 705 220 688Z', trim) +
          path('M327 661H377V697H327Z', '#ffe397')
        )
      case 'skirt':
        return (
          path(
            'M221 656H483L544 749Q500 784 451 759Q404 785 352 763Q300 785 253 759Q204 784 160 749Z',
            themes[theme] === 'Royalty' ? trim : base,
          ) +
          path('M221 650Q352 668 483 650L494 684Q352 706 210 684Z', trim) +
          [242, 352, 462]
            .map((x) => badge(x, 745, 52, themes[theme] === 'Royalty' ? base : trim))
            .join('')
        )
      case 'gloves':
        return pair(
          path('M159 586Q101 605 126 660Q154 705 207 675Q231 662 226 628L240 600Z') +
            path('M146 585L171 555L246 615L223 644Z', trim) +
            badge(172, 655, 46),
        )
      case 'boots': {
        const shoes = footwear(theme) === 'shoes'
        const leather = theme === 0 ? '#985b42' : base
        return pair(
          (shoes
            ? path('M227 843Q272 879 339 844L347 918Q302 948 206 924Q177 875 227 843Z')
            : path('M222 798H338L347 919Q296 946 204 925Q178 871 222 849Z', leather) +
              path('M208 798Q273 812 345 798V834Q273 849 208 834Z', trim)) +
            path('M202 909Q269 927 346 907V931Q274 950 202 931Z', trim) +
            badge(279, 903, 51, theme === 0 ? '#ffdd66' : trim),
        )
      }
      default: {
        const dark = item === 'sunglasses'
        return `<g stroke="${base}" stroke-width="18"><path fill="none" d="M142 272L177 298M328 305Q352 280 376 305M527 298L562 272"/>${[255, 449].map((x) => `<rect x="${x - 76}" y="229" width="152" height="152" rx="${dark ? 38 : 76}" fill="${dark ? '#343258' : '#bff6ff'}" fill-opacity="${dark ? 1 : 0.18}"/><path stroke="white" stroke-width="9" d="M${x - 48} 282l20 -20"/>`).join('')}</g>`
      }
    }
  }
  const layer = `<g stroke="#50384a" stroke-width="${item === 'hat' ? 7 : 10}" stroke-linejoin="round" stroke-linecap="round">${draw()}</g>`
  return preview ? `<svg viewBox="${crops[item]}" aria-hidden="true">${layer}</svg>` : layer
}
