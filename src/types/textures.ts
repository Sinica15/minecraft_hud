export interface TexturePackContext {
  // GUI sprites keyed by relative path from gui/sprites/, e.g. "hud/hotbar", "hud/heart/full"
  sprites: Map<string, HTMLImageElement>
  // Item textures from textures/item/ keyed by "minecraft:<id>"
  itemTextures: Map<string, HTMLImageElement>
  // Block textures from textures/block/ keyed by "minecraft:<name>" (e.g. "minecraft:grass_block_top")
  blockTextures: Map<string, HTMLImageElement>
  // ascii.png bitmap font (128×128, 16×16 grid of 8×8 char cells)
  bitmapFont: HTMLImageElement | null
  hasUserPack: boolean
  isLoading: boolean
}

export const DEFAULT_TEXTURE_CONTEXT: TexturePackContext = {
  sprites: new Map(),
  itemTextures: new Map(),
  blockTextures: new Map(),
  bitmapFont: null,
  hasUserPack: false,
  isLoading: false,
}
