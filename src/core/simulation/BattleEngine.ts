import { getUnitDefinition } from './unitCatalog'
import type { BattleState, BattleUnit, FactionId, Vector2 } from './types'

export function createBattleState(): BattleState {
  const unit = (
    id: string, definitionId: string, faction: FactionId, position: Vector2,
  ): BattleUnit => {
    const definition = getUnitDefinition(definitionId)
    return {
      id, definitionId, faction, position, destination: null,
      health: definition.maxHealth, ammo: definition.ammoCapacity,
      reloadRemaining: 0, suppression: 0, morale: 100, veteranLevel: 0,
      rotation: faction === 'usa' ? 0 : Math.PI,
    }
  }

  return {
    elapsedSeconds: 0,
    paused: false,
    winner: null,
    units: [
      unit('usa-1', 'usa_infantry', 'usa', { x: -18, y: 7 }),
      unit('usa-2', 'usa_sherman', 'usa', { x: -18, y: 0 }),
      unit('usa-3', 'usa_mortar', 'usa', { x: -20, y: -7 }),
      unit('usa-4', 'usa_antitank', 'usa', { x: -12, y: 10 }),
      unit('ger-1', 'usa_infantry', 'wehrmacht', { x: 15, y: 6 }),
      unit('ger-2', 'usa_sherman', 'wehrmacht', { x: 18, y: 0 }),
      unit('ger-3', 'usa_mortar', 'wehrmacht', { x: 20, y: -7 }),
      unit('ger-4', 'usa_antitank', 'wehrmacht', { x: 12, y: 10 }),
    ],
  }
}
