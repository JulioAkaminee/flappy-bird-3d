import * as THREE from 'three'
import { CONFIG, randomGapCenter } from './config.js'

function pipeMaterial(color) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.42,
    metalness: 0.08,
  })
}

function makePipeHalf(isTop) {
  const group = new THREE.Group()
  const shaftMat = pipeMaterial(0x5dbb2d)
  const lipMat = pipeMaterial(0x3f9a1a)
  const stripeMat = pipeMaterial(0x78d445)

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), shaftMat)
  shaft.castShadow = true
  shaft.receiveShadow = true
  group.add(shaft)

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.01, 1, 0.18), stripeMat)
  stripe.position.z = 0.42
  group.add(stripe)

  const lip = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.38, 2.12), lipMat)
  lip.castShadow = true
  lip.receiveShadow = true
  group.add(lip)

  group.userData = { shaft, stripe, lip, isTop }
  return group
}

function layoutHalf(half, gapCenter, isTop) {
  const gapTop = gapCenter + CONFIG.gapHeight * 0.5
  const gapBottom = gapCenter - CONFIG.gapHeight * 0.5
  const { shaft, stripe, lip } = half.userData

  if (isTop) {
    const height = Math.max(0.8, CONFIG.worldTop - gapTop)
    const y = gapTop + height * 0.5
    shaft.scale.set(CONFIG.pipeWidth, height, CONFIG.pipeDepth)
    shaft.position.set(0, y, 0)
    stripe.scale.set(CONFIG.pipeWidth, height, 1)
    stripe.position.set(0, y, CONFIG.pipeDepth * 0.22)
    lip.position.set(0, gapTop + 0.2, 0)
  } else {
    const height = Math.max(0.8, gapBottom - 0.02)
    const y = height * 0.5
    shaft.scale.set(CONFIG.pipeWidth, height, CONFIG.pipeDepth)
    shaft.position.set(0, y, 0)
    stripe.scale.set(CONFIG.pipeWidth, height, 1)
    stripe.position.set(0, y, CONFIG.pipeDepth * 0.22)
    lip.position.set(0, gapBottom - 0.2, 0)
  }
}

export class Pipes {
  constructor(scene) {
    this.scene = scene
    this.items = []
    for (let i = 0; i < CONFIG.pipeCount; i += 1) {
      const root = new THREE.Group()
      const top = makePipeHalf(true)
      const bottom = makePipeHalf(false)
      root.add(top, bottom)
      scene.add(root)
      this.items.push({
        root,
        top,
        bottom,
        x: CONFIG.firstPipeX + i * CONFIG.pipeSpacing,
        gapCenter: i === 0 ? 3.55 : randomGapCenter(),
        scored: false,
      })
    }
    this.layoutAll()
  }

  layoutAll() {
    for (const pipe of this.items) {
      layoutHalf(pipe.top, pipe.gapCenter, true)
      layoutHalf(pipe.bottom, pipe.gapCenter, false)
      pipe.root.position.set(pipe.x, 0, 0)
    }
  }

  reset() {
    this.items.forEach((pipe, i) => {
      pipe.x = CONFIG.firstPipeX + i * CONFIG.pipeSpacing
      pipe.gapCenter = i === 0 ? 3.55 : randomGapCenter()
      pipe.scored = false
    })
    this.layoutAll()
  }

  update(dt, birdX, onScore) {
    const recycleAt = birdX - 8
    const span = CONFIG.pipeSpacing * CONFIG.pipeCount
    for (const pipe of this.items) {
      pipe.x -= CONFIG.scrollSpeed * dt
      if (pipe.x < recycleAt) {
        pipe.x += span
        pipe.gapCenter = randomGapCenter()
        pipe.scored = false
        layoutHalf(pipe.top, pipe.gapCenter, true)
        layoutHalf(pipe.bottom, pipe.gapCenter, false)
      }
      pipe.root.position.x = pipe.x
      if (!pipe.scored && birdX > pipe.x + CONFIG.pipeWidth * 0.5) {
        pipe.scored = true
        onScore()
      }
    }
  }
}
