import { useState } from 'react'
import type { HotbarState, ItemStack } from '../types/hud'
import ItemPicker from './ItemPicker'
import { useTexturePack } from '../context/TexturePackContext'

interface Props {
  hotbar: HotbarState
  onChange: (hotbar: HotbarState) => void
}

const BLOCK_SUFFIXES = ['_top', '_side', '_all']

export default function HotbarControls({ hotbar, onChange }: Props) {
  const [editingSlot, setEditingSlot] = useState<number | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const texCtx = useTexturePack()

  function openSlot(i: number) {
    setEditingSlot(i)
    if (!hotbar.slots[i]) setPickerOpen(true)
  }

  function handleItemSelect(item: ItemStack | null) {
    if (editingSlot === null) return
    const slots = [...hotbar.slots]
    const prev = slots[editingSlot]
    if (item) {
      // Preserve count when swapping item type; reset durability
      item = { ...item, count: prev ? prev.count : item.count }
    }
    slots[editingSlot] = item
    onChange({ ...hotbar, slots })
    setPickerOpen(false)
    if (!item) setEditingSlot(null)
  }

  function updateItem(updates: Partial<ItemStack>) {
    if (editingSlot === null || !hotbar.slots[editingSlot]) return
    const slots = [...hotbar.slots]
    slots[editingSlot] = { ...slots[editingSlot]!, ...updates }
    onChange({ ...hotbar, slots })
  }

  function clearSlot() {
    if (editingSlot === null) return
    const slots = [...hotbar.slots]
    slots[editingSlot] = null
    onChange({ ...hotbar, slots })
    setEditingSlot(null)
  }

  const editItem = editingSlot !== null ? hotbar.slots[editingSlot] : null

  return (
    <div>
      <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Hotbar</p>
      <div className="flex gap-0.5 mb-1">
        {hotbar.slots.map((item, i) => {
          const tex = item
            ? (texCtx.itemTextures.get(item.id)
                ?? BLOCK_SUFFIXES.reduce<HTMLImageElement | undefined>(
                  (f, s) => f ?? texCtx.blockTextures.get(item.id + s),
                  undefined,
                )
                ?? texCtx.blockTextures.get(item.id))
            : null
          const isSelected = hotbar.selectedSlot === i
          const isEditing = editingSlot === i
          return (
            <button
              key={i}
              onClick={() => openSlot(i)}
              onContextMenu={e => { e.preventDefault(); onChange({ ...hotbar, selectedSlot: i }) }}
              title={`Slot ${i + 1}: ${item?.displayName ?? 'Empty'}\nRight-click to set active slot`}
              className={`relative flex-1 aspect-square rounded flex items-center justify-center transition-colors ${
                isEditing
                  ? 'ring-2 ring-green-400 bg-stone-600'
                  : isSelected
                    ? 'ring-2 ring-white bg-stone-600'
                    : 'bg-stone-700 hover:bg-stone-600'
              }`}
            >
              {tex ? (
                <img
                  src={tex.src}
                  alt={item!.displayName}
                  className="w-4/5 h-4/5"
                  style={{ imageRendering: 'pixelated' }}
                />
              ) : item ? (
                <span className="text-white text-xs font-bold">{item.displayName.charAt(0)}</span>
              ) : (
                <span className="text-stone-600 text-xs">+</span>
              )}
              {item && item.count > 1 && (
                <span className="absolute bottom-0 right-0.5 text-[8px] text-yellow-300 font-bold leading-none">
                  {item.count}
                </span>
              )}
              {item?.durability !== undefined && (
                <div className="absolute bottom-0.5 left-0.5 right-0.5 h-0.5 bg-stone-900 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round(item.durability * 100)}%`,
                      backgroundColor: `hsl(${Math.round(120 * item.durability)},100%,40%)`,
                    }}
                  />
                </div>
              )}
              {isSelected && !isEditing && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />
              )}
            </button>
          )
        })}
      </div>

      {/* Inline slot editor */}
      {editItem && (
        <div className="mt-1.5 p-2 bg-stone-700 rounded border border-stone-600 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs text-stone-200 font-medium truncate flex-1">{editItem.displayName}</span>
            <button
              onClick={() => setPickerOpen(true)}
              className="text-[10px] px-1.5 py-0.5 bg-stone-600 hover:bg-stone-500 text-stone-300 rounded"
            >Change</button>
            <button
              onClick={clearSlot}
              className="text-[10px] px-1.5 py-0.5 bg-stone-600 hover:bg-red-700 text-stone-300 rounded"
            >Clear</button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-stone-400 w-14 shrink-0">Count</span>
            <input
              type="number" min={1} max={64} value={editItem.count}
              onChange={e => updateItem({ count: Math.max(1, Math.min(64, Number(e.target.value))) })}
              className="w-14 bg-stone-900 border border-stone-600 rounded px-1.5 py-0.5 text-xs text-white outline-none focus:border-green-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-[10px] text-stone-400 w-14 shrink-0 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={editItem.durability !== undefined}
                onChange={e => updateItem({ durability: e.target.checked ? 0.5 : undefined })}
                className="accent-green-500 w-3 h-3"
              />
              Damage
            </label>
            {editItem.durability !== undefined && (
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <input
                  type="range" min={0} max={100}
                  value={Math.round(editItem.durability * 100)}
                  onChange={e => updateItem({ durability: Number(e.target.value) / 100 })}
                  className="flex-1 accent-green-500 min-w-0"
                />
                <span className="text-[10px] text-stone-400 w-7 text-right shrink-0">
                  {Math.round(editItem.durability * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <p className="text-[10px] text-stone-500 mt-1">Click slot to edit · Right-click to set active slot</p>

      {pickerOpen && (
        <ItemPicker
          onSelect={handleItemSelect}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  )
}
