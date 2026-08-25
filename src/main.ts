import { Cube, isSolved, solvedCube } from './cube'
import { applyAlgorithm } from './notation'
import { createBoard } from './render'
import { randomScramble } from './scramble'
import { solve } from './solver'

const board = createBoard(
  document.getElementById('cube') as HTMLElement,
  document.getElementById('net') as HTMLElement,
)

const statusEl = document.getElementById('status') as HTMLElement
const movesEl = document.getElementById('moves') as HTMLElement
const timeEl = document.getElementById('time') as HTMLElement
const solutionEl = document.getElementById('solution') as HTMLElement
const buttons = Array.from(document.querySelectorAll('button')) as HTMLButtonElement[]

let cube: Cube = solvedCube()
let busy = false

function setStatus(text: string, tone: 'ok' | 'bad' | 'idle'): void {
  statusEl.textContent = text
  statusEl.className = tone === 'idle' ? '' : tone
}

function refresh(): void {
  board.draw(cube)
}

function lock(state: boolean): void {
  busy = state
  for (const button of buttons) button.disabled = state
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function play(tokens: string[], delay: number): Promise<void> {
  for (const token of tokens) {
    cube = applyAlgorithm(cube, [token])
    refresh()
    await wait(delay)
  }
}

async function onScramble(): Promise<void> {
  if (busy) return
  lock(true)
  setStatus('Scrambling', 'idle')
  movesEl.textContent = '0'
  timeEl.innerHTML = '&mdash;'
  solutionEl.innerHTML = '&mdash;'

  await play(randomScramble(25), 60)

  setStatus('Scrambled', 'bad')
  lock(false)
}

async function onSolve(): Promise<void> {
  if (busy) return
  lock(true)
  setStatus('Solving', 'idle')

  const started = performance.now()
  const solution = solve(cube)
  const elapsed = performance.now() - started

  movesEl.textContent = String(solution.moves.length)
  timeEl.textContent = `${elapsed.toFixed(1)} ms`
  solutionEl.textContent = solution.moves.join(' ') || '—'

  await play(solution.moves, 20)

  if (isSolved(cube)) setStatus('Solved', 'ok')
  else setStatus('Unsolved', 'bad')

  lock(false)
}

function onReset(): void {
  if (busy) return
  cube = solvedCube()
  refresh()
  setStatus('Solved', 'ok')
  movesEl.textContent = '0'
  timeEl.innerHTML = '&mdash;'
  solutionEl.innerHTML = '&mdash;'
}

document.getElementById('scramble')?.addEventListener('click', onScramble)
document.getElementById('solve')?.addEventListener('click', onSolve)
document.getElementById('reset')?.addEventListener('click', onReset)

refresh()
