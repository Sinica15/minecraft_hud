import { useState, useEffect, useRef, useMemo } from 'react'
import type { ItemStack } from '../types/hud'
import { ITEM_LIST, type ItemCategory } from '../constants/minecraft'
import { useTexturePack } from '../context/TexturePackContext'

interface Props {
  onSelect: (item: ItemStack | null) => void
  onClose: () => void
}

type Tab = 'all' | ItemCategory

const TABS: { id: Tab; label: string }[] = [
  { id: 'all',    label: 'All' },
  { id: 'block',  label: 'Blocks' },
  { id: 'tool',   label: 'Tools' },
  { id: 'weapon', label: 'Weapons' },
  { id: 'armor',  label: 'Armor' },
  { id: 'food',   label: 'Food' },
  { id: 'item',   label: 'Items' },
]

const BLOCK_SUFFIXES = [
  '_top', '_side', '_all', '_bottom', '_front', '_back',
  '_inner', '_outer', '_overlay', '_corner', '_cross',
  '_stage0', '_stage1', '_stage2', '_stage3', '_stage4',
  '_stage5', '_stage6', '_stage7', '_particle', '_lit',
]

function idToDisplayName(id: string) {
  return id.replace('minecraft:', '').split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

function autoCategory(id: string): ItemCategory {
  const n = id.replace('minecraft:', '')
  if (/_pickaxe$|_axe$|_shovel$|_hoe$|^shears$|^fishing_rod$|^compass$|^clock$|^spyglass$|^brush$|^flint_and_steel$/.test(n)) return 'tool'
  if (/_sword$|^bow$|^crossbow$|^trident$|^mace$|^arrow$|_arrow$/.test(n)) return 'weapon'
  if (/_helmet$|_chestplate$|_leggings$|_boots$|^elytra$|^shield$|^turtle_helmet$/.test(n)) return 'armor'
  if (/_cooked|^apple$|^golden_apple$|^bread$|^carrot$|^potato$|^beetroot$|^melon_slice$|^cake$|^cookie$|^honey_bottle$|^dried_kelp$|^pumpkin_pie$|_stew$|_soup$|_flesh$|^egg$|^spider_eye$|^chorus_fruit$/.test(n)) return 'food'
  return 'item'
}

const PREVIEW_SUFFIXES = ['_all', '_top', '_side', '_front', '_bottom']

export default function ItemPicker({ onSelect, onClose }: Props) {
  const [query, setQuery] = useState('')
  const [count, setCount] = useState(1)
  const [tab, setTab] = useState<Tab>('all')
  const inputRef = useRef<HTMLInputElement>(null)
  const texCtx = useTexturePack()

  useEffect(() => { inputRef.current?.focus() }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // When a pack is loaded, merge its items into the list
  const fullList = useMemo(() => {
    if (!texCtx.hasUserPack) return ITEM_LIST

    const staticIds = new Set(ITEM_LIST.map(i => i.id))
    const extra: typeof ITEM_LIST = []

    // Items from item textures
    for (const id of texCtx.itemTextures.keys()) {
      if (!staticIds.has(id)) {
        extra.push({ id, displayName: idToDisplayName(id), category: autoCategory(id) })
        staticIds.add(id)
      }
    }

    // Blocks — deduplicate by stripping known suffixes
    const seenBase = new Set(ITEM_LIST.map(i => i.id))
    for (const rawId of texCtx.blockTextures.keys()) {
      let baseId = rawId
      for (const sfx of BLOCK_SUFFIXES) {
        if (rawId.endsWith(sfx)) { baseId = rawId.slice(0, -sfx.length); break }
      }
      if (!seenBase.has(baseId)) {
        seenBase.add(baseId)
        extra.push({ id: baseId, displayName: idToDisplayName(baseId), category: autoCategory(baseId) })
      }
    }

    return [...ITEM_LIST, ...extra]
  }, [texCtx])

  function getTexture(id: string) {
    const tex = texCtx.itemTextures.get(id)
    if (tex) return tex
    for (const sfx of PREVIEW_SUFFIXES) {
      const t = texCtx.blockTextures.get(id + sfx)
      if (t) return t
    }
    return texCtx.blockTextures.get(id)
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return fullList.filter(item => {
      if (tab !== 'all' && item.category !== tab) return false
      if (q && !item.displayName.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) return false
      return true
    })
  }, [fullList, tab, query])

  function handleSelect(item: typeof ITEM_LIST[0]) {
    if (item.id === 'minecraft:air') {
      onSelect(null)
    } else {
      onSelect({ id: item.id, displayName: item.displayName, count })
    }
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-stone-800 border border-stone-600 rounded-lg flex flex-col shadow-2xl"
        style={{ width: 720, maxHeight: '88vh' }}
      >
        {/* Header */}
        <div className="p-3 border-b border-stone-700 shrink-0">
          <div className="flex items-center gap-3 mb-2">
            <p className="text-stone-300 font-bold text-sm flex-1">Select Item</p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-400">Count:</span>
              <input
                type="number"
                min={1}
                max={64}
                value={count}
                onChange={e => setCount(Math.max(1, Math.min(64, Number(e.target.value))))}
                className="w-16 bg-stone-900 border border-stone-600 rounded px-2 py-0.5 text-sm text-white outline-none focus:border-green-500"
              />
            </div>
          </div>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search items..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-stone-900 border border-stone-600 rounded px-2 py-1.5 text-sm text-white placeholder-stone-500 outline-none focus:border-green-500 mb-2"
          />
          {/* Tabs */}
          <div className="flex gap-1 flex-wrap">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-2.5 py-0.5 rounded text-xs transition-colors ${
                  tab === t.id
                    ? 'bg-green-600 text-white'
                    : 'bg-stone-700 text-stone-400 hover:bg-stone-600 hover:text-stone-200'
                }`}
              >
                {t.label}
              </button>
            ))}
            <span className="ml-auto text-[10px] text-stone-600 self-center">
              {filtered.length} items
            </span>
          </div>
        </div>

        {/* Grid */}
        <div className="overflow-y-auto flex-1 p-2">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(8, 1fr)' }}>
            {filtered.map(item => {
              const tex = getTexture(item.id)
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  title={`${item.displayName}\n${item.id}`}
                  className="flex flex-col items-center gap-1 p-1.5 rounded hover:bg-stone-700 transition-colors group"
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded overflow-hidden bg-stone-700/60">
                    {tex ? (
                      <img
                        src={tex.src}
                        alt={item.displayName}
                        className="w-full h-full"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <span className="text-stone-300 text-sm font-bold">
                        {item.id === 'minecraft:air' ? '✕' : item.displayName.charAt(0)}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] text-stone-400 group-hover:text-stone-200 text-center leading-tight line-clamp-2 w-full">
                    {item.displayName}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
