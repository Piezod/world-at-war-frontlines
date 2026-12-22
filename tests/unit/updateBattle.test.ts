import { describe, expect, it } from 'vitest'
import { createBattleState } from '../../src/core/simulation/BattleEngine'
import { updateBattle } from '../../src/core/simulation/updateBattle'
import { findPath, isBlocked } from '../../src/core/simulation/navigation'
import { cities, isAvailable } from '../../src/campaign/cities'

describe('battle simulation', () => {
  it('creates a four-unit company for each faction', () => {
    const state = createBattleState()
    expect(state.units.filter((unit) => unit.faction === 'usa')).toHaveLength(4)
    expect(state.units.filter((unit) => unit.faction === 'wehrmacht')).toHaveLength(4)
  })

  it('moves a selected unit toward its destination', () => {
    const state = createBattleState()
    const unit = state.units[0]
    unit.destination = { x: unit.position.x + 5, y: unit.position.y }
    updateBattle(state, 1)
    expect(unit.position.x).toBeGreaterThan(-18)
  })

  it('pauses without advancing or combat', () => {
    const state = createBattleState()
    state.paused = true
    updateBattle(state, 1)
    expect(state.elapsedSeconds).toBe(0)
  })

  it('fires at enemies in range and spends ammunition', () => {
    const state = createBattleState()
    const attacker = state.units[1]
    const enemy = state.units[5]
    attacker.position = { x: 0, y: 0 }
    enemy.position = { x: 5, y: 0 }
    const previousHealth = enemy.health
    updateBattle(state, 0.05)
    expect(attacker.ammo).toBe(39)
    expect(enemy.health).toBeLessThan(previousHealth)
  })

  it('reports victory when the opposing company is defeated', () => {
    const state = createBattleState()
    state.units.filter((unit) => unit.faction === 'wehrmacht').forEach((unit) => { unit.health = 0 })
    updateBattle(state, 0.05)
    expect(state.winner).toBe('usa')
  })

  it('reports a draw if neither company survives', () => {
    const state = createBattleState()
    state.units.forEach((unit) => { unit.health = 0 })
    updateBattle(state, 0.05)
    expect(state.winner).toBe('draw')
  })
})

describe('battlefield navigation', () => {
  it('finds a route around the farmhouse and rejects blocked destinations', () => {
    expect(findPath({ x: -8, y: -16 }, { x: 8, y: -16 })?.every((point) => !isBlocked(point))).toBe(true)
    expect(findPath({ x: -8, y: -16 }, { x: 0, y: -16 })).toBeNull()
  })

  it('physically follows a route without entering the farmhouse', () => {
    const state = createBattleState()
    const unit = state.units[0]
    const enemy = state.units[4]
    unit.position = { x: -8, y: -16 }
    unit.destination = { x: 8, y: -16 }
    unit.path = findPath(unit.position, unit.destination)!
    unit.ammo = 0
    enemy.ammo = 0
    state.units = [unit, enemy]
    for (let i = 0; i < 800 && unit.destination; i++) {
      updateBattle(state, 0.05)
      expect(isBlocked(unit.position)).toBe(false)
    }
    expect(unit.destination).toBeNull()
    expect(unit.position.x).toBeCloseTo(8)
  })
})

describe('campaign routes', () => {
  it('unlocks connected cities after a victory', () => {
    const caen = cities.find((city) => city.id === 'caen')!
    const rouen = cities.find((city) => city.id === 'rouen')!
    const berlin = cities.find((city) => city.id === 'berlin')!
    expect(isAvailable(caen, [])).toBe(true)
    expect(isAvailable(rouen, [])).toBe(false)
    expect(isAvailable(rouen, ['caen'])).toBe(true)
    expect(isAvailable(berlin, ['caen'])).toBe(false)
  })
})
