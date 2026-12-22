import type { Vector2 } from './types'

interface Obstacle { minX: number; maxX: number; minY: number; maxY: number }

// Footprints correspond to the farmhouse, stone wall and bocage in the battle scene.
export const obstacles: readonly Obstacle[] = [
  { minX: -5, maxX: 5, minY: -19, maxY: -13 },
  { minX: -7, maxX: 7, minY: 18, maxY: 20 },
  { minX: -31, maxX: -9, minY: -13, maxY: -11 },
  { minX: 12, maxX: 32, minY: -14, maxY: -12 },
  { minX: -31, maxX: -13, minY: 13, maxY: 15 },
  { minX: 13, maxX: 31, minY: 14, maxY: 16 },
]

export function isBlocked(point: Vector2): boolean {
  return point.x < -34 || point.x > 34 || point.y < -23 || point.y > 23 ||
    obstacles.some((o) => point.x >= o.minX - 0.6 && point.x <= o.maxX + 0.6 && point.y >= o.minY - 0.6 && point.y <= o.maxY + 0.6)
}

export function findPath(start: Vector2, goal: Vector2): Vector2[] | null {
  if (isBlocked(goal)) return null
  const step = 2
  const encode = (x: number, y: number) => `${x},${y}`
  const nearest = (value: number) => Math.round(value / step)
  const sx = nearest(start.x)
  const sy = nearest(start.y)
  const gx = nearest(goal.x)
  const gy = nearest(goal.y)
  const open = [{ x: sx, y: sy }]
  const parents = new Map<string, string | null>([[encode(sx, sy), null]])
  let head = 0
  while (head < open.length) {
    const current = open[head++]
    if (current.x === gx && current.y === gy) {
      const path: Vector2[] = []
      let key: string | null = encode(gx, gy)
      while (key && parents.get(key) !== null) {
        const [x, y] = key.split(',').map(Number)
        path.push({ x: x * step, y: y * step })
        key = parents.get(key) ?? null
      }
      path.reverse()
      path.push(goal)
      return path
    }
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const x = current.x + dx
      const y = current.y + dy
      const key = encode(x, y)
      if (parents.has(key) || isBlocked({ x: x * step, y: y * step })) continue
      parents.set(key, encode(current.x, current.y))
      open.push({ x, y })
    }
  }
  return null
}
