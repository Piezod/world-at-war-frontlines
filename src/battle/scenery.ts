import { Color3, MeshBuilder, PBRMaterial, Scene, ShadowGenerator, Texture, TransformNode } from '@babylonjs/core'

function material(scene: Scene, name: string, color: string): PBRMaterial {
  const result = new PBRMaterial(name, scene)
  result.albedoColor = Color3.FromHexString(color)
  result.roughness = 1
  result.metallic = 0
  return result
}

function texture(scene: Scene, name: string, scale: number): Texture {
  const texture = new Texture(`${import.meta.env.BASE_URL}assets/textures/${name}.jpg`, scene)
  texture.uScale = scale
  texture.vScale = scale
  return texture
}

export function createScenery(scene: Scene, shadows: ShadowGenerator): void {
  const grass = material(scene, 'grass', '#c4c6a9')
  grass.albedoTexture = texture(scene, 'aerial_grass_rock', 35)
  const dirt = material(scene, 'dirt', '#c0aa8c')
  const roadX = material(scene, 'road-x', '#c0aa8c')
  const roadXTexture = texture(scene, 'brown_mud_leaves_01', 1)
  roadXTexture.uScale = 24
  roadX.albedoTexture = roadXTexture
  const roadZ = material(scene, 'road-z', '#c0aa8c')
  const roadZTexture = texture(scene, 'brown_mud_leaves_01', 1)
  roadZTexture.vScale = 24
  roadZ.albedoTexture = roadZTexture
  const crop = material(scene, 'crop', '#a49a68')
  const leaves = material(scene, 'leaves', '#586844')
  const darkLeaves = material(scene, 'dark-leaves', '#45563b')
  const bark = material(scene, 'bark', '#594b35')
  const stone = material(scene, 'stone', '#aaa594')
  stone.albedoTexture = texture(scene, 'plastered_stone_wall', 1)
  const roof = material(scene, 'roof', '#665b50')
  const wood = material(scene, 'wood', '#695442')

  const ground = MeshBuilder.CreateGround('terrain', { width: 500, height: 500 }, scene)
  ground.material = grass
  ground.receiveShadows = true
  ground.metadata = { ground: true }

  function box(name: string, x: number, y: number, z: number, width: number, height: number, depth: number, mat: PBRMaterial, cast = false) {
    const mesh = MeshBuilder.CreateBox(name, { width, height, depth }, scene)
    mesh.position.set(x, y, z)
    mesh.material = mat
    mesh.isPickable = false
    mesh.receiveShadows = true
    if (cast) shadows.addShadowCaster(mesh)
    return mesh
  }

  // Fields and paths extend beyond the playable area.
  box('road', 0, 0.025, 0, 160, 0.04, 5.2, roadX)
  box('cross-road', 7, 0.027, -5, 4.4, 0.04, 120, roadZ)
  for (let row = -4; row <= 4; row++) {
    for (let col = -4; col <= 4; col++) {
      if (Math.abs(col) < 2 && Math.abs(row) < 2) continue
      const field = box(`field-${row}-${col}`, col * 48, 0.01, row * 42, 43, 0.02, 36, (row + col) % 3 === 0 ? crop : grass)
      field.rotation.y = ((row + col) % 3) * 0.04
    }
  }
  for (let i = -10; i <= 10; i++) {
    box(`furrow-a-${i}`, -43, 0.04, i * 1.1 + 20, 32, 0.04, 0.12, dirt)
    box(`furrow-b-${i}`, 48, 0.04, i * 1.1 - 25, 30, 0.04, 0.12, dirt)
  }

  function hedge(x: number, z: number, length: number, alongX: boolean) {
    const count = Math.ceil(length / 1.8)
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 1.8
      const bush = MeshBuilder.CreateSphere(`hedge-${x}-${z}-${i}`, { diameter: 2.3, segments: 8 }, scene)
      bush.scaling.set(1.05, 0.75 + (i % 3) * 0.09, 0.9)
      bush.position.set(x + (alongX ? offset : 0), 0.75, z + (alongX ? 0 : offset))
      bush.material = i % 2 ? leaves : darkLeaves
      bush.isPickable = false
      shadows.addShadowCaster(bush)
    }
  }
  hedge(-20, -12, 21, true)
  hedge(22, -13, 19, true)
  hedge(-22, 14, 16, true)
  hedge(22, 15, 17, true)
  hedge(-38, 0, 35, false)
  hedge(40, 0, 35, false)
  for (let i = -3; i <= 3; i++) {
    hedge(i * 48, -42, 38, true)
    hedge(i * 48, 42, 38, true)
  }

  function tree(x: number, z: number, scale: number) {
    const trunk = MeshBuilder.CreateCylinder('tree-trunk', { height: 4 * scale, diameterTop: 0.35 * scale, diameterBottom: 0.7 * scale, tessellation: 6 }, scene)
    trunk.position.set(x, 2 * scale, z)
    trunk.material = bark
    trunk.isPickable = false
    shadows.addShadowCaster(trunk)
    for (let i = 0; i < 3; i++) {
      const crown = MeshBuilder.CreateSphere('tree-crown', { diameter: (4.2 - i * 0.36) * scale, segments: 9 }, scene)
      crown.position.set(x + (i - 1) * 0.9 * scale, (4.4 + (i % 2) * 0.8) * scale, z + (i === 1 ? 0.8 : -0.5) * scale)
      crown.scaling.y = 0.8
      crown.material = i === 1 ? leaves : darkLeaves
      crown.isPickable = false
      shadows.addShadowCaster(crown)
    }
  }
  ;[[-32, -25], [-34, 20], [34, 22], [34, -22], [-49, -10], [50, 5], [-8, -30], [12, 28], [0, -50], [65, 20], [-65, -12]].forEach(([x, z], i) => tree(x, z, 0.8 + (i % 3) * 0.15))

  function house(x: number, z: number, angle: number) {
    const group = new TransformNode('farmhouse', scene)
    group.position.set(x, 0, z)
    group.rotation.y = angle
    const part = (name: string, px: number, py: number, pz: number, w: number, h: number, d: number, mat: PBRMaterial) => {
      const mesh = box(name, 0, 0, 0, w, h, d, mat, true)
      mesh.parent = group
      mesh.position.set(px, py, pz)
    }
    part('farm-walls', 0, 2, 0, 8, 4, 5, stone)
    part('roof-left', -2, 4.55, 0, 4.8, 0.35, 5.8, roof)
    part('roof-right', 2, 4.55, 0, 4.8, 0.35, 5.8, roof)
    const roofParts = group.getChildMeshes().filter((mesh) => mesh.name.startsWith('roof-'))
    roofParts[0].rotation.z = -0.44
    roofParts[1].rotation.z = 0.44
    part('door', 0, 1.05, -2.54, 1.1, 2.1, 0.08, wood)
    for (const px of [-2.4, 2.4]) {
      part('window', px, 2.35, -2.54, 1, 1.1, 0.08, wood)
      part('window-lintel', px, 2.95, -2.58, 1.2, 0.12, 0.1, stone)
    }
    part('chimney', 2.1, 5.3, 0.9, 0.7, 2, 0.7, stone)
  }
  house(0, -16, 0)
  house(-48, -25, 0.25)
  house(53, 27, -0.3)

  for (let i = -5; i <= 5; i++) {
    box(`stone-wall-${i}`, i * 1.1, 0.55, 19, 1.04, 1.1, 0.55, stone, true)
  }
  for (let i = 0; i < 9; i++) {
    box(`trench-${i}`, -4 + i * 1.1, 0.25, 11, 1.05, 0.5, 0.8, dirt)
  }
}
