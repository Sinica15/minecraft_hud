import { useState, useRef, useEffect } from 'react'
import { useTexturePack } from '../context/TexturePackContext'
import { drawBitmapText, measureBitmapText } from '../renderer/bitmapFont'

const FONT_CELL = 8

const PRESET_COLORS = [
  { label: 'White',  hex: '#ffffff' },
  { label: 'Yellow', hex: '#ffff55' },
  { label: 'Green',  hex: '#55ff55' },
  { label: 'Aqua',   hex: '#55ffff' },
  { label: 'Gold',   hex: '#ffaa00' },
  { label: 'Red',    hex: '#ff5555' },
  { label: 'Pink',   hex: '#ff55ff' },
  { label: 'Gray',   hex: '#aaaaaa' },
]

function shadowOf(hex: string): string {
  const pad = (n: number) => Math.floor(n / 16).toString(16).padStart(2, '0')
  return `#${pad(parseInt(hex.slice(1, 3), 16))}${pad(parseInt(hex.slice(3, 5), 16))}${pad(parseInt(hex.slice(5, 7), 16))}`
}

export default function NicknameGenerator() {
  const texCtx = useTexturePack()
  const [text, setText] = useState('Steve')
  const [fontScale, setFontScale] = useState(4)
  const [color, setColor] = useState('#ffffff')
  const [bgOpacity, setBgOpacity] = useState(60)
  const [padding, setPadding] = useState(2)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [canvasDims, setCanvasDims] = useState({ w: 1, h: 1 })
  const { w: canvasW, h: canvasH } = canvasDims

  const padPx = padding * fontScale
  const fontH = FONT_CELL * fontScale

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const render = () => {
      let textW: number
      if (texCtx.bitmapFont) {
        textW = measureBitmapText(texCtx.bitmapFont, text || ' ', fontScale) + fontScale
      } else {
        const tmp = document.createElement('canvas')
        const tc = tmp.getContext('2d')!
        tc.font = `bold ${fontH}px 'MinecraftSeven', monospace`
        textW = Math.ceil(tc.measureText(text || ' ').width)
      }
      const w = textW + padPx * 2
      const h = fontH + padPx * 2
      canvas.width = w
      canvas.height = h
      setCanvasDims({ w, h })

      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, w, h)

      if (bgOpacity > 0) {
        ctx.fillStyle = `rgba(0,0,0,${bgOpacity / 100})`
        ctx.fillRect(0, 0, w, h)
      }

      if (text) {
        drawBitmapText(ctx, texCtx.bitmapFont, text, padPx, padPx, fontScale, color, shadowOf(color))
      }
    }

    if (!texCtx.bitmapFont) {
      document.fonts.ready.then(render)
    } else {
      render()
    }
  }, [text, fontScale, color, bgOpacity, padding, texCtx, padPx, fontH])

  function download() {
    const canvas = canvasRef.current
    if (!canvas || !text) return
    canvas.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${text}.png`
      a.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }

  const isPreset = PRESET_COLORS.some(p => p.hex === color)

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 shrink-0 bg-stone-800 border-r border-stone-700 flex flex-col overflow-y-auto">
        <div className="p-4 space-y-5 flex-1">

          {/* Text */}
          <div>
            <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Text</p>
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value.slice(0, 48))}
              placeholder="Enter nickname…"
              className="w-full bg-stone-900 border border-stone-600 rounded px-2 py-1.5 text-sm text-white placeholder-stone-500 outline-none focus:border-green-500"
            />
          </div>

          {/* Scale */}
          <div>
            <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Scale</p>
            <div className="flex gap-1">
              {[2, 3, 4, 6, 8].map(s => (
                <button
                  key={s}
                  onClick={() => setFontScale(s)}
                  className={`flex-1 py-1 text-xs rounded font-mono transition-colors ${
                    fontScale === s
                      ? 'bg-green-600 text-white'
                      : 'bg-stone-700 text-stone-300 hover:bg-stone-600'
                  }`}
                >
                  ×{s}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <p className="text-xs text-stone-400 mb-1.5 uppercase tracking-wide">Color</p>
            <div className="grid grid-cols-8 gap-1 mb-2">
              {PRESET_COLORS.map(p => (
                <button
                  key={p.hex}
                  onClick={() => setColor(p.hex)}
                  title={p.label}
                  className={`w-6 h-6 rounded border-2 transition-colors ${
                    color === p.hex ? 'border-white' : 'border-stone-700 hover:border-stone-500'
                  }`}
                  style={{ background: p.hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[10px] text-stone-400 uppercase tracking-wide">Custom</label>
              <input
                type="color"
                value={color}
                onChange={e => setColor(e.target.value)}
                className="w-7 h-6 rounded cursor-pointer border-none bg-transparent"
              />
              <span className={`text-xs font-mono ${isPreset ? 'text-stone-500' : 'text-stone-300'}`}>
                {color}
              </span>
            </div>
          </div>

          {/* Background */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-stone-400 uppercase tracking-wide">Background</p>
              <span className="text-xs text-stone-400 tabular-nums">{bgOpacity}%</span>
            </div>
            <input
              type="range" min={0} max={100}
              value={bgOpacity}
              onChange={e => setBgOpacity(Number(e.target.value))}
              className="w-full accent-green-500"
            />
          </div>

          {/* Padding */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-stone-400 uppercase tracking-wide">Padding</p>
              <span className="text-xs text-stone-400 tabular-nums">{padding} px</span>
            </div>
            <input
              type="range" min={0} max={8}
              value={padding}
              onChange={e => setPadding(Number(e.target.value))}
              className="w-full accent-green-500"
            />
          </div>

        </div>

        <div className="p-4 border-t border-stone-700">
          <button
            onClick={download}
            disabled={!text}
            className="w-full py-2 bg-green-600 hover:bg-green-500 disabled:bg-stone-700 disabled:text-stone-500 text-white font-bold rounded text-sm transition-colors"
          >
            Download PNG
          </button>
        </div>
      </aside>

      {/* Preview */}
      <main className="flex-1 flex items-center justify-center overflow-auto p-8">
        <div className="flex flex-col items-center gap-4">
          <div
            style={{
              background: 'repeating-conic-gradient(#444 0% 25%,#2a2a2a 0% 50%) 0 0/16px 16px',
              display: 'inline-block',
              borderRadius: 4,
              overflow: 'hidden',
              lineHeight: 0,
            }}
          >
            <canvas
              ref={canvasRef}
              style={{ imageRendering: 'pixelated', display: 'block' }}
            />
          </div>
          <p className="text-stone-600 text-xs tabular-nums">
            {canvasW}×{canvasH}px · scale ×{fontScale}
            {!texCtx.hasUserPack && (
              <span className="ml-2 text-stone-600">(upload a texture pack for the MC font)</span>
            )}
          </p>
        </div>
      </main>
    </div>
  )
}
