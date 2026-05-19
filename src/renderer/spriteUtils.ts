// Draw an entire image scaled to dw×dh, pixel-perfect (no antialiasing)
export function drawImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(img, dx, dy, dw, dh)
}

// Draw a region of an image (sprite sheet crop), pixel-perfect
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sheet, sx, sy, sw, sh, dx, dy, dw, dh)
}

// Draw a pixel grid (programmatic icon fallback)
export function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  grid: readonly (string | null)[][],
  x: number,
  y: number,
  scale: number,
): void {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const color = grid[row][col]
      if (color === null) continue
      ctx.fillStyle = color
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale)
    }
  }
}
