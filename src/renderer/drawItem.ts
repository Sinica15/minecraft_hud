import type { ItemStack } from '../types/hud'
import type { TexturePackContext } from '../types/textures'
import { drawImage } from './spriteUtils'
import { drawBitmapText } from './bitmapFont'

const TEX = 16

// Blocks whose textures live in textures/block/ but should render flat in the hotbar
// (they're "prop" blocks — no solid cube geometry in inventory)
const FLAT_BLOCK_ITEMS = new Set([
  'torch', 'wall_torch', 'soul_torch', 'soul_wall_torch',
  'redstone_torch', 'redstone_wall_torch',
  'candle', 'white_candle', 'orange_candle', 'magenta_candle', 'light_blue_candle',
  'yellow_candle', 'lime_candle', 'pink_candle', 'gray_candle', 'light_gray_candle',
  'cyan_candle', 'purple_candle', 'blue_candle', 'brown_candle', 'green_candle',
  'red_candle', 'black_candle',
  'dandelion', 'poppy', 'blue_orchid', 'allium', 'azure_bluet',
  'red_tulip', 'orange_tulip', 'white_tulip', 'pink_tulip', 'oxeye_daisy',
  'cornflower', 'lily_of_the_valley', 'wither_rose',
  'sunflower', 'lilac', 'rose_bush', 'peony', 'tall_grass', 'large_fern',
  'oak_sapling', 'spruce_sapling', 'birch_sapling', 'jungle_sapling',
  'acacia_sapling', 'dark_oak_sapling', 'cherry_sapling', 'bamboo_sapling', 'mangrove_propagule',
  'dead_bush', 'fern', 'short_grass', 'sugar_cane', 'bamboo', 'vine',
  'kelp', 'seagrass', 'lily_pad',
  'rail', 'powered_rail', 'detector_rail', 'activator_rail',
  'lever', 'tripwire_hook', 'string',
  'wheat', 'carrots', 'potatoes', 'beetroots', 'nether_wart',
  'chorus_plant', 'chorus_flower',
  'redstone_wire', 'comparator', 'repeater',
  'brown_mushroom', 'red_mushroom',
])

function lookupBlockFaces(
  id: string,
  bt: Map<string, HTMLImageElement>,
): { top: HTMLImageElement | undefined; side: HTMLImageElement | undefined } {
  const top = bt.get(id + '_top') ?? bt.get(id + '_all') ?? bt.get(id)
  const side = bt.get(id + '_side') ?? bt.get(id + '_all') ?? bt.get(id) ?? top
  return { top, side }
}

function drawIsoCube(
  ctx: CanvasRenderingContext2D,
  topTex: HTMLImageElement,
  sideTex: HTMLImageElement,
  dx: number,
  dy: number,
  size: number,
): void {
  const ps = size / TEX

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Top face
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(dx + size / 2, dy)
  ctx.lineTo(dx + size, dy + size / 4)
  ctx.lineTo(dx + size / 2, dy + size / 2)
  ctx.lineTo(dx, dy + size / 4)
  ctx.closePath()
  ctx.clip()
  ctx.setTransform(ps / 2, ps / 4, -ps / 2, ps / 4, dx + size / 2, dy)
  ctx.drawImage(topTex, 0, 0, TEX, TEX)
  ctx.restore()

  // Left face
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(dx, dy + size / 4)
  ctx.lineTo(dx + size / 2, dy + size / 2)
  ctx.lineTo(dx + size / 2, dy + size)
  ctx.lineTo(dx, dy + 3 * size / 4)
  ctx.closePath()
  ctx.clip()
  ctx.setTransform(ps / 2, ps / 4, 0, ps / 2, dx, dy + size / 4)
  ctx.drawImage(sideTex, 0, 0, TEX, TEX)
  ctx.restore()

  // Left face shadow
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(dx, dy + size / 4)
  ctx.lineTo(dx + size / 2, dy + size / 2)
  ctx.lineTo(dx + size / 2, dy + size)
  ctx.lineTo(dx, dy + 3 * size / 4)
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fill()
  ctx.restore()

  // Right face
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(dx + size / 2, dy + size / 2)
  ctx.lineTo(dx + size, dy + size / 4)
  ctx.lineTo(dx + size, dy + 3 * size / 4)
  ctx.lineTo(dx + size / 2, dy + size)
  ctx.closePath()
  ctx.clip()
  ctx.setTransform(ps / 2, -ps / 4, 0, ps / 2, dx + size / 2, dy + size / 2)
  ctx.drawImage(sideTex, 0, 0, TEX, TEX)
  ctx.restore()

  // Right face shadow
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(dx + size / 2, dy + size / 2)
  ctx.lineTo(dx + size, dy + size / 4)
  ctx.lineTo(dx + size, dy + 3 * size / 4)
  ctx.lineTo(dx + size / 2, dy + size)
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle = 'rgba(0,0,0,0.45)'
  ctx.fill()
  ctx.restore()

  ctx.restore()
}

export function drawItem(
  ctx: CanvasRenderingContext2D,
  item: ItemStack | null,
  texCtx: TexturePackContext,
  dx: number,
  dy: number,
  size: number,
): void {
  if (!item || item.id === 'minecraft:air') return

  const itemTex = texCtx.itemTextures.get(item.id)
  if (itemTex) {
    drawImage(ctx, itemTex, dx, dy, size, size)
  } else {
    const shortId = item.id.replace('minecraft:', '')
    const { top, side } = lookupBlockFaces(item.id, texCtx.blockTextures)
    if (top || side) {
      if (FLAT_BLOCK_ITEMS.has(shortId)) {
        drawImage(ctx, top ?? side!, dx, dy, size, size)
      } else {
        drawIsoCube(ctx, top ?? side!, side ?? top!, dx, dy, size)
      }
    } else {
      // Placeholder: gray box with first letter
      ctx.fillStyle = '#3C3C3C'
      ctx.fillRect(dx, dy, size, size)
      ctx.fillStyle = '#AAAAAA'
      ctx.fillRect(dx + size * 0.1, dy + size * 0.1, size * 0.8, size * 0.8)
      const letter = item.displayName.charAt(0).toUpperCase()
      const fontSize = Math.max(6, Math.floor(size * 0.45))
      ctx.save()
      ctx.font = `bold ${fontSize}px monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(letter, dx + size / 2, dy + size / 2)
      ctx.restore()
    }
  }

  // Durability bar (Minecraft-style, shown when durability is set and < 1)
  if (item.durability !== undefined && item.durability < 1.0) {
    const barMaxW = Math.max(1, Math.round(size * 13 / 16))
    const barH = Math.max(1, Math.round(size * 2 / 16))
    const barX = Math.round(dx + size * 2 / 16)
    const barY = Math.round(dy + size - barH - Math.round(size / 16))
    const fillW = Math.round(barMaxW * item.durability)
    const hue = Math.round(120 * item.durability)
    ctx.fillStyle = '#000000'
    ctx.fillRect(barX, barY, barMaxW, barH)
    if (fillW > 0) {
      ctx.fillStyle = `hsl(${hue},100%,40%)`
      ctx.fillRect(barX, barY, fillW, barH)
    }
  }

  if (item.count > 1) {
    const text = String(Math.min(item.count, 99))
    const fontScale = 3 * size * 0.02;
    const fontBaseX = 4
    const fontBaseY = 7
    const countX = Math.round(dx + size - text.length * (fontBaseX * fontScale))
    const countY = Math.round(dy + size - (fontBaseY * fontScale))
    drawBitmapText(ctx, texCtx.bitmapFont, text, countX, countY, fontScale, '#fcf9f9', '#3F3F00')
  }
}
