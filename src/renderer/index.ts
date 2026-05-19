import type { HUDState } from '../types/hud'
import type { TexturePackContext } from '../types/textures'
import { CANVAS_W, HOTBAR_H, ICON_SIZE, XP_BAR_H, XP_BAR_GAP } from '../constants/minecraft'
import { drawArmorRow, drawHealthRow, drawHungerRow } from './drawStatusBars'
import { drawXPBar } from './drawXPBar'
import { drawHotbar } from './drawHotbar'

export function computeCanvasHeight(state: HUDState): number {
  const { status, showArmor, showXP } = state
  let h = 0
  // XP level text needs a bit of top padding
  if (showXP && state.status.xpLevel > 0) h += 8
  if (showArmor && status.armor > 0) h += ICON_SIZE + 1
  h += ICON_SIZE + 1  // health/hunger row (always shown)
  if (showXP) h += XP_BAR_H + XP_BAR_GAP
  h += HOTBAR_H
  return h
}

export function drawHUD(
  canvas: HTMLCanvasElement,
  state: HUDState,
  texCtx: TexturePackContext,
): void {
  const { scale, status, hotbar, showArmor, showHunger, showXP } = state
  const s = scale

  const canvasH = computeCanvasHeight(state)
  canvas.width = CANVAS_W * s
  canvas.height = canvasH * s

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  let y = 0

  // Top padding for XP level text
  if (showXP && status.xpLevel > 0) {
    y += 8
  }

  if (showArmor && status.armor > 0) {
    drawArmorRow(ctx, status, texCtx, s, y * s)
    y += ICON_SIZE + 1
  }

  // Health + hunger on same row
  drawHealthRow(ctx, status, texCtx, s, y * s)
  drawHungerRow(ctx, status, texCtx, s, y * s, showHunger)
  y += ICON_SIZE + 1

  if (showXP) {
    drawXPBar(ctx, status, texCtx, s, y * s)
    y += XP_BAR_H + XP_BAR_GAP
  }

  drawHotbar(ctx, hotbar, texCtx, s, y * s)
}
