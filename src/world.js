import * as THREE from 'three'
import { CONFIG } from './config.js'

function makeCloud() {
  const group = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0,
  })
  const parts = [
    [0, 0, 0, 0.62],
    [0.55, 0.08, 0.1, 0.48],
    [-0.5, 0.04, -0.08, 0.44],
    [0.1, 0.28, 0, 0.4],
  ]
  for (const [x, y, z, r] of parts) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = false
    group.add(mesh)
  }
  return group
}

function stripeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#7ecf38'
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = '#6bb82c'
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(i * 8, 0, 4, 64)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(18, 6)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export class World {
  constructor(scene) {
    this.scene = scene
    this.groundTiles = []
    this.clouds = []
    this.hills = []
    this.tileSize = 12

    scene.background = new THREE.Color(0x7ec8e3)
    scene.fog = new THREE.Fog(0x8fd0e8, 16, 46)

    const hemi = new THREE.HemisphereLight(0xcfefff, 0x8a6a32, 1.05)
    scene.add(hemi)

    const sun = new THREE.DirectionalLight(0xfff4d2, 1.55)
    sun.position.set(-8, 14, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 40
    sun.shadow.camera.left = -16
    sun.shadow.camera.right = 16
    sun.shadow.camera.top = 12
    sun.shadow.camera.bottom = -8
    sun.shadow.bias = -0.0008
    scene.add(sun)

    const fill = new THREE.DirectionalLight(0x9ad0ff, 0.28)
    fill.position.set(6, 4, -8)
    scene.add(fill)

    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff1a8 }),
    )
    sunMesh.position.set(-12, 11, -16)
    scene.add(sunMesh)

    const groundMat = new THREE.MeshStandardMaterial({
      map: stripeTexture(),
      color: 0x8fd63f,
      roughness: 0.9,
      metalness: 0,
    })
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x73c42e, roughness: 0.85 })
    const dirtMat = new THREE.MeshStandardMaterial({ color: 0xc49a4a, roughness: 0.92 })

    for (let i = 0; i < 6; i += 1) {
      const tile = new THREE.Group()
      const dirt = new THREE.Mesh(new THREE.BoxGeometry(this.tileSize, 1.8, 18), dirtMat)
      dirt.position.y = -0.9
      dirt.receiveShadow = true
      const grass = new THREE.Mesh(new THREE.BoxGeometry(this.tileSize, 0.18, 18), grassMat)
      grass.position.y = 0.09
      grass.receiveShadow = true
      const top = new THREE.Mesh(new THREE.BoxGeometry(this.tileSize, 0.02, 18), groundMat)
      top.position.y = 0.19
      top.receiveShadow = true
      tile.add(dirt, grass, top)
      tile.position.x = i * this.tileSize - this.tileSize
      scene.add(tile)
      this.groundTiles.push(tile)
    }

    const hillMat = new THREE.MeshStandardMaterial({ color: 0x4ea01f, roughness: 0.95 })
    const farHillMat = new THREE.MeshStandardMaterial({ color: 0x7bb56a, roughness: 1 })
    for (let i = 0; i < 8; i += 1) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(2.2 + Math.random(), 16, 12), i < 4 ? hillMat : farHillMat)
      hill.scale.set(1.6, 0.7, 1.1)
      hill.position.set(i * 7 - 8, 0.2, -9 - (i % 3) * 2.5)
      scene.add(hill)
      this.hills.push(hill)
    }

    for (let i = 0; i < 7; i += 1) {
      const cloud = makeCloud()
      cloud.position.set(i * 6 - 6, 5.4 + (i % 3) * 0.7, -6 - (i % 2) * 3)
      cloud.scale.setScalar(0.9 + (i % 3) * 0.18)
      scene.add(cloud)
      this.clouds.push(cloud)
    }
  }

  update(dt, playing) {
    const speed = playing ? CONFIG.scrollSpeed : 1.2
    const span = this.tileSize * this.groundTiles.length
    for (const tile of this.groundTiles) {
      tile.position.x -= speed * dt
      if (tile.position.x < -this.tileSize * 2) {
        tile.position.x += span
      }
    }
    for (const hill of this.hills) {
      hill.position.x -= speed * 0.35 * dt
      if (hill.position.x < -16) hill.position.x += 56
    }
    for (const cloud of this.clouds) {
      cloud.position.x -= speed * 0.22 * dt
      if (cloud.position.x < -14) cloud.position.x += 42
    }
  }
}
