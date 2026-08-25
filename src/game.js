import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Bird } from './bird.js'
import { Pipes } from './pipes.js'
import { World } from './world.js'
import { createUI } from './ui.js'
import { CONFIG, hitsBounds, hitsPipe } from './config.js'

const BEST_KEY = 'flappy-bird-3d-best'

export class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.state = 'ready'
    this.score = 0
    this.best = Number(localStorage.getItem(BEST_KEY) || 0)
    this.overAt = 0
    this.clock = new THREE.Clock()
    this.ui = createUI()

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap

    this.scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 80)
    this.camera.position.set(-2.4, 4.15, 10.2)
    this.look = new THREE.Vector3(2.2, 3.1, 0)
    this.camera.lookAt(this.look)

    this.world = new World(this.scene)
    this.pipes = new Pipes(this.scene)
    this.bird = new Bird()
    this.scene.add(this.bird.group)

    this.onResize = this.onResize.bind(this)
    this.onPointer = this.onPointer.bind(this)
    this.onKey = this.onKey.bind(this)
    window.addEventListener('resize', this.onResize)
    window.addEventListener('pointerdown', this.onPointer)
    window.addEventListener('keydown', this.onKey)
    this.ui.actionEl.addEventListener('click', (event) => {
      event.stopPropagation()
      this.flap()
    })

    this.ui.setScore(0)
    this.ui.showReady()
    this.loop = this.loop.bind(this)
    this.renderer.setAnimationLoop(this.loop)
  }

  onResize() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  onPointer(event) {
    if (event.target.closest?.('#action')) return
    this.flap()
  }

  onKey(event) {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault()
      if (event.repeat) return
      this.flap()
    }
  }

  flap() {
    const now = performance.now()
    if (this.state === 'over') {
      if (now - this.overAt < 420) return
      this.reset()
      this.state = 'playing'
      this.ui.hidePanel()
      this.bird.flap()
      return
    }
    if (this.state === 'ready') {
      this.state = 'playing'
      this.ui.hidePanel()
    }
    this.bird.flap()
  }

  reset() {
    this.state = 'ready'
    this.score = 0
    this.bird.reset()
    this.pipes.reset()
    this.ui.setScore(0)
    this.ui.showReady()
  }

  crash() {
    this.state = 'over'
    this.overAt = performance.now()
    this.best = Math.max(this.best, this.score)
    localStorage.setItem(BEST_KEY, String(this.best))
    this.ui.showOver(this.score, this.best)
  }

  collide() {
    if (hitsBounds(this.bird.y)) return true
    return this.pipes.items.some((pipe) =>
      hitsPipe(CONFIG.birdX, this.bird.y, pipe.x, pipe.gapCenter),
    )
  }

  loop() {
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const playing = this.state === 'playing'
    this.world.update(dt, playing || this.state === 'ready')

    if (this.state === 'ready') {
      this.bird.hover(dt)
    } else if (this.state === 'playing') {
      this.bird.update(dt)
      this.pipes.update(dt, CONFIG.birdX, () => {
        this.score += 1
        this.ui.setScore(this.score)
      })
      if (this.collide()) this.crash()
    } else {
      this.bird.update(dt)
      this.bird.y = Math.max(CONFIG.groundY, this.bird.y)
      this.bird.group.position.y = this.bird.y
    }

    const lookY = 3.05 + this.bird.y * 0.12
    this.look.y += (lookY - this.look.y) * 0.08
    this.camera.position.y += (4.0 + this.bird.y * 0.1 - this.camera.position.y) * 0.08
    this.camera.lookAt(this.look)

    this.renderer.render(this.scene, this.camera)
  }
}
