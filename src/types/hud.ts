export interface ItemStack {
  id: string
  displayName: string
  count: number
  durability?: number  // 0.0 (broken) – 1.0 (full); undefined = no bar
}

export interface HotbarState {
  slots: (ItemStack | null)[]
  selectedSlot: number
}

export interface StatusState {
  health: number
  maxHealth: number
  armor: number
  hunger: number
  xp: number
  xpLevel: number
}

export interface HUDState {
  hotbar: HotbarState
  status: StatusState
  scale: 2 | 3 | 4
  showArmor: boolean
  showHunger: boolean
  showXP: boolean
}

export const DEFAULT_HUD_STATE: HUDState = {
  hotbar: {
    slots: Array(9).fill(null),
    selectedSlot: 0,
  },
  status: {
    health: 20,
    maxHealth: 20,
    armor: 10,
    hunger: 20,
    xp: 0.5,
    xpLevel: 5,
  },
  scale: 3,
  showArmor: true,
  showHunger: true,
  showXP: true,
}
