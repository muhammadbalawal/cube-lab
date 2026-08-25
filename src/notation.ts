import { Cube, Face, turn } from './cube'

const FACE_LETTERS = new Set(['U', 'R', 'F', 'D', 'L', 'B'])

export interface Move {
  face: Face
  quarters: number
}

export function parseMove(token: string): Move {
  const face = token[0] as Face
  if (!FACE_LETTERS.has(face)) throw new Error(`unknown face: ${token}`)

  const suffix = token.slice(1)
  if (suffix === '') return { face, quarters: 1 }
  if (suffix === "'") return { face, quarters: 3 }
  if (suffix === '2') return { face, quarters: 2 }
  throw new Error(`unknown modifier: ${token}`)
}

export function formatMove(face: Face, quarters: number): string {
  if (quarters === 2) return `${face}2`
  if (quarters === 3) return `${face}'`
  return face
}

export function parseAlgorithm(algorithm: string): Move[] {
  return algorithm.trim().split(/\s+/).filter(Boolean).map(parseMove)
}

export function applyAlgorithm(cube: Cube, algorithm: string | string[]): Cube {
  const tokens = Array.isArray(algorithm)
    ? algorithm
    : algorithm.trim().split(/\s+/).filter(Boolean)

  let next = cube
  for (const token of tokens) {
    const move = parseMove(token)
    next = turn(next, move.face, move.quarters)
  }
  return next
}

export function invertToken(token: string): string {
  if (token.endsWith("'")) return token.slice(0, -1)
  if (token.endsWith('2')) return token
  return `${token}'`
}

export function invertAlgorithm(tokens: string[]): string[] {
  return tokens.slice().reverse().map(invertToken)
}
