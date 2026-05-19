import type { StatusState } from '../types/hud'
import type { TexturePackContext } from '../types/textures'
import { ICON_SIZE, HEALTH_BAR_X, HUNGER_BAR_X } from '../constants/minecraft'
import { drawImage, drawPixelGrid } from './spriteUtils'
import { HEART_FULL, HEART_HALF, HEART_EMPTY, ARMOR_FULL, ARMOR_HALF, ARMOR_EMPTY, HUNGER_FULL, HUNGER_HALF, HUNGER_EMPTY } from './programmatic/icons'

type IconGrid = readonly (string | null)[][]

function drawIcon(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  fallback: IconGrid | null,
  x: number,
  y: number,
  scale: number,
): void {
  if (img) {
    drawImage(ctx, img, x, y, ICON_SIZE * scale, ICON_SIZE * scale)
  } else if (fallback) {
    drawPixelGrid(ctx, fallback, x, y, scale)
  }
}

function drawStatRow(
  ctx: CanvasRenderingContext2D,
  imgFull: HTMLImageElement | undefined,
  imgHalf: HTMLImageElement | undefined,
  imgEmpty: HTMLImageElement | undefined,
  value: number,
  maxValue: number,
  fallFull: IconGrid,
  fallHalf: IconGrid,
  fallEmpty: IconGrid | null,
  x: number,
  y: number,
  scale: number,
  reversed: boolean,
): void {
  const count = Math.ceil(maxValue / 2)
  for (let i = 0; i < count; i++) {
    const iconVal = value - i * 2
    const col = reversed ? count - 1 - i : i
    const ix = x + col * (ICON_SIZE - 1) * scale

    if (iconVal >= 2) {
      drawIcon(ctx, imgFull, fallFull, ix, y, scale)
    } else if (iconVal === 1) {
      drawIcon(ctx, imgHalf, fallHalf, ix, y, scale)
    } else {
      drawIcon(ctx, imgEmpty, fallEmpty, ix, y, scale)
    }
  }
}

export function drawArmorRow(
  ctx: CanvasRenderingContext2D,
  status: StatusState,
  texCtx: TexturePackContext,
  scale: number,
  yOffset: number,
): void {
  drawStatRow(
    ctx,
    texCtx.sprites.get('hud/armor_full'),
    texCtx.sprites.get('hud/armor_half'),
    texCtx.sprites.get('hud/armor_empty'),
    status.armor, 20,
    ARMOR_FULL, ARMOR_HALF, ARMOR_EMPTY,
    HEALTH_BAR_X * scale, yOffset, scale, false,
  )
}

export function drawHealthRow(
  ctx: CanvasRenderingContext2D,
  status: StatusState,
  texCtx: TexturePackContext,
  scale: number,
  yOffset: number,
): void {
  // Draw empty heart containers first (background layer)
  const containerImg = texCtx.sprites.get('hud/heart/container')
  const count = Math.ceil(status.maxHealth / 2)
  for (let i = 0; i < count; i++) {
    const ix = HEALTH_BAR_X * scale + i * (ICON_SIZE - 1) * scale
    drawIcon(ctx, containerImg, HEART_EMPTY, ix, yOffset, scale)
  }

  // Draw filled hearts on top — empty slots skipped (container layer already covers them)
  drawStatRow(
    ctx,
    texCtx.sprites.get('hud/heart/full'),
    texCtx.sprites.get('hud/heart/half'),
    undefined,
    status.health, status.maxHealth,
    HEART_FULL, HEART_HALF, null,
    HEALTH_BAR_X * scale, yOffset, scale, false,
  )
}

export function drawHungerRow(
  ctx: CanvasRenderingContext2D,
  status: StatusState,
  texCtx: TexturePackContext,
  scale: number,
  yOffset: number,
  showHunger: boolean,
): void {
  if (!showHunger) return
  drawStatRow(
    ctx,
    texCtx.sprites.get('hud/food_full'),
    texCtx.sprites.get('hud/food_half'),
    texCtx.sprites.get('hud/food_empty'),
    status.hunger, 20,
    HUNGER_FULL, HUNGER_HALF, HUNGER_EMPTY,
    HUNGER_BAR_X * scale, yOffset, scale, true,
  )
}
