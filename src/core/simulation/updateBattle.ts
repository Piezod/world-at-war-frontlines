import { getUnitDefinition } from './unitCatalog'
import { findPath } from './navigation'
import type { BattleState, BattleUnit, Vector2 } from './types'

const distance = (a: Vector2, b: Vector2) => Math.hypot(a.x - b.x, a.y - b.y)

function moveUnit(unit: BattleUnit, dt: number): void {
  if (!unit.destination) return
  const definition = getUnitDefinition(unit.definitionId)
  const next = unit.path?.[0] ?? unit.destination
  const remaining = distance(unit.position, next)
  if (remaining < 0.15) {
    if (unit.path?.length) unit.path.shift()
    else unit.destination = null
    return
  }
  const step = Math.min(definition.movementSpeed * dt, remaining)
  const dx = next.x - unit.position.x
  const dy = next.y - unit.position.y
  unit.rotation = Math.atan2(dy, dx)
  unit.position.x += (dx / remaining) * step
  unit.position.y += (dy / remaining) * step
}

export function updateBattle(state: BattleState, dt: number): void {
  if (state.paused || state.winner) return
  state.elapsedSeconds += dt

  for (const unit of state.units) {
    if (unit.health <= 0) continue
    if (unit.faction === 'wehrmacht' && !unit.destination) {
      const target = state.units
        .filter((candidate) => candidate.health > 0 && candidate.faction !== unit.faction)
        .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position))[0]
      const range = getUnitDefinition(unit.definitionId).weaponRange
      if (target && distance(unit.position, target.position) > range * 0.9) {
        const total = distance(unit.position, target.position)
        const travel = Math.max(0, total - range * 0.75)
        const destination = {
          x: unit.position.x + (target.position.x - unit.position.x) * travel / total,
          y: unit.position.y + (target.position.y - unit.position.y) * travel / total,
        }
        const path = findPath(unit.position, destination)
        if (path) { unit.destination = destination; unit.path = path }
      }
    }
    moveUnit(unit, dt)
    unit.reloadRemaining = Math.max(0, unit.reloadRemaining - dt)
  }

  for (const unit of state.units) {
    if (unit.health <= 0 || unit.ammo <= 0 || unit.reloadRemaining > 0) continue
    const definition = getUnitDefinition(unit.definitionId)
    const target = state.units
      .filter((candidate) => candidate.health > 0 && candidate.faction !== unit.faction)
      .sort((a, b) => distance(unit.position, a.position) - distance(unit.position, b.position))[0]
    if (!target || distance(unit.position, target.position) > definition.weaponRange) continue

    unit.targetId = target.id
    if (!unit.destination) unit.rotation = Math.atan2(target.position.y - unit.position.y, target.position.x - unit.position.x)
    unit.ammo -= 1
    unit.reloadRemaining = definition.reloadSeconds
    target.health = Math.max(0, target.health - definition.weaponDamage)
  }

  const usaAlive = state.units.some((unit) => unit.faction === 'usa' && unit.health > 0)
  const germanAlive = state.units.some((unit) => unit.faction === 'wehrmacht' && unit.health > 0)
  if (!usaAlive && !germanAlive) state.winner = 'draw'
  else if (!usaAlive) state.winner = 'wehrmacht'
  else if (!germanAlive) state.winner = 'usa'
}
