import { type RefObject, useEffect } from 'react'
import type { HUDState } from '../types/hud'
import type { TexturePackContext } from '../types/textures'
import { drawHUD } from '../renderer'

export function useHUDCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  state: HUDState,
  texCtx: TexturePackContext,
): void {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    document.fonts.ready.then(() => {
      if (canvasRef.current) drawHUD(canvasRef.current, state, texCtx)
    })
  }, [canvasRef, state, texCtx])
}
