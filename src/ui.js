export function createUI() {
  const scoreEl = document.querySelector('#score')
  const panelEl = document.querySelector('#panel')
  const resultEl = document.querySelector('#result')
  const actionEl = document.querySelector('#action')
  const titleEl = panelEl.querySelector('h1')
  const hintEl = panelEl.querySelector('.hint')

  function setScore(value) {
    scoreEl.textContent = String(value)
  }

  function showReady() {
    titleEl.textContent = 'Flappy Bird 3D'
    hintEl.textContent = 'Space, click, or tap to flap'
    resultEl.classList.add('hidden')
    actionEl.textContent = 'Play'
    panelEl.classList.remove('hidden')
  }

  function hidePanel() {
    panelEl.classList.add('hidden')
  }

  function showOver(score, best) {
    titleEl.textContent = 'Game Over'
    hintEl.textContent = 'Flap to try again'
    resultEl.textContent = `Score ${score}  ·  Best ${best}`
    resultEl.classList.remove('hidden')
    actionEl.textContent = 'Restart'
    panelEl.classList.remove('hidden')
  }

  return { setScore, showReady, hidePanel, showOver, actionEl }
}
