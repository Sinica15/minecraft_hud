import { useRef, useState } from 'react'

interface Props {
  onUpload: (file: File) => void
  hasUserPack: boolean
  isLoading: boolean
  onClear: () => void
}

export default function TexturePackUpload({ onUpload, hasUserPack, isLoading, onClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleFile(file: File) {
    if (!file.name.endsWith('.zip') && !file.name.endsWith('.jar')) {
      setError('Please upload a .zip or .jar file')
      return
    }
    setError(null)
    onUpload(file)
  }

  return (
    <div>
      <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Texture Pack</p>

      {isLoading ? (
        <div className="flex items-center gap-2 bg-stone-700/40 border border-stone-600 rounded px-2 py-1.5">
          <svg className="animate-spin w-3 h-3 text-green-400 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
          </svg>
          <span className="text-xs text-stone-400">Loading textures…</span>
        </div>
      ) : hasUserPack ? (
        <div className="flex items-center gap-2 bg-green-900/30 border border-green-700 rounded px-2 py-1.5">
          <span className="text-green-400 text-xs">Pack loaded</span>
          <button
            onClick={onClear}
            className="ml-auto text-xs text-stone-400 hover:text-stone-200 transition-colors"
          >
            Clear
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => {
            e.preventDefault()
            setDragOver(false)
            const file = e.dataTransfer.files[0]
            if (file) handleFile(file)
          }}
          className={`border-2 border-dashed rounded px-3 py-3 text-center cursor-pointer transition-colors ${
            dragOver
              ? 'border-green-500 bg-green-900/20'
              : 'border-stone-600 hover:border-stone-400'
          }`}
        >
          <p className="text-xs text-stone-400">Drop .zip / .jar here</p>
          <p className="text-[10px] text-stone-600 mt-0.5">or click to browse</p>
        </div>
      )}

      {error && <p className="text-red-400 text-[10px] mt-1">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept=".zip,.jar"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}
