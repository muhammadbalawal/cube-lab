import { Cube, Face } from './cube'
import { applyAlgorithm } from './notation'

const FACES: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']
const SUFFIXES = ['', "'", '2']

export function randomScramble(length = 25, random: () => number = Math.random): string[] {
  const tokens: string[] = []
  let previous: Face | null = null

  while (tokens.length < length) {
    const face = FACES[Math.floor(random() * FACES.length)]
    if (face === previous) continue
    previous = face
    tokens.push(face + SUFFIXES[Math.floor(random() * SUFFIXES.length)])
  }

  return tokens
}

export function scramble(cube: Cube, tokens: string[]): Cube {
  return applyAlgorithm(cube, tokens)
}
