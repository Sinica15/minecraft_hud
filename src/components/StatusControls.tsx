import type { StatusState } from '../types/hud'

interface Props {
  status: StatusState
  showArmor: boolean
  showHunger: boolean
  showXP: boolean
  onChange: (status: StatusState) => void
  onToggle: (key: 'showArmor' | 'showHunger' | 'showXP', value: boolean) => void
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format?: (v: number) => string
  onChange: (v: number) => void
}) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-stone-400">{label}</span>
        <span className="text-white font-mono">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-green-500 h-1.5 rounded"
      />
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="accent-green-500 w-3.5 h-3.5"
      />
      <span className="text-stone-300">{label}</span>
    </label>
  )
}

export default function StatusControls({ status, showArmor, showHunger, showXP, onChange, onToggle }: Props) {
  const set = (key: keyof StatusState, value: number) => onChange({ ...status, [key]: value })

  return (
    <div className="space-y-3">
      <p className="text-xs text-stone-400 uppercase tracking-wide">Status Bars</p>

      <Slider label="Health" value={status.health} min={0} max={status.maxHealth}
        format={v => `${v}/${status.maxHealth}`}
        onChange={v => set('health', v)} />

      <div className="flex gap-2 items-center">
        <Toggle label="Armor" checked={showArmor} onChange={v => onToggle('showArmor', v)} />
      </div>
      {showArmor && (
        <Slider label="" value={status.armor} min={0} max={20}
          format={v => `${v}/20`}
          onChange={v => set('armor', v)} />
      )}

      <div className="flex gap-2 items-center">
        <Toggle label="Hunger" checked={showHunger} onChange={v => onToggle('showHunger', v)} />
      </div>
      {showHunger && (
        <Slider label="" value={status.hunger} min={0} max={20}
          format={v => `${v}/20`}
          onChange={v => set('hunger', v)} />
      )}

      <div className="flex gap-2 items-center">
        <Toggle label="XP Bar" checked={showXP} onChange={v => onToggle('showXP', v)} />
      </div>
      {showXP && (
        <>
          <Slider label="XP" value={Math.round(status.xp * 100)} min={0} max={100}
            format={v => `${v}%`}
            onChange={v => set('xp', v / 100)} />
          <Slider label="Level" value={status.xpLevel} min={0} max={30}
            onChange={v => set('xpLevel', v)} />
        </>
      )}
    </div>
  )
}
