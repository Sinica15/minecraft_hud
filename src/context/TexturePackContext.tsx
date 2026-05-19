import { createContext, useContext } from 'react'
import type { TexturePackContext } from '../types/textures'
import { DEFAULT_TEXTURE_CONTEXT } from '../types/textures'

const Ctx = createContext<TexturePackContext>(DEFAULT_TEXTURE_CONTEXT)

export const TexturePackProvider = Ctx.Provider

export function useTexturePack(): TexturePackContext {
  return useContext(Ctx)
}
