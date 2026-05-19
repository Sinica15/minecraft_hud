import { type Ref } from 'react'

interface Props {
  width: number
  height: number
  ref: Ref<HTMLCanvasElement>
}

export default function HUDCanvas({ width, height, ref }: Props) {
  return (
    <div
      className="rounded overflow-hidden"
      style={{
        background: 'repeating-conic-gradient(#444 0% 25%, #2a2a2a 0% 50%) 0 0 / 16px 16px',
        display: 'inline-block',
        lineHeight: 0,
      }}
    >
      <canvas
        ref={ref}
        width={width}
        height={height}
        style={{ imageRendering: 'pixelated', display: 'block' }}
      />
    </div>
  )
}
