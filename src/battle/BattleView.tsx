import { useEffect, useRef, useState } from 'react'
import {
  ArcRotateCamera,
  Color3,
  DirectionalLight,
  Engine,
  HemisphericLight,
  MeshBuilder,
  PointerEventTypes,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core'
import { createBattleState } from '../core/simulation/BattleEngine'
import { getUnitDefinition } from '../core/simulation/unitCatalog'
import { updateBattle } from '../core/simulation/updateBattle'
import type { BattleState } from '../core/simulation/types'
import '../index.css'

export function BattleView() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<BattleState>(createBattleState())
  const sceneRef = useRef<Scene | null>(null)
  const unitMeshes = useRef(new Map<string, import('@babylonjs/core').AbstractMesh>())
  const [state, setState] = useState(stateRef.current)

  useEffect(() => {
    if (!canvasRef.current) return

    const engine = new Engine(canvasRef.current, true, {
      preserveDrawingBuffer: true,
      stencil: true,
    })
    const scene = new Scene(engine)
    sceneRef.current = scene

    const camera = new ArcRotateCamera(
      'camera', -Math.PI / 2, Math.PI / 3.2, 68,
      new Vector3(0, 0, 0), scene,
    )
    camera.attachControl(canvasRef.current, true)
    camera.lowerRadiusLimit = 30
    camera.upperRadiusLimit = 100

    new HemisphericLight('sky', new Vector3(0, 1, 0), scene).intensity = 1.25
    const sun = new DirectionalLight('sun', new Vector3(-1, -2, -1), scene)
    sun.position = new Vector3(20, 40, 20)

    const ground = MeshBuilder.CreateGround(
      'ground', { width: 70, height: 40, subdivisions: 20 }, scene,
    )
    const groundMaterial = new StandardMaterial('ground-material', scene)
    groundMaterial.diffuseColor = new Color3(0.22, 0.30, 0.18)
    ground.material = groundMaterial
    ground.receiveShadows = true

    for (const position of [-28, -14, 0, 14, 28]) {
      const tree = MeshBuilder.CreateCylinder(
        `tree-${position}`, { height: 3, diameter: 1.2 }, scene,
      )
      tree.position.set(position, 1.5, position % 3 === 0 ? -14 : 14)
      const material = new StandardMaterial(`tree-material-${position}`, scene)
      material.diffuseColor = new Color3(0.12, 0.22, 0.09)
      tree.material = material
    }

    scene.onPointerObservable.add((eventData) => {
      if (eventData.type !== PointerEventTypes.POINTERDOWN) return
      const pointer = eventData.event as MouseEvent
      const picked = scene.pick(scene.pointerX, scene.pointerY)
      const unitId = picked?.pickedMesh?.metadata?.unitId as string | undefined

      if (pointer.button === 0 && unitId) {
        for (const unit of stateRef.current.units) {
          unit.selected = unit.id === unitId && unit.faction === 'usa'
        }
      }

      if (pointer.button === 2 || (pointer.button === 0 && !unitId)) {
        const point = picked?.pickedPoint
        if (!point) return
        for (const unit of stateRef.current.units) {
          if (unit.selected && unit.health > 0) {
            unit.destination = { x: point.x, y: point.z }
          }
        }
      }
    })

    const resize = () => engine.resize()
    window.addEventListener('resize', resize)

    const timer = window.setInterval(() => {
      updateBattle(stateRef.current, 0.1)
      setState({
        ...stateRef.current,
        units: stateRef.current.units.map((unit) => ({ ...unit })),
      })
    }, 100)

    engine.runRenderLoop(() => scene.render())

    return () => {
      window.clearInterval(timer)
      window.removeEventListener('resize', resize)
      scene.dispose()
      engine.dispose()
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'KeyT' && event.code !== 'Space') return
      event.preventDefault()
      stateRef.current.paused = !stateRef.current.paused
      setState({ ...stateRef.current, units: [...stateRef.current.units] })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    for (const unit of state.units) {
      let mesh = unitMeshes.current.get(unit.id)
      if (!mesh) {
        mesh = MeshBuilder.CreateBox(
          unit.id,
          { width: 1.8, height: 1.2, depth: 3.2 },
          scene,
        )
        const material = new StandardMaterial(`${unit.id}-material`, scene)
        material.diffuseColor = unit.faction === 'usa'
          ? new Color3(0.35, 0.55, 0.25)
          : new Color3(0.55, 0.51, 0.42)
        mesh.material = material
        mesh.metadata = { unitId: unit.id }
        unitMeshes.current.set(unit.id, mesh)
      }

      mesh.position.set(unit.position.x, 0.75, unit.position.y)
      mesh.rotation.y = unit.rotation
      mesh.setEnabled(unit.health > 0)
    }
  }, [state])

  const selected = state.units.find((unit) => unit.selected)
  const selectedDefinition = selected ? getUnitDefinition(selected.definitionId) : null

  const togglePause = () => {
    stateRef.current.paused = !stateRef.current.paused
    setState({ ...stateRef.current, units: [...stateRef.current.units] })
  }

  const reset = () => {
    stateRef.current = createBattleState()
    setState(stateRef.current)
  }

  return (
    <main className="battle-shell">
      <canvas ref={canvasRef} className="battle-canvas" aria-label="Tactical battlefield" />
      <header className="topbar">
        <div>
          <span className="eyebrow">EUROPEAN THEATER / PROTOTYPE</span>
          <strong>NORMANDY — 1944</strong>
        </div>
        <button type="button" onClick={togglePause}>
          {state.paused ? 'RESUME' : 'TACTICAL PAUSE'}
        </button>
      </header>

      {selected && selectedDefinition && (
        <aside className="unit-panel" aria-live="polite">
          <span className="eyebrow">{selected.faction === 'usa' ? 'UNITED STATES' : 'WEHRMACHT'}</span>
          <h1>{selectedDefinition.name}</h1>
          <dl>
            <div><dt>Health</dt><dd>{selected.health}/{selectedDefinition.maxHealth}</dd></div>
            <div><dt>Ammo</dt><dd>{selected.ammo}</dd></div>
            <div><dt>Morale</dt><dd>{selected.morale}%</dd></div>
            <div><dt>Veterancy</dt><dd>Recruit</dd></div>
            <div><dt>Range</dt><dd>{selectedDefinition.weaponRange} m</dd></div>
          </dl>
        </aside>
      )}

      {state.winner && (
        <section className="result" role="dialog" aria-label="Battle result">
          <span className="eyebrow">BATTLE COMPLETE</span>
          <h2>{state.winner === 'usa' ? 'POSITION SECURED' : 'POSITION LOST'}</h2>
          <button type="button" onClick={reset}>REPLAY</button>
        </section>
      )}
    </main>
  )
}
