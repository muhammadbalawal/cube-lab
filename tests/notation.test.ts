import { describe, expect, it } from 'vitest'
import { isSolved, solvedCube } from '../src/cube'
import { applyAlgorithm, invertAlgorithm, parseMove } from '../src/notation'

describe('notation', () => {
  it('reads a plain face turn', () => {
    expect(parseMove('R')).toEqual({ face: 'R', quarters: 1 })
  })

  it('reads a prime turn', () => {
    expect(parseMove("R'")).toEqual({ face: 'R', quarters: 3 })
  })

  it('rejects an unknown face', () => {
    expect(() => parseMove('X')).toThrow()
  })

  it('runs an algorithm and its inverse back to solved', () => {
    const tokens = ["R", "U", "F'", "L", "B'", "D"]
    let cube = applyAlgorithm(solvedCube(), tokens)
    cube = applyAlgorithm(cube, invertAlgorithm(tokens))
    expect(isSolved(cube)).toBe(true)
  })
})
