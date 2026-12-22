import { describe, expect, it } from 'vitest'
import { createBattleState } from '../../src/core/simulation/BattleEngine'
import { updateBattle } from '../../src/core/simulation/updateBattle'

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
})
