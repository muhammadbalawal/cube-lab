import { Cube, FACES, FACE_OFFSET, Face } from './cube'

const NET_ORIGIN: Record<Face, [number, number]> = {
  U: [0, 3],
  L: [3, 0],
  F: [3, 3],
  R: [3, 6],
  B: [3, 9],
  D: [6, 3],
}

const NET_COLUMNS = 12

export interface Board {
  draw(cube: Cube): void
}

export function createBoard(cubeRoot: HTMLElement, netRoot: HTMLElement): Board {
  const stickers = new Map<number, HTMLElement>()
  const netCells = new Map<number, HTMLElement>()

  for (const face of FACES) {
    const faceEl = document.createElement('div')
    faceEl.className = `face face-${face}`
    for (let i = 0; i < 9; i++) {
      const sticker = document.createElement('div')
      sticker.className = 'sticker'
      stickers.set(FACE_OFFSET[face] + i, sticker)
      faceEl.append(sticker)
    }
    cubeRoot.append(faceEl)
  }

  const grid: (HTMLElement | null)[] = new Array(NET_COLUMNS * 9).fill(null)
  for (const face of FACES) {
    const [row, column] = NET_ORIGIN[face]
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div')
      const slot = (row + Math.floor(i / 3)) * NET_COLUMNS + column + (i % 3)
      grid[slot] = cell
      netCells.set(FACE_OFFSET[face] + i, cell)
    }
  }
  for (const cell of grid) netRoot.append(cell ?? document.createElement('div'))

  return {
    draw(cube: Cube) {
      for (const [index, element] of stickers) {
        element.className = `sticker c-${cube[index]}`
      }
      for (const [index, element] of netCells) {
        element.className = `c-${cube[index]}`
      }
    },
  }
}
