import { Color3, MeshBuilder, PBRMaterial, Scene, ShadowGenerator, TransformNode, Vector3 } from '@babylonjs/core'
import type { BattleUnit } from '../core/simulation/types'
import { getUnitDefinition } from '../core/simulation/unitCatalog'

export interface UnitModel {
  root: TransformNode
  turret?: TransformNode
  limbs: TransformNode[]
}

export function createUnitModel(scene: Scene, shadows: ShadowGenerator, unit: BattleUnit): UnitModel {
  const root = new TransformNode(`unit-${unit.id}`, scene)
  const definition = getUnitDefinition(unit.definitionId)
  const green = unit.faction === 'usa'
  const mats = new Map<string, PBRMaterial>()
  const mat = (name: string, color: string, metallic = 0) => {
    let result = mats.get(name)
    if (!result) {
      result = new PBRMaterial(`${unit.id}-${name}`, scene)
      result.albedoColor = Color3.FromHexString(color)
      result.metallic = metallic
      result.roughness = 0.9
      mats.set(name, result)
    }
    return result
  }
  const uniform = mat('uniform', green ? '#707b53' : '#777a70')
  const metal = mat('metal', green ? '#68704c' : '#777467', 0.25)
  const dark = mat('dark', '#343933', 0.2)
  const skin = mat('skin', '#c4a288')
  const canvas = mat('canvas', '#999075')
  const limbs: TransformNode[] = []

  const box = (name: string, parent: TransformNode, x: number, y: number, z: number, w: number, h: number, d: number, material: PBRMaterial) => {
    const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene)
    mesh.parent = parent
    mesh.position.set(x, y, z)
    mesh.material = material
    mesh.metadata = { unitId: unit.id }
    shadows.addShadowCaster(mesh)
    return mesh
  }
  const sphere = (name: string, parent: TransformNode, x: number, y: number, z: number, rx: number, ry: number, rz: number, material: PBRMaterial) => {
    const mesh = MeshBuilder.CreateSphere(name, { diameter: 1, segments: 8 }, scene)
    mesh.parent = parent
    mesh.position.set(x, y, z)
    mesh.scaling.set(rx, ry, rz)
    mesh.material = material
    mesh.metadata = { unitId: unit.id }
    shadows.addShadowCaster(mesh)
    return mesh
  }
  const cylinder = (name: string, parent: TransformNode, x: number, y: number, z: number, diameter: number, height: number, material: PBRMaterial, rotation = 0) => {
    const mesh = MeshBuilder.CreateCylinder(name, { diameter, height, tessellation: 10 }, scene)
    mesh.parent = parent
    mesh.position.set(x, y, z)
    mesh.rotation.z = rotation
    mesh.material = material
    mesh.metadata = { unitId: unit.id }
    shadows.addShadowCaster(mesh)
    return mesh
  }

  function soldier(x: number, z: number, index: number) {
    const person = new TransformNode(`soldier-${unit.id}-${index}`, scene)
    person.parent = root
    person.position.set(x, 0, z)
    box('torso', person, 0, 1.13, 0, 0.46, 0.65, 0.26, uniform)
    box('pack', person, -0.24, 1.18, 0, 0.18, 0.45, 0.35, canvas)
    sphere('head', person, 0, 1.62, 0, 0.32, 0.37, 0.3, skin)
    sphere('helmet', person, 0, 1.79, 0, 0.42, 0.22, 0.4, uniform)
    for (const side of [-1, 1]) {
      const leg = new TransformNode(`leg-${index}-${side}`, scene)
      leg.parent = person
      leg.position.set(0, 0.83, side * 0.12)
      box('leg', leg, 0, -0.35, 0, 0.18, 0.7, 0.17, uniform)
      box('boot', leg, 0.08, -0.72, 0, 0.32, 0.14, 0.2, dark)
      limbs.push(leg)
      box('arm', person, 0.04, 1.17, side * 0.32, 0.2, 0.52, 0.16, uniform).rotation.z = -0.45
    }
    box('rifle', person, 0.35, 1.25, 0.27, 0.95, 0.07, 0.07, dark)
  }

  let turret: TransformNode | undefined
  if (definition.category === 'medium_tank') {
    box('lower-hull', root, 0, 0.76, 0, 4.1, 0.85, 2.3, metal)
    box('upper-hull', root, -0.1, 1.29, 0, 3.2, 0.6, 2.1, metal)
    for (const side of [-1, 1]) {
      box('track', root, 0, 0.55, side * 1.22, 4.4, 0.8, 0.45, dark)
      for (let i = 0; i < 6; i++) {
        const wheel = cylinder('road-wheel', root, -1.65 + i * 0.66, 0.55, side * 1.47, 0.58, 0.12, metal)
        wheel.rotation.x = Math.PI / 2
      }
    }
    turret = new TransformNode('turret', scene)
    turret.parent = root
    turret.position.y = 1.78
    sphere('turret-dome', turret, -0.25, 0.16, 0, 2.2, 0.95, 1.85, metal)
    cylinder('turret-hatch', turret, -0.4, 0.62, 0, 0.65, 0.12, dark)
    cylinder('tank-gun', turret, 1.35, 0.25, 0, 0.19, 2.4, dark, Math.PI / 2)
    box('stowage', root, -1.35, 1.72, 0.8, 0.75, 0.25, 0.35, canvas)
  } else {
    const count = definition.category === 'infantry' ? 4 : 2
    for (let i = 0; i < count; i++) soldier(-0.7 + Math.floor(i / 2) * 1.1, (i % 2 - 0.5) * 1.25, i)
    if (definition.category === 'anti_tank') {
      box('gun-shield', root, 0.45, 0.85, 0, 0.2, 1.2, 1.5, metal)
      cylinder('gun-barrel', root, 1.2, 1.0, 0, 0.14, 2.1, dark, Math.PI / 2)
      for (const side of [-1, 1]) {
        const wheel = cylinder('gun-wheel', root, -0.1, 0.42, side * 0.85, 0.85, 0.16, dark)
        wheel.rotation.x = Math.PI / 2
      }
    }
    if (definition.category === 'mortar') {
      const tube = cylinder('mortar-tube', root, 0.65, 0.7, 0, 0.17, 1.4, dark, -0.45)
      tube.rotation.z = -0.45
      box('mortar-base', root, 0.35, 0.08, 0, 0.7, 0.16, 0.7, dark)
    }
  }

  root.position = new Vector3(unit.position.x, 0, unit.position.y)
  return { root, turret, limbs }
}
