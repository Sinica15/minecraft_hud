import type { StatusState } from '../types/hud'
import type { TexturePackContext } from '../types/textures'
import { CANVAS_W, XP_BAR_H } from '../constants/minecraft'
import { drawImage, drawSprite } from './spriteUtils'
import { drawBitmapText } from './bitmapFont'

export function drawXPBar(
  ctx: CanvasRenderingContext2D,
  status: StatusState,
  texCtx: TexturePackContext,
  scale: number,
  yOffset: number,
): void {
  const s = scale
  const bgImg = texCtx.sprites.get('hud/experience_bar_background')
  const fillImg = texCtx.sprites.get('hud/experience_bar_progress')

  if (bgImg) {
    drawImage(ctx, bgImg, 0, yOffset, CANVAS_W * s, XP_BAR_H * s)
  } else {
    ctx.fillStyle = '#182B0B'
    ctx.fillRect(0, yOffset, CANVAS_W * s, XP_BAR_H * s)
  }

  const fillW = Math.floor(CANVAS_W * status.xp)
  if (fillW > 0) {
    if (fillImg) {
      // Crop fill image to fillW pixels wide
      drawSprite(ctx, fillImg, 0, 0, fillW, XP_BAR_H, 0, yOffset, fillW * s, XP_BAR_H * s)
    } else {
      ctx.fillStyle = '#80FF20'
      ctx.fillRect(0, yOffset, fillW * s, XP_BAR_H * s)
      ctx.fillStyle = '#AAFFAA'
      ctx.fillRect(0, yOffset, fillW * s, 1 * s)
    }
  }

  // XP level text centered above the bar
  if (status.xpLevel > 0) {
    const text = String(status.xpLevel)
    const fontScale = Math.max(1, s)
    const textW = text.length * 8 * fontScale
    const textX = Math.round(CANVAS_W * s / 2 - textW / 2)
    const textY = Math.round(yOffset - 8 * fontScale - 1)
    drawBitmapText(ctx, texCtx.bitmapFont, text, textX, textY, fontScale, '#80FF20', '#2D5B00')
  }
}
