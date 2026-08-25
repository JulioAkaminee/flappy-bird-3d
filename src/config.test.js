import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CONFIG, hitsBounds, hitsPipe, passedPipe, stepBird } from './config.js'

test('gravity pulls the bird down', () => {
  const next = stepBird(3, 0, 0.1)
  assert.ok(next.vy < 0)
  assert.ok(next.y < 3)
})

test('flap impulse is later applied as an upward velocity in the game', () => {
  const next = stepBird(3, CONFIG.flapImpulse, 1 / 60)
  assert.ok(next.y > 3)
})

test('ground and ceiling collisions', () => {
  assert.equal(hitsBounds(CONFIG.groundY), true)
  assert.equal(hitsBounds(CONFIG.ceilingY), true)
  assert.equal(hitsBounds(3.5), false)
})

test('pipe collision only inside the shaft, not the gap', () => {
  assert.equal(hitsPipe(0, 1, 0, 4), true)
  assert.equal(hitsPipe(0, 4, 0, 4), false)
  assert.equal(hitsPipe(5, 1, 0, 4), false)
})

test('score triggers after the bird clears a pipe', () => {
  assert.equal(passedPipe(2, 0, false), true)
  assert.equal(passedPipe(0, 2, false), false)
  assert.equal(passedPipe(2, 0, true), false)
})
