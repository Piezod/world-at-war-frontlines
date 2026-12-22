export type FactionId = 'usa' | 'wehrmacht'

export interface Vector2 {
  x: number
  y: number
}

export interface UnitDefinition {
  id: string
  name: string
  category: 'infantry' | 'medium_tank' | 'mortar' | 'anti_tank'
  faction: FactionId
  maxHealth: number
  movementSpeed: number
  weaponDamage: number
  weaponRange: number
  reloadSeconds: number
  ammoCapacity: number
  color: string
}

export interface BattleUnit {
  id: string
  definitionId: string
  faction: FactionId
  position: Vector2
  destination: Vector2 | null
  path?: Vector2[]
  health: number
  ammo: number
  reloadRemaining: number
  suppression: number
  morale: number
  veteranLevel: number
  rotation: number
  selected?: boolean
  targetId?: string
}

export interface BattleState {
  units: BattleUnit[]
  elapsedSeconds: number
  paused: boolean
  winner: FactionId | 'draw' | null
}
