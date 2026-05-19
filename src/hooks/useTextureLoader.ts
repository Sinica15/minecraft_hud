import { useState, useEffect } from 'react'
import JSZip from 'jszip'
import type { TexturePackContext } from '../types/textures'
import { DEFAULT_TEXTURE_CONTEXT } from '../types/textures'

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

async function loadEntry(
  entry: JSZip.JSZipObject,
  urls: string[],
): Promise<HTMLImageElement> {
  const blob = await entry.async('blob')
  const url = URL.createObjectURL(blob)
  urls.push(url)
  return loadImage(url)
}

export function useTextureLoader(file: File | null): TexturePackContext {
  const [ctx, setCtx] = useState<TexturePackContext>(DEFAULT_TEXTURE_CONTEXT)

  useEffect(() => {
    if (!file) {
      setCtx(DEFAULT_TEXTURE_CONTEXT)
      return
    }

    setCtx(prev => ({ ...prev, isLoading: true }))
    const urls: string[] = []
    let cancelled = false

    async function load() {
      try {
        const zip = await JSZip.loadAsync(file!)
        const sprites = new Map<string, HTMLImageElement>()
        const itemTextures = new Map<string, HTMLImageElement>()
        const blockTextures = new Map<string, HTMLImageElement>()
        let bitmapFont: HTMLImageElement | null = null

        const allEntries = Object.entries(zip.files).filter(
          ([, e]) => !e.dir,
        )

        const spritesMarker = 'assets/minecraft/textures/gui/sprites/'
        const itemMarker = 'assets/minecraft/textures/item/'
        const blockMarker = 'assets/minecraft/textures/block/'
        const fontMarker = 'assets/minecraft/textures/font/ascii.png'

        const spriteEntries: [string, JSZip.JSZipObject][] = []
        const itemEntries: [string, JSZip.JSZipObject][] = []
        const blockEntries: [string, JSZip.JSZipObject][] = []
        let fontEntry: JSZip.JSZipObject | null = null

        for (const [rawPath, entry] of allEntries) {
          if (!rawPath.endsWith('.png')) continue
          const path = rawPath.toLowerCase()
          if (path.endsWith(fontMarker)) {
            fontEntry = entry
            continue
          }
          const si = path.indexOf(spritesMarker)
          const ii = path.indexOf(itemMarker)
          const bi = path.indexOf(blockMarker)
          if (si !== -1) {
            spriteEntries.push([path.slice(si + spritesMarker.length).replace(/\.png$/, ''), entry])
          } else if (ii !== -1) {
            const name = path.slice(ii + itemMarker.length).replace(/\.png$/, '')
            if (!name.includes('/')) itemEntries.push([name, entry])
          } else if (bi !== -1) {
            const name = path.slice(bi + blockMarker.length).replace(/\.png$/, '')
            if (!name.includes('/')) blockEntries.push([name, entry])
          }
        }

        await Promise.all(
          spriteEntries.map(async ([key, entry]) => {
            sprites.set(key, await loadEntry(entry, urls))
          }),
        )

        await Promise.all(
          itemEntries.map(async ([name, entry]) => {
            itemTextures.set(`minecraft:${name}`, await loadEntry(entry, urls))
          }),
        )

        // Block textures go into their own map (keyed by full name incl. suffix)
        await Promise.all(
          blockEntries.map(async ([name, entry]) => {
            blockTextures.set(`minecraft:${name}`, await loadEntry(entry, urls))
          }),
        )

        if (fontEntry) {
          bitmapFont = await loadEntry(fontEntry, urls)
        }

        if (!cancelled) {
          setCtx({ sprites, itemTextures, blockTextures, bitmapFont, hasUserPack: true, isLoading: false })
        } else {
          urls.forEach(u => URL.revokeObjectURL(u))
        }
      } catch (err) {
        console.error('Failed to load texture pack:', err)
        if (!cancelled) setCtx(DEFAULT_TEXTURE_CONTEXT)
      }
    }

    load()

    return () => {
      cancelled = true
      urls.forEach(u => URL.revokeObjectURL(u))
    }
  }, [file])

  return ctx
}
