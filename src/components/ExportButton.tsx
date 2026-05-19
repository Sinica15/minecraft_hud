import { type RefObject } from 'react'
import type { HUDState } from '../types/hud'

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>
  scale: HUDState['scale']
}

export default function ExportButton({ canvasRef, scale }: Props) {
  function handleExport() {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `minecraft_hud_x${scale}.png`
      a.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }

  return (
    <button
      onClick={handleExport}
      className="w-full bg-green-600 hover:bg-green-500 active:bg-green-700 text-white font-bold py-2 rounded transition-colors text-sm"
    >
      Download PNG
    </button>
  )
}
