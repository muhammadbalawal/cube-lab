import { Cube, Face, FACE_OFFSET, cloneCube, isSolved, turn } from './cube'
import { formatMove, parseAlgorithm } from './notation'

const SIDES: Face[] = ['F', 'R', 'B', 'L']

const RIGHT_OF: Record<Face, Face> = { F: 'R', R: 'B', B: 'L', L: 'F', U: 'U', D: 'D' }

const FRAMES: Record<Face, Record<Face, Face>> = {
  F: { U: 'U', D: 'D', F: 'F', R: 'R', B: 'B', L: 'L' },
  R: { U: 'U', D: 'D', F: 'R', R: 'B', B: 'L', L: 'F' },
  B: { U: 'U', D: 'D', F: 'B', R: 'L', B: 'F', L: 'R' },
  L: { U: 'U', D: 'D', F: 'L', R: 'F', B: 'R', L: 'B' },
  U: { U: 'U', D: 'D', F: 'F', R: 'R', B: 'B', L: 'L' },
  D: { U: 'U', D: 'D', F: 'F', R: 'R', B: 'B', L: 'L' },
}

interface Slot {
  facelets: number[]
  faces: Face[]
}

const EDGE_SLOTS: Slot[] = [
  { facelets: [7, 19], faces: ['U', 'F'] },
  { facelets: [5, 10], faces: ['U', 'R'] },
  { facelets: [1, 46], faces: ['U', 'B'] },
  { facelets: [3, 37], faces: ['U', 'L'] },
  { facelets: [28, 25], faces: ['D', 'F'] },
  { facelets: [32, 16], faces: ['D', 'R'] },
  { facelets: [34, 52], faces: ['D', 'B'] },
  { facelets: [30, 43], faces: ['D', 'L'] },
  { facelets: [23, 12], faces: ['F', 'R'] },
  { facelets: [48, 14], faces: ['B', 'R'] },
  { facelets: [50, 39], faces: ['B', 'L'] },
  { facelets: [21, 41], faces: ['F', 'L'] },
]

const CORNER_SLOTS: Slot[] = [
  { facelets: [8, 9, 20], faces: ['U', 'R', 'F'] },
  { facelets: [6, 18, 38], faces: ['U', 'F', 'L'] },
  { facelets: [0, 36, 47], faces: ['U', 'L', 'B'] },
  { facelets: [2, 45, 11], faces: ['U', 'B', 'R'] },
  { facelets: [29, 26, 15], faces: ['D', 'F', 'R'] },
  { facelets: [27, 44, 24], faces: ['D', 'L', 'F'] },
  { facelets: [33, 42, 53], faces: ['D', 'L', 'B'] },
  { facelets: [35, 17, 51], faces: ['D', 'R', 'B'] },
]

const U_EDGE_ORDER = [2, 1, 0, 3]
const U_CORNER_ORDER = [0, 1, 2, 3]

const MIDDLE_EJECT: Record<string, string> = {
  'F,R': "R U R'",
  'B,R': "R' U' R",
  'B,L': "L U L'",
  'F,L': "L' U' L",
}

const OLL_EDGES = "F R U R' U' F'"
const PLL_CORNERS = "R' F R' B2 R F' R' B2 R2"
const CORNER_TWIST = "R' D' R D"
const PLL_EDGES = "R U' R U R U R U' R' U' R2"
const INSERT_RIGHT = "U R U' R' U' F' U F"
const INSERT_LEFT = "U' L' U L U F U' F'"

function translate(algorithm: string, frame: Record<Face, Face>): string {
  return algorithm
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => frame[token[0] as Face] + token.slice(1))
    .join(' ')
}

function key(faces: Face[]): string {
  return faces.slice().sort().join(',')
}

export interface Solution {
  moves: string[]
  solved: boolean
}

class Solve {
  cube: Cube
  moves: string[] = []

  constructor(cube: Cube) {
    this.cube = cloneCube(cube)
  }

  colour(face: Face): string {
    return this.cube[FACE_OFFSET[face] + 4]
  }

  apply(algorithm: string): void {
    for (const move of parseAlgorithm(algorithm)) {
      this.cube = turn(this.cube, move.face, move.quarters)
      this.moves.push(formatMove(move.face, move.quarters))
    }
  }

  preview(algorithm: string): Cube {
    let next = this.cube
    for (const move of parseAlgorithm(algorithm)) next = turn(next, move.face, move.quarters)
    return next
  }

  spinTop(quarters: number): void {
    const count = ((quarters % 4) + 4) % 4
    if (count === 1) this.apply('U')
    else if (count === 2) this.apply('U2')
    else if (count === 3) this.apply("U'")
  }

  findEdge(a: string, b: string): { slot: number; at: number[] } {
    for (let i = 0; i < EDGE_SLOTS.length; i++) {
      const [x, y] = EDGE_SLOTS[i].facelets
      const colours = [this.cube[x], this.cube[y]]
      if (colours.includes(a) && colours.includes(b)) {
        return { slot: i, at: [x, y] }
      }
    }
    throw new Error(`edge ${a}${b} not found`)
  }

  findCorner(a: string, b: string, c: string): { slot: number } {
    const wanted = [a, b, c].sort().join('')
    for (let i = 0; i < CORNER_SLOTS.length; i++) {
      const colours = CORNER_SLOTS[i].facelets.map((f) => this.cube[f]).sort().join('')
      if (colours === wanted) return { slot: i }
    }
    throw new Error(`corner ${a}${b}${c} not found`)
  }

  slotSolved(slot: Slot): boolean {
    return slot.facelets.every((f, i) => this.cube[f] === this.colour(slot.faces[i]))
  }

  solveCross(): void {
    const down = this.colour('D')

    for (const side of SIDES) {
      const frame = FRAMES[side]
      const target = EDGE_SLOTS.findIndex((s) => key(s.faces) === key(['D', side]))
      let guard = 0

      while (!this.slotSolved(EDGE_SLOTS[target]) && guard++ < 30) {
        const found = this.findEdge(down, this.colour(side))
        const slot = EDGE_SLOTS[found.slot]

        if (slot.faces.includes('D')) {
          const other = slot.faces.find((f) => f !== 'D') as Face
          this.apply(`${other}2`)
          continue
        }

        if (slot.faces.includes('U')) {
          const position = U_EDGE_ORDER.indexOf(found.slot)
          const wanted = U_EDGE_ORDER.indexOf(target === -1 ? 0 : EDGE_SLOTS.findIndex((s) => key(s.faces) === key(['U', side])))
          this.spinTop(wanted - position)

          const upFacelet = EDGE_SLOTS[EDGE_SLOTS.findIndex((s) => key(s.faces) === key(['U', side]))].facelets[0]
          if (this.cube[upFacelet] === down) this.apply(`${side}2`)
          else this.apply(translate("F R U R'", frame))
          continue
        }

        this.apply(MIDDLE_EJECT[key(slot.faces)])
      }
    }
  }

  solveFirstLayerCorners(): void {
    const down = this.colour('D')

    for (const side of SIDES) {
      const right = RIGHT_OF[side]
      const frame = FRAMES[side]
      const target = CORNER_SLOTS.findIndex((s) => key(s.faces) === key(['D', side, right]))
      const above = CORNER_SLOTS.findIndex((s) => key(s.faces) === key(['U', side, right]))
      let guard = 0

      while (!this.slotSolved(CORNER_SLOTS[target]) && guard++ < 60) {
        const found = this.findCorner(down, this.colour(side), this.colour(right))
        const slot = CORNER_SLOTS[found.slot]

        if (slot.faces.includes('D')) {
          const pair = slot.faces.filter((f) => f !== 'D') as Face[]
          const host = pair.find((f) => RIGHT_OF[f] === pair.find((g) => g !== f)) as Face
          this.apply(translate("R U R'", FRAMES[host]))
          continue
        }

        const position = U_CORNER_ORDER.indexOf(found.slot)
        const wanted = U_CORNER_ORDER.indexOf(above)
        this.spinTop(wanted - position)

        const inserts = ["R U R'", "F' U' F", "R U2 R' U' R U R'"]
        const insert = inserts.find((algorithm) => {
          const result = this.preview(translate(algorithm, frame))
          return CORNER_SLOTS[target].facelets.every(
            (f, i) => result[f] === this.colour(CORNER_SLOTS[target].faces[i]),
          )
        })
        if (insert) this.apply(translate(insert, frame))
      }
    }
  }

  solveMiddleLayer(): void {
    for (const side of SIDES) {
      const right = RIGHT_OF[side]
      const frame = FRAMES[side]
      const target = EDGE_SLOTS.findIndex((s) => key(s.faces) === key([side, right]))
      let guard = 0

      while (!this.slotSolved(EDGE_SLOTS[target]) && guard++ < 30) {
        const found = this.findEdge(this.colour(side), this.colour(right))
        const slot = EDGE_SLOTS[found.slot]

        if (!slot.faces.includes('U')) {
          const pair = slot.faces as Face[]
          const host = pair.find((f) => RIGHT_OF[f] === pair.find((g) => g !== f)) as Face
          this.apply(translate(INSERT_RIGHT, FRAMES[host]))
          continue
        }

        const inserts = [
          translate(INSERT_RIGHT, frame),
          translate(INSERT_LEFT, FRAMES[right]),
        ]

        let placed = false
        for (let spin = 0; spin < 4 && !placed; spin++) {
          for (const insert of inserts) {
            const prefix = spin === 0 ? '' : spin === 1 ? 'U ' : spin === 2 ? 'U2 ' : "U' "
            const candidate = prefix + insert
            const result = this.preview(candidate)
            const ok = EDGE_SLOTS[target].facelets.every(
              (f, i) => result[f] === this.colour(EDGE_SLOTS[target].faces[i]),
            )
            if (ok) {
              this.apply(candidate)
              placed = true
              break
            }
          }
        }
        if (!placed) this.apply('U')
      }
    }
  }

  private topEdgesOriented(): number {
    const up = this.colour('U')
    return [1, 3, 5, 7].filter((f) => this.cube[f] === up).length
  }

  private topCornersOriented(): number {
    const up = this.colour('U')
    return [0, 2, 6, 8].filter((f) => this.cube[f] === up).length
  }

  private topCornersPlaced(): number {
    return CORNER_SLOTS.slice(0, 4).filter((slot) => {
      const have = slot.facelets.map((f) => this.cube[f]).sort().join('')
      const want = slot.faces.map((f) => this.colour(f)).sort().join('')
      return have === want
    }).length
  }

  private searchSpins(
    algorithm: string,
    depth: number,
    goal: (cube: Cube) => boolean,
  ): string | null {
    const spins = ['', 'U ', 'U2 ', "U' "]
    let frontier = ['']

    for (let round = 0; round < depth; round++) {
      const next: string[] = []
      for (const sequence of frontier) {
        for (const spin of spins) {
          const candidate = `${sequence}${spin}${algorithm} `
          if (goal(this.preview(candidate))) return candidate.trim()
          next.push(candidate)
        }
      }
      frontier = next
    }

    return null
  }

  private topCornersPlacedIn(cube: Cube): number {
    return CORNER_SLOTS.slice(0, 4).filter((slot) => {
      const have = slot.facelets.map((f) => cube[f]).sort().join('')
      const want = slot.faces.map((f) => this.colour(f)).sort().join('')
      return have === want
    }).length
  }

  solveTopCross(): void {
    const up = this.colour('U')
    if (this.topEdgesOriented() === 4) return
    const found = this.searchSpins(OLL_EDGES, 4, (cube) =>
      [1, 3, 5, 7].every((f) => cube[f] === up),
    )
    if (found) this.apply(found)
  }

  placeTopCorners(): void {
    if (this.topCornersPlaced() === 4) return
    const found = this.searchSpins(PLL_CORNERS, 3, (cube) => this.topCornersPlacedIn(cube) === 4)
    if (found) this.apply(found)
  }

  orientTopCorners(): void {
    const up = this.colour('U')
    let guard = 0
    while (this.topCornersOriented() < 4 && guard++ < 20) {
      const unsolved = CORNER_SLOTS.slice(0, 4).findIndex((slot) => this.cube[slot.facelets[0]] !== up)
      this.spinTop(-U_CORNER_ORDER.indexOf(unsolved))

      const upFace = CORNER_SLOTS[0].faces[CORNER_SLOTS[0].facelets.findIndex((f) => this.cube[f] === up)]
      if (upFace === 'R') this.apply(`${CORNER_TWIST} ${CORNER_TWIST}`)
      else if (upFace === 'F') this.apply(`${CORNER_TWIST} ${CORNER_TWIST} ${CORNER_TWIST} ${CORNER_TWIST}`)
    }
  }

  alignTop(): void {
    for (let spin = 0; spin < 4; spin++) {
      if (isSolved(this.cube)) return
      this.apply('U')
    }
  }

  placeTopEdges(): void {
    this.alignTop()
    if (isSolved(this.cube)) return

    const found = this.searchSpins(PLL_EDGES, 3, (cube) => {
      let candidate = cube
      for (let spin = 0; spin < 4; spin++) {
        if (isSolved(candidate)) return true
        candidate = turn(candidate, 'U', 1)
      }
      return false
    })

    if (found) this.apply(found)
    this.alignTop()
  }
}

export function solve(cube: Cube): Solution {
  const run = new Solve(cube)
  run.solveCross()
  run.solveFirstLayerCorners()
  run.solveMiddleLayer()
  run.solveTopCross()
  run.placeTopCorners()
  run.orientTopCorners()
  run.placeTopEdges()
  return { moves: run.moves, solved: isSolved(run.cube) }
}
