// Programmatic pixel art recreation of Minecraft's gui/icons.png status icons
// Each grid is 9×9, null = transparent, string = hex color

type C = string | null

const K = '#000000' // outline

// ── Heart ────────────────────────────────────────────────────────────────────

const HEART_SHAPE: readonly number[][] = [
  [0, 1, 1, 0, 0, 0, 1, 1, 0],
  [1, 2, 2, 1, 0, 1, 2, 2, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 1],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0],
  [0, 0, 0, 1, 2, 1, 0, 0, 0],
  [0, 0, 0, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
]

function makeHeartGrid(fillLeft: C, fillRight: C): readonly C[][] {
  return HEART_SHAPE.map(row =>
    row.map((cell, col): C => {
      if (cell === 0) return null
      if (cell === 1) return K
      return col < 5 ? fillLeft : fillRight
    }),
  )
}

export const HEART_FULL: readonly C[][] = makeHeartGrid('#FF5555', '#FF5555')
export const HEART_HALF: readonly C[][] = makeHeartGrid('#FF5555', '#7F7F7F')
export const HEART_EMPTY: readonly C[][] = makeHeartGrid('#7F7F7F', '#7F7F7F')

// ── Armor ─────────────────────────────────────────────────────────────────────

const ARMOR_SHAPE: readonly number[][] = [
  [0, 1, 1, 0, 0, 0, 1, 1, 0],
  [1, 2, 2, 1, 0, 1, 2, 2, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 1],
  [0, 1, 2, 2, 2, 2, 2, 1, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0],
  [0, 0, 0, 1, 2, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
]

function makeArmorGrid(fillLeft: C, fillRight: C): readonly C[][] {
  return ARMOR_SHAPE.map(row =>
    row.map((cell, col): C => {
      if (cell === 0) return null
      if (cell === 1) return K
      return col < 5 ? fillLeft : fillRight
    }),
  )
}

const ARMOR_COLOR = '#7FB0C0'
const ARMOR_DARK = '#5890A0'

function makeArmorFull(): readonly C[][] {
  return ARMOR_SHAPE.map((row, r) =>
    row.map((cell): C => {
      if (cell === 0) return null
      if (cell === 1) return K
      // top-left area slightly lighter
      return r < 2 ? ARMOR_COLOR : ARMOR_DARK
    }),
  )
}

export const ARMOR_FULL: readonly C[][] = makeArmorFull()
export const ARMOR_HALF: readonly C[][] = makeArmorGrid(ARMOR_COLOR, '#7F7F7F')
export const ARMOR_EMPTY: readonly C[][] = makeArmorGrid('#7F7F7F', '#7F7F7F')

// ── Hunger ────────────────────────────────────────────────────────────────────
// Drumstick / food icon

const HUNGER_FULL: readonly C[][] = [
  [null, null, null, null, null, null, K,    K,    null],
  [null, null, null, null, null, K, '#A04000', '#8B3A00', K],
  [null, null, null, null, K, '#C05000', '#C05000', '#A04000', K],
  [null, null, null, K, '#C05000', '#C05000', '#C05000', K, null],
  [null, null, K, '#A04000', '#C05000', '#C05000', K, null, null],
  [null, K, '#8B3A00', '#C05000', '#A04000', K, null, null, null],
  [K, '#A04000', '#C05000', K, null, null, null, null, null],
  [K, '#8B3A00', K, null, null, null, null, null, null],
  [null, K, null, null, null, null, null, null, null],
]

const HUNGER_HALF: readonly C[][] = [
  [null, null, null, null, null, null, K,    K,    null],
  [null, null, null, null, null, K, '#7F7F7F', '#7F7F7F', K],
  [null, null, null, null, K, '#A04000', '#7F7F7F', '#7F7F7F', K],
  [null, null, null, K, '#A04000', '#A04000', '#7F7F7F', K, null],
  [null, null, K, '#A04000', '#A04000', '#7F7F7F', K, null, null],
  [null, K, '#A04000', '#A04000', '#7F7F7F', K, null, null, null],
  [K, '#A04000', '#A04000', K, null, null, null, null, null],
  [K, '#7F3A00', K, null, null, null, null, null, null],
  [null, K, null, null, null, null, null, null, null],
]

const HUNGER_EMPTY: readonly C[][] = [
  [null, null, null, null, null, null, K,    K,    null],
  [null, null, null, null, null, K, '#7F7F7F', '#7F7F7F', K],
  [null, null, null, null, K, '#7F7F7F', '#7F7F7F', '#7F7F7F', K],
  [null, null, null, K, '#7F7F7F', '#7F7F7F', '#7F7F7F', K, null],
  [null, null, K, '#7F7F7F', '#7F7F7F', '#7F7F7F', K, null, null],
  [null, K, '#7F7F7F', '#7F7F7F', '#7F7F7F', K, null, null, null],
  [K, '#7F7F7F', '#7F7F7F', K, null, null, null, null, null],
  [K, '#7F7F7F', K, null, null, null, null, null, null],
  [null, K, null, null, null, null, null, null, null],
]

export { HUNGER_FULL, HUNGER_HALF, HUNGER_EMPTY }
