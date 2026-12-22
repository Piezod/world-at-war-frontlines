import { useEffect, useRef, useState } from 'react'
import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  MeshBuilder, Scene, ShadowGenerator, StandardMaterial, Vector3,
} from '@babylonjs/core'
import { createBattleState } from '../core/simulation/BattleEngine'
import { findPath } from '../core/simulation/navigation'
import { getUnitDefinition } from '../core/simulation/unitCatalog'
import { updateBattle } from '../core/simulation/updateBattle'
import type { BattleState, Vector2 } from '../core/simulation/types'
import type { City } from '../campaign/cities'
import { createScenery } from './scenery'
import { createUnitModel } from './unitModels'
import { UnitPortrait } from './UnitPortrait'

interface Props {
  city: City
  onComplete: (victory: boolean) => void
}

const categoryNames = { infantry: 'INFANTERÍA', medium_tank: 'BLINDADO', mortar: 'APOYO / MORTERO', anti_tank: 'CAÑÓN ANTITANQUE' }

export function BattleView({ city, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<BattleState>(createBattleState())
  const [state, setState] = useState<BattleState>(() => ({ ...stateRef.current, units: stateRef.current.units.map((unit) => ({ ...unit })) }))
  const [notice, setNotice] = useState('Selecciona una unidad y marca su destino.')
  const publish = () => setState({ ...stateRef.current, units: stateRef.current.units.map((unit) => ({ ...unit })) })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new Engine(canvas, true, { antialias: true })
    const scene = new Scene(engine)
    scene.clearColor = new Color4(0.61, 0.69, 0.65, 1)
    scene.ambientColor = new Color3(0.55, 0.56, 0.47)
    scene.fogMode = Scene.FOGMODE_EXP2
    scene.fogDensity = 0.0025
    scene.fogColor = new Color3(0.61, 0.69, 0.65)

    const camera = new ArcRotateCamera('tactical-camera', -Math.PI / 2.5, 0.91, 62, new Vector3(0, 0, 0), scene)
    camera.lowerRadiusLimit = 28
    camera.upperRadiusLimit = 85
    camera.minZ = 0.3
    camera.wheelPrecision = 12
    camera.inputs.clear()
    camera.inputs.addMouseWheel()
    camera.attachControl(canvas, true)
    const sky = new HemisphericLight('sky', new Vector3(0, 1, 0), scene)
    sky.intensity = 0.85
    sky.groundColor = new Color3(0.35, 0.31, 0.24)
    const sun = new DirectionalLight('sun', new Vector3(-0.5, -1, 0.35), scene)
    sun.position = new Vector3(35, 55, -30)
    sun.intensity = 1.65
    const shadows = new ShadowGenerator(1024, sun)
    shadows.useBlurExponentialShadowMap = true
    shadows.blurKernel = 16
    shadows.darkness = 0.28
    createScenery(scene, shadows)

    const models = new Map(stateRef.current.units.map((unit) => [unit.id, createUnitModel(scene, shadows, unit)]))
    const range = MeshBuilder.CreateTorus('range', { diameter: 2, thickness: 0.055, tessellation: 100 }, scene)
    const rangeMat = new StandardMaterial('range-material', scene)
    rangeMat.emissiveColor = Color3.FromHexString('#c4d28d')
    rangeMat.alpha = 0.6
    range.material = rangeMat
    range.isPickable = false
    range.setEnabled(false)
    const marker = MeshBuilder.CreateTorus('destination', { diameter: 1.6, thickness: 0.1, tessellation: 32 }, scene)
    marker.material = rangeMat
    marker.isPickable = false
    marker.setEnabled(false)

    const shots: { mesh: ReturnType<typeof MeshBuilder.CreateLines>; expires: number }[] = []
    const smoke: { mesh: ReturnType<typeof MeshBuilder.CreateSphere>; material: StandardMaterial; born: number; expires: number }[] = []
    const lastFired = new Map<string, number>()
    let simulationTime = 0
    let accumulator = 0
    let publishTimer = 0
    const keys = new Set<string>()
    const active = new Map<number, { x: number; y: number }>()
    let gesture: { x: number; y: number; lastX: number; lastY: number; unitId?: string; moved: boolean } | null = null
    let pinchDistance: number | null = null

    const groundPoint = (event: PointerEvent): Vector2 | null => {
      const bounds = canvas.getBoundingClientRect()
      const hit = scene.pick(event.clientX - bounds.left, event.clientY - bounds.top, (mesh) => mesh.name === 'terrain')
      return hit?.pickedPoint ? { x: hit.pickedPoint.x, y: hit.pickedPoint.z } : null
    }
    const selectUnit = (id: string) => {
      const target = stateRef.current.units.find((unit) => unit.id === id && unit.faction === 'usa' && unit.health > 0)
      if (!target) return
      for (const unit of stateRef.current.units) unit.selected = unit.id === id
      setNotice('Pulsa el terreno o arrastra la unidad para moverla.')
      publish()
    }
    const moveSelected = (point: Vector2 | null) => {
      const unit = stateRef.current.units.find((item) => item.selected && item.health > 0)
      if (!unit || !point || stateRef.current.winner) return
      const path = findPath(unit.position, point)
      if (!path) {
        setNotice('Destino inaccesible. Elige un terreno despejado.')
        return
      }
      unit.destination = point
      unit.path = path
      setNotice('Orden de movimiento recibida.')
      publish()
    }
    const down = (event: PointerEvent) => {
      canvas.setPointerCapture(event.pointerId)
      active.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (active.size > 1) { gesture = null; return }
      if (event.button === 2) { moveSelected(groundPoint(event)); return }
      const bounds = canvas.getBoundingClientRect()
      const hit = scene.pick(event.clientX - bounds.left, event.clientY - bounds.top, (mesh) => Boolean(mesh.metadata?.unitId))
      const unitId = hit?.pickedMesh?.metadata?.unitId as string | undefined
      if (unitId) selectUnit(unitId)
      gesture = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, unitId, moved: false }
    }
    const move = (event: PointerEvent) => {
      if (!active.has(event.pointerId)) return
      active.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (active.size === 2) {
        const [a, b] = [...active.values()]
        const distance = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinchDistance !== null) camera.radius = Math.max(28, Math.min(85, camera.radius - (distance - pinchDistance) * 0.12))
        pinchDistance = distance
        return
      }
      if (!gesture) return
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 7) gesture.moved = true
      if (gesture.moved && !gesture.unitId) {
        const dx = event.clientX - gesture.lastX
        const dy = event.clientY - gesture.lastY
        camera.target.x = Math.max(-25, Math.min(25, camera.target.x - dx * camera.radius / 750))
        camera.target.z = Math.max(-18, Math.min(18, camera.target.z - dy * camera.radius / 550))
      }
      gesture.lastX = event.clientX
      gesture.lastY = event.clientY
    }
    const up = (event: PointerEvent) => {
      active.delete(event.pointerId)
      pinchDistance = null
      if (event.button === 2 || !gesture) return
      if ((gesture.unitId && gesture.moved) || (!gesture.unitId && !gesture.moved)) moveSelected(groundPoint(event))
      gesture = null
    }
    const keydown = (event: KeyboardEvent) => {
      if (event.repeat) return
      keys.add(event.code)
      if (event.code === 'Space') {
        event.preventDefault()
        stateRef.current.paused = !stateRef.current.paused
        publish()
      }
    }
    const keyup = (event: KeyboardEvent) => keys.delete(event.code)
    const context = (event: Event) => event.preventDefault()
    const resize = () => engine.resize()
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    canvas.addEventListener('contextmenu', context)
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', keyup)
    window.addEventListener('resize', resize)

    engine.runRenderLoop(() => {
      const delta = Math.min(engine.getDeltaTime() / 1000, 0.1)
      accumulator += delta
      while (accumulator >= 0.05) {
        const before = stateRef.current.units.map((unit) => unit.ammo)
        updateBattle(stateRef.current, 0.05)
        simulationTime += 0.05
        stateRef.current.units.forEach((unit, index) => {
          if (unit.ammo >= before[index] || !unit.targetId) return
          const target = stateRef.current.units.find((item) => item.id === unit.targetId)
          if (!target) return
          const line = MeshBuilder.CreateLines('shot', { points: [new Vector3(unit.position.x, 1.3, unit.position.y), new Vector3(target.position.x, 1, target.position.y)] }, scene)
          line.color = Color3.FromHexString('#f0d7a1')
          line.isPickable = false
          shots.push({ mesh: line, expires: simulationTime + 0.12 })
          lastFired.set(unit.id, simulationTime)
          for (let i = 0; i < 3; i++) {
            const particle = MeshBuilder.CreateSphere('impact-smoke', { diameter: 0.5 + i * 0.2, segments: 6 }, scene)
            const material = new StandardMaterial('impact-smoke-material', scene)
            material.diffuseColor = Color3.FromHexString(i === 0 ? '#b9a17c' : '#817b69')
            material.alpha = 0.65
            particle.material = material
            particle.position.set(target.position.x + (i - 1) * 0.45, 0.4 + i * 0.2, target.position.y + (i % 2) * 0.4)
            particle.isPickable = false
            smoke.push({ mesh: particle, material, born: simulationTime, expires: simulationTime + 1.2 })
          }
        })
        accumulator -= 0.05
      }
      for (let i = shots.length - 1; i >= 0; i--) {
        if (shots[i].expires <= simulationTime) { shots[i].mesh.dispose(); shots.splice(i, 1) }
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const particle = smoke[i]
        const progress = (simulationTime - particle.born) / (particle.expires - particle.born)
        if (progress >= 1) { particle.mesh.dispose(); particle.material.dispose(); smoke.splice(i, 1); continue }
        particle.material.alpha = 0.6 * (1 - progress)
        particle.mesh.position.y += delta * 0.8
        particle.mesh.scaling.setAll(1 + progress)
      }
      for (const unit of stateRef.current.units) {
        const model = models.get(unit.id)!
        model.root.position.set(unit.position.x, 0, unit.position.y)
        model.root.rotation.y = -unit.rotation
        model.root.setEnabled(unit.health > 0)
        model.limbs.forEach((limb, index) => { limb.rotation.z = unit.destination ? Math.sin(simulationTime * 9 + index * Math.PI) * 0.35 : 0 })
        if (model.turret) model.turret.position.x = Math.max(0, 0.22 - (simulationTime - (lastFired.get(unit.id) ?? -1))) * -1
      }
      const selected = stateRef.current.units.find((unit) => unit.selected && unit.health > 0)
      range.setEnabled(Boolean(selected))
      marker.setEnabled(Boolean(selected?.destination))
      if (selected) {
        const radius = getUnitDefinition(selected.definitionId).weaponRange
        range.scaling.set(radius, 1, radius)
        range.position.set(selected.position.x, 0.12, selected.position.y)
        if (selected.destination) marker.position.set(selected.destination.x, 0.13, selected.destination.y)
      }
      const pan = delta * camera.radius * 0.35
      if (keys.has('KeyA')) camera.target.x -= pan
      if (keys.has('KeyD')) camera.target.x += pan
      if (keys.has('KeyW')) camera.target.z += pan
      if (keys.has('KeyS')) camera.target.z -= pan
      camera.target.x = Math.max(-25, Math.min(25, camera.target.x))
      camera.target.z = Math.max(-18, Math.min(18, camera.target.z))
      publishTimer += delta
      if (publishTimer >= 0.2) { publish(); publishTimer = 0 }
      scene.render()
    })

    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('contextmenu', context)
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('keyup', keyup)
      window.removeEventListener('resize', resize)
      scene.dispose()
      engine.dispose()
    }
  }, [])

  const selected = state.units.find((unit) => unit.selected && unit.health > 0)
  const togglePause = () => { stateRef.current.paused = !stateRef.current.paused; publish() }
  const selectFromCard = (id: string) => {
    for (const unit of stateRef.current.units) unit.selected = unit.id === id && unit.health > 0
    publish()
  }

  return (
    <main className="battle-shell">
      <canvas ref={canvasRef} className="battle-canvas" aria-label="Campo de batalla táctico" />
      <header className="battle-header">
        <div className="battle-brand"><span className="eyebrow">OPERACIÓN OVERLORD / NORMANDÍA 1944</span><strong>{city.name.toUpperCase()} <i>— SECTOR DE COMBATE</i></strong></div>
        <div className="battle-objective"><span>OBJETIVO DE MISIÓN</span><b>Elimina las fuerzas enemigas</b></div>
        <button className="pause-button" onClick={togglePause}>{state.paused ? '▶  REANUDAR' : 'Ⅱ  PAUSA TÁCTICA'}</button>
      </header>
      <div className="battle-hint"><span className="eyebrow">ORDEN DEL CUARTEL GENERAL</span><p>{notice}</p></div>
      <div className="camera-guide"><b>CONTROLES</b><span>Arrastrar terreno · cámara</span><span>Rueda / pellizco · zoom</span><span>W A S D · desplazar</span></div>
      <section className="company-bar" aria-label="Compañía">
        <div className="company-label"><span>★</span><div><b>COMPAÑÍA</b><small>FUERZAS ALIADAS</small></div></div>
        <div className="unit-cards">
          {state.units.filter((unit) => unit.faction === 'usa').map((unit) => {
            const definition = getUnitDefinition(unit.definitionId)
            return <button key={unit.id} className={`unit-card ${unit.selected ? 'is-selected' : ''}`} onClick={() => selectFromCard(unit.id)} disabled={unit.health <= 0} aria-pressed={Boolean(unit.selected)}>
              <span className="unit-portrait"><UnitPortrait category={definition.category} /></span>
              <span className="unit-card-info"><b>{definition.name}</b><small>{categoryNames[definition.category]}</small><span className="health-track"><span style={{ width: `${100 * unit.health / definition.maxHealth}%` }} /></span><small>{unit.health} PV &nbsp; / &nbsp; {unit.ammo} MUNICIÓN</small></span>
            </button>
          })}
        </div>
        {selected && <div className="selected-detail"><small>UNIDAD SELECCIONADA</small><b>{getUnitDefinition(selected.definitionId).weaponRange} m</b><span>ALCANCE DE FUEGO</span></div>}
      </section>
      {state.winner && <section className="result" role="dialog" aria-label="Resultado de la batalla">
        <span className="eyebrow">INFORME DE COMBATE / {city.name.toUpperCase()}</span>
        <div className="result-star">★</div>
        <h2>{state.winner === 'usa' ? 'POSICIÓN ASEGURADA' : state.winner === 'draw' ? 'EMPATE' : 'OPERACIÓN FALLIDA'}</h2>
        <p>{state.winner === 'usa' ? 'Las fuerzas enemigas han sido eliminadas.' : state.winner === 'draw' ? 'Ambas fuerzas han sido eliminadas.' : 'La compañía ha perdido el sector.'}</p>
        <button className="deploy-button" onClick={() => onComplete(state.winner === 'usa')}>VOLVER AL MAPA →</button>
      </section>}
    </main>
  )
}
