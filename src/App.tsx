import { useState, useRef, useEffect } from 'react'
import type { HUDState } from './types/hud'
import { DEFAULT_HUD_STATE } from './types/hud'
import { TexturePackProvider } from './context/TexturePackContext'
import { useTextureLoader } from './hooks/useTextureLoader'
import { useHUDCanvas } from './hooks/useHUDCanvas'
import { computeCanvasHeight } from './renderer'
import { CANVAS_W } from './constants/minecraft'
import EditorPanel from './components/EditorPanel'
import HUDCanvas from './components/HUDCanvas'
import NicknameGenerator from './components/NicknameGenerator'

type Tab = 'hud' | 'nick'

const TABS: { id: Tab; label: string }[] = [
  { id: 'hud',  label: 'HUD' },
  { id: 'nick', label: 'Nickname' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('hud')
  const [hud, setHud] = useState<HUDState>(DEFAULT_HUD_STATE)
  const [zipFile, setZipFile] = useState<File | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}default-textures.zip`)
      .then(r => r.blob())
      .then(blob => setZipFile(new File([blob], 'default-textures.zip')))
      .catch(() => {})
  }, [])
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const texCtx = useTextureLoader(zipFile)
  useHUDCanvas(canvasRef, hud, texCtx)

  const canvasW = CANVAS_W * hud.scale
  const canvasH = computeCanvasHeight(hud) * hud.scale

  return (
    <TexturePackProvider value={texCtx}>
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-stone-900">

        {/* Tab bar */}
        <nav className="flex items-center gap-1 px-4 h-10 bg-stone-800 border-b border-stone-700 shrink-0">
          <span className="text-stone-500 text-xs font-mono font-bold mr-3 select-none">minecraft_hud</span>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1 text-sm rounded transition-colors ${
                tab === t.id
                  ? 'bg-stone-700 text-white'
                  : 'text-stone-500 hover:text-stone-300 hover:bg-stone-700/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {tab === 'hud' ? (
            <>
              <EditorPanel
                hud={hud}
                onChange={setHud}
                onZipUpload={setZipFile}
                onClearPack={() => setZipFile(null)}
                hasUserPack={texCtx.hasUserPack}
                isLoadingPack={texCtx.isLoading}
                canvasRef={canvasRef}
              />
              <main className="flex-1 flex items-center justify-center overflow-auto p-8">
                <div className="flex flex-col items-center gap-4">
                  <HUDCanvas ref={canvasRef} width={canvasW} height={canvasH} />
                  <p className="text-stone-600 text-xs">
                    {canvasW}×{canvasH}px · scale ×{hud.scale}
                  </p>
                </div>
              </main>
            </>
          ) : (
            <NicknameGenerator />
          )}
        </div>

      </div>
    </TexturePackProvider>
  )
}
