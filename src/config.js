export const CONFIG = {
  gravity: 22,
  flapImpulse: 8.35,
  maxFallSpeed: 16,
  maxRiseSpeed: 9.5,
  scrollSpeed: 4.7,
  birdX: 0,
  birdRadius: 0.3,
  groundY: 0.42,
  ceilingY: 7.85,
  pipeWidth: 1.18,
  pipeDepth: 1.9,
  gapHeight: 2.32,
  pipeSpacing: 5.9,
  firstPipeX: 11,
  pipeCount: 5,
  worldTop: 10.5,
  hoverAmplitude: 0.22,
  hoverSpeed: 2.4,
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function randomGapCenter() {
  const min = CONFIG.groundY + CONFIG.gapHeight * 0.5 + 0.7
  const max = CONFIG.ceilingY - CONFIG.gapHeight * 0.5 - 0.7
  return min + Math.random() * (max - min)
}

export function stepBird(y, vy, dt) {
  vy -= CONFIG.gravity * dt
  vy = clamp(vy, -CONFIG.maxFallSpeed, CONFIG.maxRiseSpeed)
  y += vy * dt
  return { y, vy }
}

export function hitsBounds(y, radius = CONFIG.birdRadius) {
  return y - radius <= CONFIG.groundY || y + radius >= CONFIG.ceilingY
}

export function hitsPipe(birdX, birdY, pipeX, gapCenter, radius = CONFIG.birdRadius) {
  const halfW = CONFIG.pipeWidth * 0.5 + radius * 0.35
  if (Math.abs(birdX - pipeX) > halfW) return false
  const gapHalf = CONFIG.gapHeight * 0.5 - radius
  return Math.abs(birdY - gapCenter) > gapHalf
}

export function passedPipe(birdX, pipeX, alreadyScored) {
  return !alreadyScored && birdX > pipeX + CONFIG.pipeWidth * 0.5
}
