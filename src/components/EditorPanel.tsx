import { type RefObject } from 'react'
import type { HUDState, StatusState, HotbarState } from '../types/hud'
import StatusControls from './StatusControls'
import HotbarControls from './HotbarControls'
import ScaleSelector from './ScaleSelector'
import ExportButton from './ExportButton'
import TexturePackUpload from './TexturePackUpload'

interface Props {
  hud: HUDState
  onChange: (hud: HUDState) => void
  onZipUpload: (file: File) => void
  onClearPack: () => void
  hasUserPack: boolean
  isLoadingPack: boolean
  canvasRef: RefObject<HTMLCanvasElement | null>
}

export default function EditorPanel({ hud, onChange, onZipUpload, onClearPack, hasUserPack, isLoadingPack, canvasRef }: Props) {
  function setStatus(status: StatusState) {
    onChange({ ...hud, status })
  }

  function setHotbar(hotbar: HotbarState) {
    onChange({ ...hud, hotbar })
  }

  function setScale(scale: HUDState['scale']) {
    onChange({ ...hud, scale })
  }

  function setToggle(key: 'showArmor' | 'showHunger' | 'showXP', value: boolean) {
    onChange({ ...hud, [key]: value })
  }

  return (
    <aside className="w-72 shrink-0 bg-stone-800 border-r border-stone-700 flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-stone-700">
        <h1 className="text-white font-bold text-base tracking-tight">Minecraft HUD</h1>
        <p className="text-stone-500 text-xs">PNG generator</p>
      </div>

      <div className="p-4 space-y-5 flex-1">
        <TexturePackUpload onUpload={onZipUpload} hasUserPack={hasUserPack} isLoading={isLoadingPack} onClear={onClearPack} />

        <hr className="border-stone-700" />

        <HotbarControls hotbar={hud.hotbar} onChange={setHotbar} />

        <hr className="border-stone-700" />

        <StatusControls
          status={hud.status}
          showArmor={hud.showArmor}
          showHunger={hud.showHunger}
          showXP={hud.showXP}
          onChange={setStatus}
          onToggle={setToggle}
        />

        <hr className="border-stone-700" />

        <ScaleSelector scale={hud.scale} onChange={setScale} />
      </div>

      <div className="p-4 border-t border-stone-700">
        <ExportButton canvasRef={canvasRef} scale={hud.scale} />
      </div>
    </aside>
  )
}
