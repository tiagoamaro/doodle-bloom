import { layerCount, type Cake, type Flavor, type Layer, type Pastry } from './rules.ts'

const colors: Record<Flavor, string> = {
  Strawberry: '#ff8296',
  Chocolate: '#995439',
  Banana: '#ffdb63',
  Blueberry: '#928be6',
  Marshmallow: '#ffd8ef',
  Orange: '#ff9b40',
  Grape: '#bb73dd',
  Kiwi: '#a4d85e',
  Cherry: '#e94269',
  Honey: '#ffb92e',
  Apple: '#ef6054',
  Carrot: '#ff894a',
  Coconut: '#fff4da',
  Lemon: '#ffef67',
  Cookie: '#d29765',
}
const dots = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('')
const leaf = '<path fill="#85c85a" d="M48 22Q48 0 81 9Q71 29 48 22Z"/>'
const icons: Record<Flavor, string> = {
  Strawberry: '<image href="art/berry.svg" width="100" height="100"/>',
  Apple: '<image href="apple.webp" width="100" height="100"/>',
  Banana: '<image href="art/banana.webp" width="100" height="100"/>',
  Carrot: '<image href="art/carrot.webp" width="100" height="100"/>',
  Chocolate:
    '<g transform="rotate(29 50 50)"><rect x="22" y="9" width="56" height="82" rx="5"/>' +
    dots(
      6,
      (i) =>
        `<rect fill="#bd7755" x="${26 + (i % 2) * 25}" y="${13 + Math.floor(i / 2) * 26}" width="22" height="23" rx="4"/>`,
    ) +
    '</g>',
  Blueberry: dots(
    3,
    (i) =>
      `<g transform="translate(${[50, 30, 68][i]} ${[32, 63, 66][i]})"><circle r="25" fill="#768adc"/><path fill="#504492" d="M-12-6L-3-8L0-15L5-8L13-7L7 0L8 6L0 3L-7 6L-6 0Z"/></g>`,
  ),
  Marshmallow: dots(
    2,
    (i) =>
      `<g transform="translate(${i ? 59 : 34} ${i ? 52 : 35}) rotate(${i ? 16 : -18})"><rect x="-23" y="-11" width="46" height="49" rx="10" fill="${i ? '#fffaf1' : '#ffc6e4'}"/><ellipse rx="23" ry="10" fill="#fff4fa"/></g>`,
  ),
  Orange:
    '<circle cx="50" cy="52" r="42"/><circle cx="50" cy="52" r="34" stroke="#ffefbc"/>' +
    dots(8, (i) => `<path transform="rotate(${45 * i} 50 52)" stroke="#ffefbc" d="M50 52V19"/>`),
  Grape:
    dots(
      6,
      (i) =>
        `<circle cx="${[50, 39, 63, 24, 50, 76][i]}" cy="${[79, 57, 57, 35, 35, 35][i]}" r="15"/>`,
    ) + leaf,
  Kiwi:
    '<circle cx="50" cy="50" r="42" stroke="#986039" stroke-width="7"/><ellipse cx="50" cy="50" rx="11" ry="17" fill="#fffbd4"/>' +
    dots(12, (i) => `<path transform="rotate(${30 * i} 50 50)" d="M50 26v2"/>`),
  Cherry:
    '<path fill="none" d="M25 60Q50 35 56 10Q72 38 72 68"/>' +
    leaf +
    '<circle cx="28" cy="63" r="22"/><circle cx="71" cy="69" r="21"/><path stroke="white" d="M18 56l4-4m39 11 4-4"/>',
  Honey:
    '<rect x="17" y="24" width="66" height="65" rx="21"/><rect x="15" y="12" width="70" height="18" rx="6" fill="#ee8977"/><path fill="#fff1ac" d="M50 42Q25 74 50 75Q75 74 50 42Z"/>',
  Coconut:
    '<g transform="rotate(-20 50 50)"><path fill="#955336" d="M7 43C7 104 93 104 93 43Z"/><ellipse cx="50" cy="43" rx="43" ry="24"/><ellipse cx="50" cy="43" rx="28" ry="13" fill="#efdfbe"/></g>',
  Lemon:
    '<path d="M11 63Q13 26 55 22Q90 5 87 37Q90 74 42 80Q5 96 11 63Z"/>' +
    leaf +
    '<path d="M23 56Q27 44 39 40" stroke="white"/>',
  Cookie:
    '<circle cx="50" cy="50" r="42"/><path stroke="#643a2b" stroke-width="11" d="M28 37l2 2m21-14h2m15 19h1M47 55h2M30 66h1m30 6h1"/>',
}
export function ingredient(flavor: Flavor, x = 0, y = 0, size = 100) {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100"><g fill="${colors[flavor]}" stroke="#683e36" stroke-width="4">${icons[flavor]}</g></svg>`
}

const texture: Record<Pastry, string> = {
  Sponge: dots(
    15,
    (i) =>
      `<circle cx="${12 + i * 12}" cy="${29 + ((i * 7) % 15)}" r="${1 + (i % 3)}" stroke="none" fill="#632f274d"/>`,
  ),
  Waffle: dots(8, (i) => `<path d="M${9 + i * 23} 23l22 23m0-23-22 23" stroke="#84442188"/>`),
  Crêpe: '<path d="M6 28Q100 34 194 28M6 37Q100 43 194 37" stroke="#fff0c5"/>',
  Macaron: '<rect x="2" y="31" width="196" height="12" rx="6" fill="#fff3d3"/>',
}
function slice({ flavor, pastry }: Layer) {
  const radius = pastry === 'Macaron' ? 20 : 9
  return `<rect x="4" y="8" width="192" height="44" rx="${radius}" fill="${colors[flavor]}"/>
 ${texture[pastry]}
 <path fill="#fff6dd" d="M2 12Q4 0 100 1T198 12V21Q193 33 180 22Q165 17 161 27Q151 41 143 25Q134 18 118 24Q106 29 97 22Q84 17 74 29Q66 37 58 25Q51 19 38 22Q30 24 27 33Q19 41 13 25Q2 25 2 12Z"/>
 <ellipse cx="100" cy="11" rx="98" ry="10" fill="${colors[flavor]}" />
 <ellipse cx="100" cy="10" rx="92" ry="8" fill="#ffffff70" stroke="none"/>
 ${ingredient(flavor, 81, 11, 38)}`
}
export function sample(pastry: Pastry) {
  return `<svg viewBox="0 -4 200 64">${slice({ pastry, flavor: 'Honey' })}</svg>`
}
export function picture(cake: Cake) {
  const top = cake.topping ?? cake.layers.at(-1)?.flavor
  return `<svg viewBox="0 0 260 285">
 <path fill="#75caca" d="M100 244H160Q153 263 206 267Q222 282 130 282T54 267Q107 263 100 244Z"/>
 <ellipse fill="#b7f4eb" cx="130" cy="236" rx="126" ry="20"/>
 <ellipse fill="#fffbef" cx="130" cy="234" rx="110" ry="13"/>
 ${dots(layerCount, (i) => {
   const layer = cake.layers[i]
   return `<g transform="translate(30 ${188 - i * 44})">${layer ? slice(layer) : '<rect x="4" y="8" width="192" height="43" rx="12" fill="#fff9edaa" stroke="#ae775d88" stroke-dasharray="6 9"/>'}</g>`
 })}
 ${top ? dots(3, (i) => ingredient(top, [48, 161, 99][i], (layerCount - cake.layers.length) * 44 + [24, 24, 4][i], i === 2 ? 62 : 51)) : ''}
 </svg>`
}
