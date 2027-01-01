import { impression } from './rules.ts'

export function stamp(
  pen: CanvasRenderingContext2D,
  prints: HTMLImageElement,
  index: number,
  x: number,
  y: number,
  color: string,
  random = Math.random,
) {
  const side = prints.naturalHeight
  if (!side) return
  const { angle, size, blur, opacity } = impression(random)
  const tile = document.createElement('canvas')
  tile.width = tile.height = side
  const ink = tile.getContext('2d')!
  ink.drawImage(prints, index * side, 0, side, side, 0, 0, side, side)
  ink.globalCompositeOperation = 'source-in'
  ink.fillStyle = color
  ink.fillRect(0, 0, side, side)

  // Leave small gaps where the paint barely touches the paper.
  ink.globalCompositeOperation = 'destination-out'
  ink.globalAlpha = 0.5
  const flecks = 900
  for (let i = 0; i < flecks; i++)
    ink.fillRect(random() * side, random() * side, 1 + random() * 4, 2)

  pen.save()
  pen.translate(x, y)
  pen.rotate(angle)
  // Layer faint impressions so even browsers without canvas filters show a soft edge.
  const passes = 8
  pen.globalAlpha = 0.12
  for (let i = 0; i < passes; i++) {
    const phase = (i * 2 * Math.PI) / passes
    pen.drawImage(
      tile,
      Math.cos(phase) * blur - size / 2,
      Math.sin(phase) * blur - size / 2,
      size,
      size,
    )
  }
  pen.globalAlpha = opacity
  pen.drawImage(tile, -size / 2, -size / 2, size, size)
  pen.restore()
}
