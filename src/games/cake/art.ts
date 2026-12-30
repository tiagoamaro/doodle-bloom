import { layerCount, type Cake, type Flavor, type Layer, type Pastry } from './rules.ts'

const colors: Record<Flavor, string> = {
  Strawberry: '#ff8296',
  Chocolate: '#995439',
  Banana: '#ffdb63',
  Blueberry: '#928be6',
  Mango: '#ffb735',
  Grape: '#bb73dd',
  Kiwi: '#a4d85e',
  Cherry: '#e94269',
  Apple: '#ef6054',
  Carrot: '#ff894a',
  Coconut: '#fff4da',
  Lime: '#78d956',
  Cookie: '#d29765',
  Pineapple: '#ffd342',
  Peach: '#ffa586',
  'Passion fruit': '#ffac22',
  Plum: '#974992',
  Pear: '#d3e678',
}
const dots = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('')
const leaf = '<path fill="#85c85a" d="M48 22Q48 0 81 9Q71 29 48 22Z"/>'
const icons: Record<Flavor, string> = {
  Pineapple:
    '<path fill="#78c460" d="M39 40L17 13Q33 13 42 23L50 4L59 23Q69 12 84 13L61 40Z"/><rect x="19" y="32" width="62" height="62" rx="25"/><path stroke="#c87b26" stroke-width="3" d="M25 48L65 88M40 37L76 73M24 70L42 88M75 48L35 88M60 37L24 73M76 70L58 88"/>',
  Peach:
    '<path d="M49 26C9 7-9 66 49 93C104 73 105 10 49 26Z"/><path fill="none" stroke="#db6457" d="M49 28Q70 49 51 84"/><path stroke="#ffe3ad" d="M24 46Q25 38 34 36"/>' +
    leaf,
  'Passion fruit':
    '<ellipse cx="50" cy="51" rx="42" ry="39" fill="#974074"/><ellipse cx="50" cy="49" rx="33" ry="30" stroke="#fff4cf" stroke-width="8"/>' +
    dots(
      9,
      (i) =>
        `<ellipse transform="rotate(${40 * i} 50 49)" cx="50" cy="32" rx="2" ry="4" fill="#552c37" stroke-width="2"/>`,
    ) +
    '<path d="M45 46l1 2m11 3-1 2"/>',
  Plum:
    '<path d="M49 25Q43 12 34 9" fill="none"/>' +
    leaf +
    '<path d="M49 24C-3 18 7 94 49 94C92 94 102 17 49 24Z"/><path stroke="#632957" fill="none" d="M50 26Q75 50 54 86"/><path stroke="#ecc2ef" stroke-width="7" d="M29 48Q29 41 37 37"/>',
  Pear: '<image href="art/pear.svg" width="100" height="100"/>',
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
  Mango:
    '<path d="M55 17C92 19 99 64 64 83C42 96 10 92 10 76C10 65 23 63 23 47Q24 19 55 17Z"/>' +
    '<path fill="#ff7654" stroke="none" d="M29 48Q30 17 59 21Q80 24 82 43Q57 31 29 48Z"/>' +
    '<path d="M36 38Q40 30 49 29" stroke="#fff6bd"/>' +
    leaf,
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
  Coconut:
    '<g transform="rotate(-20 50 50)"><path fill="#955336" d="M7 43C7 104 93 104 93 43Z"/><ellipse cx="50" cy="43" rx="43" ry="24"/><ellipse cx="50" cy="43" rx="28" ry="13" fill="#efdfbe"/></g>',
  Lime:
    '<circle cx="50" cy="50" r="43" fill="#58b647"/><circle cx="50" cy="50" r="35" stroke="#f8ffd1" fill="#b7ed69"/>' +
    dots(8, (i) => `<path transform="rotate(${45 * i} 50 50)" stroke="#f8ffd1" d="M50 50V16"/>`),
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
  return `<svg viewBox="0 -4 200 64">${slice({ pastry, flavor: 'Mango' })}</svg>`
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
