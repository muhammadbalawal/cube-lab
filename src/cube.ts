export type Face = 'U' | 'R' | 'F' | 'D' | 'L' | 'B'
export type Cube = string[]

export const FACES: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']

export const FACE_OFFSET: Record<Face, number> = {
  U: 0, R: 9, F: 18, D: 27, L: 36, B: 45,
}

export const COLORS: Record<Face, string> = {
  U: 'W', R: 'R', F: 'G', D: 'Y', L: 'O', B: 'B',
}

type Cycle = readonly number[]

const MOVE_CYCLES: Record<Face, Cycle[]> = {
  U: [
    [0, 2, 8, 6], [1, 5, 7, 3],
    [18, 36, 45, 9], [19, 37, 46, 10], [20, 38, 47, 11],
  ],
  R: [
    [9, 11, 17, 15], [10, 14, 16, 12],
    [8, 45, 35, 26], [5, 48, 32, 23], [2, 51, 29, 20],
  ],
  F: [
    [18, 20, 26, 24], [19, 23, 25, 21],
    [6, 9, 29, 44], [7, 12, 28, 41], [8, 15, 27, 38],
  ],
  D: [
    [27, 29, 35, 33], [28, 32, 34, 30],
    [24, 15, 51, 42], [25, 16, 52, 43], [26, 17, 53, 44],
  ],
  L: [
    [36, 38, 44, 42], [37, 41, 43, 39],
    [0, 18, 27, 53], [3, 21, 30, 50], [6, 24, 33, 47],
  ],
  B: [
    [45, 47, 53, 51], [46, 50, 52, 48],
    [2, 36, 33, 17], [1, 39, 34, 14], [0, 42, 35, 11],
  ],
}

export function solvedCube(): Cube {
  const cube: Cube = []
  for (const face of FACES) {
    for (let i = 0; i < 9; i++) cube.push(COLORS[face])
  }
  return cube
}

export function cloneCube(cube: Cube): Cube {
  return cube.slice()
}

export function isSolved(cube: Cube): boolean {
  for (const face of FACES) {
    const offset = FACE_OFFSET[face]
    const centre = cube[offset + 4]
    for (let i = 0; i < 9; i++) {
      if (cube[offset + i] !== centre) return false
    }
  }
  return true
}

export function turn(cube: Cube, face: Face, quarters: number): Cube {
  let next = cloneCube(cube)
  const count = ((quarters % 4) + 4) % 4
  for (let n = 0; n < count; n++) {
    const source = next
    next = source.slice()
    for (const cycle of MOVE_CYCLES[face]) {
      for (let i = 0; i < cycle.length; i++) {
        const from = cycle[i]
        const to = cycle[(i + 1) % cycle.length]
        next[to] = source[from]
      }
    }
  }
  return next
}

export function faceAt(index: number): Face {
  return FACES[Math.floor(index / 9)]
}
