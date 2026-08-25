# cube-lab

A Rubik's cube simulator with a layer-by-layer solver, in TypeScript.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm test
```

Scramble the cube, hit Solve, and the solution plays back move by move.
Move count and solver time are shown alongside the cube.

## How it works

The cube is 54 facelets in a flat array, six faces of nine, ordered
U R F D L B. A turn is a set of 4-cycles over that array, so every move
is a permutation and four quarter turns is the identity.

`solver.ts` implements the beginner layer-by-layer method:

1. bottom cross
2. bottom corners
3. middle layer edges
4. top cross
5. top corner permutation
6. top corner orientation
7. top edge permutation

Each stage works in a rotated frame so the same algorithm handles all
four sides — `FRAMES` maps canonical face letters onto real ones, which
keeps the case analysis to one slot per stage instead of four.

Solutions run around 180-220 moves. The method is naive by design: it
never looks ahead, and it re-applies whole algorithms rather than
cancelling redundant turns.

## Layout

| File | Purpose |
| --- | --- |
| `src/cube.ts` | facelet model, move permutations, solved check |
| `src/notation.ts` | move parsing and formatting |
| `src/solver.ts` | layer-by-layer solver |
| `src/scramble.ts` | random scramble generation |
| `src/render.ts` | 3D cube and unfolded net |
| `src/main.ts` | UI wiring and playback |
