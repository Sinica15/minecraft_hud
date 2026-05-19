const FONT_CELL = 8

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff]
}

// Cache measured character widths per font image (in unscaled pixels, 1–8)
const charWidthCache = new WeakMap<HTMLImageElement, Map<number, number>>()

function getCharWidth(font: HTMLImageElement, charCode: number): number {
  let cache = charWidthCache.get(font)
  if (!cache) { cache = new Map(); charWidthCache.set(font, cache) }
  if (cache.has(charCode)) return cache.get(charCode)!

  // Space is always 4px wide in MC font
  if (charCode === 32) { cache.set(charCode, 4); return 4 }

  const tmp = document.createElement('canvas')
  tmp.width = FONT_CELL
  tmp.height = FONT_CELL
  const tc = tmp.getContext('2d')!
  tc.drawImage(
    font,
    (charCode % 16) * FONT_CELL, Math.floor(charCode / 16) * FONT_CELL,
    FONT_CELL, FONT_CELL,
    0, 0, FONT_CELL, FONT_CELL,
  )
  const { data } = tc.getImageData(0, 0, FONT_CELL, FONT_CELL)
  let lastCol = 0
  for (let col = 0; col < FONT_CELL; col++)
    for (let row = 0; row < FONT_CELL; row++)
      if (data[(row * FONT_CELL + col) * 4 + 3] > 0) lastCol = col

  const w = lastCol + 2 // rightmost pixel col + 1px gap between chars
  cache.set(charCode, w)
  return w
}

// Returns the pixel width of text rendered at the given scale
export function measureBitmapText(font: HTMLImageElement, text: string, fontScale: number): number {
  if (!text) return 0
  let w = 0
  for (let i = 0; i < text.length; i++) w += getCharWidth(font, text.charCodeAt(i))
  // Remove the trailing 1px gap after the last char
  return Math.max(1, w - 1) * fontScale
}

function renderColored(
  font: HTMLImageElement,
  text: string,
  fontScale: number,
  rgb: [number, number, number],
): HTMLCanvasElement {
  const cellPx = FONT_CELL * fontScale
  const advances = Array.from(text).map(ch => getCharWidth(font, ch.charCodeAt(0)) * fontScale)
  const totalW = Math.max(1, advances.reduce((s, a) => s + a, 0) - fontScale) // trim trailing gap

  const off = document.createElement('canvas')
  off.width = totalW + cellPx // extra cell so last glyph never gets clipped
  off.height = cellPx
  const oc = off.getContext('2d')!
  oc.imageSmoothingEnabled = false

  let x = 0
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    oc.drawImage(
      font,
      (code % 16) * FONT_CELL, Math.floor(code / 16) * FONT_CELL,
      FONT_CELL, FONT_CELL,
      x, 0, cellPx, cellPx,
    )
    x += advances[i]
  }

  const id = oc.getImageData(0, 0, off.width, cellPx)
  const d = id.data
  const [r, g, b] = rgb
  for (let i = 0; i < d.length; i += 4)
    if (d[i + 3] > 0) { d[i] = r; d[i + 1] = g; d[i + 2] = b }
  oc.putImageData(id, 0, 0)
  return off
}

export function drawBitmapText(
  ctx: CanvasRenderingContext2D,
  font: HTMLImageElement | null,
  text: string,
  x: number,
  y: number,
  fontScale: number,
  color: string,
  shadowColor?: string,
): void {
  if (!text) return

  const cw = FONT_CELL * fontScale

  if (!font) {
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.font = `bold ${cw}px 'MinecraftSeven', monospace`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    if (shadowColor) {
      ctx.fillStyle = shadowColor
      ctx.fillText(text, x + fontScale, y + fontScale)
    }
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
    ctx.restore()
    return
  }

  if (shadowColor) {
    ctx.drawImage(renderColored(font, text, fontScale, hexToRgb(shadowColor)), x + fontScale, y + fontScale)
  }
  ctx.drawImage(renderColored(font, text, fontScale, hexToRgb(color)), x, y)
}
