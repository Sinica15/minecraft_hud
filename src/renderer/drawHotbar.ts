import type { HotbarState } from '../types/hud'
import type { TexturePackContext } from '../types/textures'
import { HOTBAR_H, HOTBAR_W, ITEM_SIZE, HOTBAR_SLOT_STRIDE } from '../constants/minecraft'
import { drawImage } from './spriteUtils'
import { drawHotbarBg } from './programmatic/widgets'
import { drawItem } from './drawItem'

export function drawHotbar(
  ctx: CanvasRenderingContext2D,
  state: HotbarState,
  texCtx: TexturePackContext,
  scale: number,
  yOffset: number,
): void {
  const s = scale
  const hotbarImg = texCtx.sprites.get('hud/hotbar')
  const selectionImg = texCtx.sprites.get('hud/hotbar_selection')

  if (hotbarImg) {
    drawImage(ctx, hotbarImg, 0, yOffset, HOTBAR_W * s, HOTBAR_H * s)
  } else {
    drawHotbarBg(ctx, s, 0, yOffset, state.selectedSlot)
  }

  // Draw selection indicator on top of hotbar
  if (selectionImg) {
    // Selection sprite is 24×23: extends 2px left of slot and 1px above hotbar
    const selX = (state.selectedSlot * HOTBAR_SLOT_STRIDE - 2) * s
    const selY = yOffset - 1 * s
    drawImage(ctx, selectionImg, selX, selY, 24 * s, 23 * s)
  }

  // Draw items in each slot — 87.5% of ITEM_SIZE, centered in the 20×22 slot
  const renderPx = Math.round(ITEM_SIZE * 0.875)  // 14 logical pixels
  const slotPadX = Math.round((20 - renderPx) / 2)  // 3px left padding
  const slotPadY = Math.round((HOTBAR_H - renderPx) / 2)  // 4px top padding
  for (let i = 0; i < 9; i++) {
    const item = state.slots[i]
    if (!item) continue
    const itemX = (1 + i * HOTBAR_SLOT_STRIDE + slotPadX) * s
    const itemY = yOffset + slotPadY * s
    drawItem(ctx, item, texCtx, itemX, itemY, renderPx * s)
  }
}
