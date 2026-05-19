// Programmatic recreation of Minecraft's widgets.png hotbar region
// Colors approximate vanilla Minecraft's GUI palette

const BORDER = '#373737'
const BG = '#8B8B8B'
const SLOT_BG = '#3C3C3C'
const SLOT_LIGHT = '#555555'
const SLOT_INNER = '#1C1C1C'
const SELECT_LIGHT = '#FFFFFF'
const SELECT_DARK = '#000000'

export function drawHotbarBg(
  ctx: CanvasRenderingContext2D,
  scale: number,
  x: number,
  y: number,
  selectedSlot: number,
): void {
  const s = scale

  // Outer border (1px)
  ctx.fillStyle = BORDER
  ctx.fillRect(x, y, 182 * s, 22 * s)

  // Inner background
  ctx.fillStyle = BG
  ctx.fillRect(x + 1 * s, y + 1 * s, 180 * s, 20 * s)

  // Draw 9 slots
  for (let i = 0; i < 9; i++) {
    const sx = x + (1 + i * 20) * s
    const sy = y + 1 * s

    // Slot outer dark
    ctx.fillStyle = SLOT_BG
    ctx.fillRect(sx, sy, 20 * s, 20 * s)

    // Slot inner lighter border (top+left)
    ctx.fillStyle = SLOT_LIGHT
    ctx.fillRect(sx, sy, 18 * s, 1 * s)
    ctx.fillRect(sx, sy, 1 * s, 18 * s)

    // Slot inner dark (bottom+right)
    ctx.fillStyle = SLOT_INNER
    ctx.fillRect(sx + 1 * s, sy + 18 * s, 18 * s, 1 * s)
    ctx.fillRect(sx + 18 * s, sy + 1 * s, 1 * s, 18 * s)

    // Slot interior
    ctx.fillStyle = SLOT_BG
    ctx.fillRect(sx + 1 * s, sy + 1 * s, 17 * s, 17 * s)
  }

  // Selected slot highlight (white border around selected)
  const sx = x + (selectedSlot * 20) * s
  const sy = y

  ctx.fillStyle = SELECT_LIGHT
  // top
  ctx.fillRect(sx, sy, 22 * s, 1 * s)
  // left
  ctx.fillRect(sx, sy, 1 * s, 22 * s)
  // right
  ctx.fillRect(sx + 21 * s, sy, 1 * s, 22 * s)
  // bottom
  ctx.fillRect(sx, sy + 21 * s, 22 * s, 1 * s)

  ctx.fillStyle = SELECT_DARK
  // inner top
  ctx.fillRect(sx + 1 * s, sy + 1 * s, 20 * s, 1 * s)
  // inner left
  ctx.fillRect(sx + 1 * s, sy + 1 * s, 1 * s, 20 * s)
  // inner right
  ctx.fillRect(sx + 20 * s, sy + 1 * s, 1 * s, 20 * s)
  // inner bottom
  ctx.fillRect(sx + 1 * s, sy + 20 * s, 20 * s, 1 * s)
}
