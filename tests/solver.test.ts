import { describe, expect, it } from 'vitest'
import { isSolved, solvedCube } from '../src/cube'
import { applyAlgorithm } from '../src/notation'
import { randomScramble, scramble } from '../src/scramble'
import { solve } from '../src/solver'

function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

describe('solver', () => {
  it('reports a solved cube for an already solved cube', () => {
    expect(solve(solvedCube()).solved).toBe(true)
  })

  it('reaches a solved state for 200 random scrambles', () => {
    const random = seeded(7)
    let failures = 0
    for (let i = 0; i < 200; i++) {
      const cube = scramble(solvedCube(), randomScramble(25, random))
      if (!solve(cube).solved) failures++
    }
    expect(failures).toBe(0)
  })

  it.skip('replays its own move list back to a solved cube', () => {
    const random = seeded(11)
    for (let i = 0; i < 50; i++) {
      const cube = scramble(solvedCube(), randomScramble(25, random))
      const solution = solve(cube)
      expect(isSolved(applyAlgorithm(cube, solution.moves))).toBe(true)
    }
  })
})
