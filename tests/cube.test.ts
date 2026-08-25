import { describe, expect, it } from 'vitest'
import { FACES, isSolved, solvedCube, turn } from '../src/cube'

describe('cube mechanics', () => {
  it('starts solved', () => {
    expect(isSolved(solvedCube())).toBe(true)
  })

  it('returns to solved after four quarter turns', () => {
    for (const face of FACES) {
      let cube = solvedCube()
      for (let i = 0; i < 4; i++) cube = turn(cube, face, 1)
      expect(isSolved(cube), `${face} x4`).toBe(true)
    }
  })

  it('undoes a quarter turn with its inverse', () => {
    for (const face of FACES) {
      const cube = turn(turn(solvedCube(), face, 1), face, 3)
      expect(isSolved(cube), `${face} then ${face}'`).toBe(true)
    }
  })

  it('keeps nine stickers of every colour', () => {
    let cube = solvedCube()
    for (const face of FACES) cube = turn(cube, face, 1)
    const counts = new Map<string, number>()
    for (const sticker of cube) counts.set(sticker, (counts.get(sticker) ?? 0) + 1)
    for (const count of counts.values()) expect(count).toBe(9)
  })

  it('restores the cube after six sexy moves on every adjacent pair', () => {
    const pairs: [typeof FACES[number], typeof FACES[number]][] = [
      ['R', 'U'], ['U', 'R'], ['F', 'U'], ['L', 'U'],
      ['B', 'U'], ['R', 'F'], ['F', 'L'], ['L', 'B'],
      ['B', 'R'], ['D', 'F'], ['D', 'R'], ['D', 'L'],
    ]
    for (const [a, b] of pairs) {
      let cube = solvedCube()
      for (let i = 0; i < 6; i++) {
        cube = turn(cube, a, 1)
        cube = turn(cube, b, 1)
        cube = turn(cube, a, 3)
        cube = turn(cube, b, 3)
      }
      expect(isSolved(cube), `(${a} ${b} ${a}' ${b}')x6`).toBe(true)
    }
  })
})
