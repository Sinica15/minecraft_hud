import type { HUDState } from '../types/hud'

interface Props {
  scale: HUDState['scale']
  onChange: (scale: HUDState['scale']) => void
}

const SCALES: HUDState['scale'][] = [2, 3, 4]

export default function ScaleSelector({ scale, onChange }: Props) {
  return (
    <div>
      <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Scale</p>
      <div className="flex gap-1">
        {SCALES.map(s => (
          <button
            key={s}
            onClick={() => onChange(s)}
            className={`flex-1 py-1 rounded text-sm font-bold transition-colors ${
              scale === s
                ? 'bg-green-600 text-white'
                : 'bg-stone-700 text-stone-300 hover:bg-stone-600'
            }`}
          >
            ×{s}
          </button>
        ))}
      </div>
    </div>
  )
}
