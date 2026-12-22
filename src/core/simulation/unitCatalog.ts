import type { UnitDefinition } from './types'

export const UNIT_CATALOG: readonly UnitDefinition[] = [
  {
    id: 'usa_infantry', name: 'US Rifle Infantry', category: 'infantry', faction: 'usa',
    maxHealth: 100, movementSpeed: 2.6, weaponDamage: 10, weaponRange: 12,
    reloadSeconds: 1.2, ammoCapacity: 120, color: '#6d9b53',
  },
  {
    id: 'usa_sherman', name: 'M4 Sherman', category: 'medium_tank', faction: 'usa',
    maxHealth: 180, movementSpeed: 3.2, weaponDamage: 32, weaponRange: 35,
    reloadSeconds: 4.5, ammoCapacity: 40, color: '#7e8f55',
  },
  {
    id: 'usa_mortar', name: '81 mm Mortar', category: 'mortar', faction: 'usa',
    maxHealth: 80, movementSpeed: 1.8, weaponDamage: 24, weaponRange: 28,
    reloadSeconds: 5.0, ammoCapacity: 24, color: '#829061',
  },
  {
    id: 'usa_antitank', name: '57 mm Anti-tank', category: 'anti_tank', faction: 'usa',
    maxHealth: 90, movementSpeed: 2.0, weaponDamage: 38, weaponRange: 32,
    reloadSeconds: 5.5, ammoCapacity: 30, color: '#526845',
  },
]

export function getUnitDefinition(id: string): UnitDefinition {
  const definition = UNIT_CATALOG.find((unit) => unit.id === id)
  if (!definition) throw new Error(`Unknown unit definition: ${id}`)
  return definition
}
