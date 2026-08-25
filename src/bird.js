import * as THREE from 'three'
import { CONFIG } from './config.js'

function mat(color, extras = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.48,
    metalness: 0.04,
    ...extras,
  })
}

export class Bird {
  constructor() {
    this.group = new THREE.Group()
    this.y = 3.4
    this.vy = 0
    this.flapT = 0
    this.time = 0

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 20), mat(0xf5c518))
    body.scale.set(1.18, 0.94, 1.08)
    body.castShadow = true
    this.group.add(body)

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), mat(0xfff3c2, { roughness: 0.62 }))
    belly.position.set(0.02, -0.12, 0.14)
    belly.scale.set(0.95, 0.72, 0.82)
    belly.castShadow = true
    this.group.add(belly)

    const beakUpper = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 12), mat(0xff8c1a, { roughness: 0.35 }))
    beakUpper.rotation.z = -Math.PI / 2
    beakUpper.position.set(0.44, 0.02, 0)
    this.group.add(beakUpper)

    const beakLower = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 10), mat(0xe07010, { roughness: 0.4 }))
    beakLower.rotation.z = -Math.PI / 2
    beakLower.position.set(0.4, -0.06, 0)
    this.group.add(beakLower)

    const eyeWhite = mat(0xfffdf8, { roughness: 0.3 })
    const pupilMat = mat(0x1a140c, { roughness: 0.2 })
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), eyeWhite)
      eye.position.set(0.22, 0.12, 0.26 * side)
      this.group.add(eye)
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pupilMat)
      pupil.position.set(0.28, 0.13, 0.3 * side)
      this.group.add(pupil)
    }

    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xe8a50c))
    tuft.position.set(-0.02, 0.34, 0)
    tuft.scale.set(0.9, 1.2, 0.7)
    this.group.add(tuft)

    const wingGeo = new THREE.BoxGeometry(0.16, 0.07, 0.4)
    const wingMat = mat(0xe39b0c)
    this.leftWing = new THREE.Mesh(wingGeo, wingMat)
    this.rightWing = new THREE.Mesh(wingGeo, wingMat)
    this.leftWing.position.set(-0.02, 0.02, 0.34)
    this.rightWing.position.set(-0.02, 0.02, -0.34)
    this.leftWing.castShadow = true
    this.rightWing.castShadow = true
    this.group.add(this.leftWing, this.rightWing)

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 8), mat(0xd88908))
    tail.rotation.z = Math.PI / 2
    tail.position.set(-0.4, 0.02, 0)
    tail.scale.set(0.6, 1, 1.3)
    this.group.add(tail)

    this.group.position.set(CONFIG.birdX, this.y, 0)
  }

  reset() {
    this.y = 3.4
    this.vy = 0
    this.flapT = 0
    this.time = 0
    this.group.position.set(CONFIG.birdX, this.y, 0)
    this.group.rotation.set(0, -0.35, 0)
  }

  flap() {
    this.vy = CONFIG.flapImpulse
    this.flapT = 1
  }

  hover(dt) {
    this.time += dt
    this.y = 3.4 + Math.sin(this.time * CONFIG.hoverSpeed) * CONFIG.hoverAmplitude
    this.vy = 0
    this.sync(dt, true)
  }

  update(dt) {
    this.vy -= CONFIG.gravity * dt
    this.vy = Math.max(-CONFIG.maxFallSpeed, Math.min(CONFIG.maxRiseSpeed, this.vy))
    this.y += this.vy * dt
    this.sync(dt, false)
  }

  sync(dt, idle) {
    this.flapT = Math.max(0, this.flapT - dt * 5.5)
    const idleWave = idle ? Math.sin(this.time * 8) * 0.28 : 0
    const flapWave = Math.sin(this.flapT * Math.PI) * 0.85
    const wing = idleWave + flapWave
    this.leftWing.rotation.x = 0.18 + wing
    this.rightWing.rotation.x = -0.18 - wing
    this.group.position.y = this.y
    const pitch = idle ? Math.sin(this.time * CONFIG.hoverSpeed) * 0.08 : this.vy * 0.075
    this.group.rotation.z = THREE.MathUtils.clamp(pitch, -0.85, 0.55)
    this.group.rotation.y = -0.35
    this.group.rotation.x = Math.sin((this.time || 0) * 3) * 0.03
  }
}
