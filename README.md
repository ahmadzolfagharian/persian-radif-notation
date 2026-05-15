# Persian Radif Notation Editor

A Windows desktop application for notating, editing, and playing back Persian traditional radif music.

This repository implements **Phase 1 (MVP)** from the project specification:

- **Mode B (Data Grid)** — Excel-like editing with dropdowns for predefined values
- **Excel I/O** — read & write `.xlsx` files using the column structure defined in the spec
- **Autocomplete** — for the `bahr` / `bakhsh` section tag column
- **Validation** — required-column and predefined-value checks, displayed inline

Later phases (visual notation, microtonal MIDI playback, custom glyphs) will be added in follow-up PRs.

---

## Tech stack

- [Electron](https://www.electronjs.org/) (desktop shell, Windows/macOS/Linux)
- [TypeScript](https://www.typescriptlang.org/)
- [React](https://react.dev/) (renderer UI)
- [Vite](https://vitejs.dev/) (renderer bundler)
- [ExcelJS](https://github.com/exceljs/exceljs) (`.xlsx` read/write in the main process)
- [Vitest](https://vitest.dev/) (unit tests)

---

## Project layout

```
electron/             # Electron main process + preload (Node side)
  main.ts             # window + menu + IPC handlers
  preload.ts          # contextBridge API exposed to the renderer
  excel.ts            # xlsx serialize / parse
  types.ts            # Note + column list
  __tests__/          # unit tests for excel roundtrip

src/                  # React renderer (browser side)
  App.tsx             # top-level UI: toolbar, score-name, grid, footer
  components/
    DataGrid.tsx      # the spreadsheet
    AutocompleteInput.tsx  # datalist-based bahr/bakhsh autocomplete
  data/
    types.ts          # Note + column list (mirror of electron/types.ts)
    constants.ts      # predefined value sets (note names, accidentals, ...)
    validation.ts     # required-column + value-set checks
  lib/
    notes.ts          # emptyNote helper
  styles.css

index.html            # renderer entry html
vite.config.ts
tsconfig.json         # renderer (DOM, JSX)
tsconfig.electron.json # main/preload (CommonJS, Node)
```

---

## Excel column structure

The MVP reads and writes the columns defined in the spec, in this order:

| Column | Type | Notes |
|---|---|---|
| `name` | text | Score name (repeated on every row) |
| `octave` | integer | e.g. `3`, `4`, `5` |
| `notes` | enum | `do` / `re` / `mi` / `fa` / `sol` / `la` / `si` |
| `Accident` | enum | `koron` / `sori` / `bemol` / `diez` / `bekar` / `0` |
| `duration` | enum | `ch` / `chn` / `sy` / `syn` / `se` / `sen` / `tu` / `tun` / `me` / `men` |
| `Mezrab` | enum | `r2` / `r3` / `r4` / `0` |
| `teknik` | enum | `eb` / `ep` / `ke` / `0` (user-extensible in Phase 4) |
| `motif` / `vazheh` | enum | `[` / `]` / `2` / `3` / `0` |
| `khat` | integer | line number |
| `jomleh` | enum | `0` / `1` |
| `bahr` / `bakhsh` | text (autocomplete) | free-form section tag |
| `tozih` | text | free-text comment |

`notes` and `duration` are **required**. Unknown enum values are flagged as warnings (not blocking) so files from third-party tools can still be opened.

---

## Development

```bash
npm install
npm run dev          # vite + tsc --watch + electron, all in one
```

The app opens automatically. Edits made in the renderer hot-reload; edits to `electron/*.ts` recompile the main process — restart electron to pick those up.

### Build (production)

```bash
npm run build        # tsc -> dist-electron/, vite build -> dist/
npm start            # launch electron against the built bundle
```

### Quality

```bash
npm run typecheck    # tsc --noEmit for both projects
npm run lint         # eslint
npm test             # vitest (xlsx roundtrip + validation unit tests)
```

---

## Roadmap

| Phase | Status |
|---|---|
| 1 — Mode B grid + xlsx I/O + autocomplete | **this PR** |
| 2 — Mode A visual staff notation, synced with Mode B | planned |
| 3 — Microtonal MIDI playback with user-defined frequencies | planned |
| 4 — Custom glyph/element editor, navigation panel, tag library | planned |
