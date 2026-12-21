import { parse } from 'css-tree'
import type { Simplify } from 'type-fest'

/** A cell in a grid layout matrix. `null` marks an empty cell. */
export type GridCell = string | null

/** A grid layout matrix of rows and cells. */
export type GridLayout = ReadonlyArray<ReadonlyArray<GridCell>>

/** Named grid layout matrices passed to `createGridAreas`. */
export type GridAreasInput = Readonly<Record<string, GridLayout>>

type NullCell = null | `.${string}`
type IsTuple<T extends ReadonlyArray<unknown>> = number extends T['length'] ? false : true
type CellAt<L extends GridAreasInput> = L[keyof L][number][number]
type AreaName<L extends GridAreasInput> = Exclude<CellAt<L>, NullCell>
type CellValue<C extends GridCell> = C extends null ? '.' : C extends string ? C : never

type JoinCells<Cells extends ReadonlyArray<GridCell>> =
  IsTuple<Cells> extends false
    ? string
    : Cells extends readonly []
      ? ''
      : Cells extends readonly [
            infer Head extends GridCell,
            ...infer Rest extends ReadonlyArray<GridCell>,
          ]
        ? Rest extends readonly []
          ? CellValue<Head>
          : `${CellValue<Head>} ${JoinCells<Rest>}`
        : string

type RowTemplate<Row extends ReadonlyArray<GridCell>> =
  IsTuple<Row> extends true ? `"${JoinCells<Row>}"` : string

type RowsTemplate<Rows extends ReadonlyArray<ReadonlyArray<GridCell>>> =
  IsTuple<Rows> extends false
    ? string
    : Rows extends readonly []
      ? ''
      : Rows extends readonly [
            infer Head extends ReadonlyArray<GridCell>,
            ...infer Rest extends ReadonlyArray<ReadonlyArray<GridCell>>,
          ]
        ? RowTemplate<Head> extends infer HeadTemplate extends string
          ? string extends HeadTemplate
            ? string
            : Rest extends readonly []
              ? HeadTemplate
              : `${HeadTemplate} ${RowsTemplate<Rest>}`
          : string
        : string

/** Grid tokens returned by `createGridAreas`. */
export type GridAreas<L extends GridAreasInput> = {
  /** `grid-area` values keyed by each named cell. */
  area: Simplify<{ [K in AreaName<L>]: K }>
  /** `grid-template-areas` values keyed by layout name. */
  template: Simplify<{ -readonly [K in keyof L]: RowsTemplate<L[K]> }>
}

interface AreaBounds {
  minRow: number
  maxRow: number
  minCol: number
  maxCol: number
  count: number
}

const EMPTY_CELL = /^\.+$/
const RESERVED_CELL_NAMES = new Set([
  'auto',
  'default',
  'inherit',
  'initial',
  'none',
  'revert',
  'revert-layer',
  'span',
  'unset',
])

function isIdentifier(value: string): boolean {
  if (value.includes('\\')) {
    return false
  }

  try {
    const node = parse(value, { context: 'value' })

    if (node.type !== 'Value' || node.children.size !== 1) {
      return false
    }

    const child = node.children.first
    return child?.type === 'Identifier' && child.name === value
  } catch {
    return false
  }
}

/**
 * Creates grid tokens from named layout matrices. Named cells become `grid-area` values, and
 * layouts become `grid-template-areas` strings. Empty cells are written as `.` in templates and
 * omitted from areas.
 */
export function createGridAreas<const L extends GridAreasInput>(layouts: L): GridAreas<L> {
  if (layouts === null || typeof layouts !== 'object' || Array.isArray(layouts)) {
    throw new Error('createGridAreas: expected a record of grid layouts')
  }

  const entries = Object.entries(layouts) as Array<[string, GridLayout]>

  if (entries.length === 0) {
    throw new Error('createGridAreas: expected at least one layout')
  }

  const areaNames = new Set<string>()
  const templates: Array<[string, string]> = []

  for (const [layoutName, rows] of entries) {
    if (!Array.isArray(rows)) {
      throw new Error(`createGridAreas: layout "${layoutName}" must be an array of rows`)
    }

    if (rows.length === 0) {
      throw new Error(`createGridAreas: layout "${layoutName}" must have at least one row`)
    }

    const firstRow = rows[0]

    if (!Array.isArray(firstRow)) {
      throw new Error(`createGridAreas: layout "${layoutName}" row 1 must be an array of cells`)
    }

    if (firstRow.length === 0) {
      throw new Error(`createGridAreas: layout "${layoutName}" row 1 must have at least one cell`)
    }

    const width = firstRow.length
    const lines: Array<string> = []
    const areaBounds = new Map<string, AreaBounds>()

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex]
      const rowNumber = rowIndex + 1

      if (!Array.isArray(row)) {
        throw new Error(
          `createGridAreas: layout "${layoutName}" row ${rowNumber} must be an array of cells`,
        )
      }

      if (row.length === 0) {
        throw new Error(
          `createGridAreas: layout "${layoutName}" row ${rowNumber} must have at least one cell`,
        )
      }

      if (row.length !== width) {
        throw new Error(
          `createGridAreas: layout "${layoutName}" row ${rowNumber} has ${row.length} cells, expected ${width}`,
        )
      }

      const cells: Array<string> = []

      for (let colIndex = 0; colIndex < row.length; colIndex++) {
        const cell = row[colIndex]
        const columnNumber = colIndex + 1

        if (cell !== null && typeof cell !== 'string') {
          throw new Error(
            `createGridAreas: layout "${layoutName}" row ${rowNumber}, column ${columnNumber} must be a string or null`,
          )
        }

        if (cell === null) {
          cells.push('.')
          continue
        }

        if (EMPTY_CELL.test(cell)) {
          cells.push(cell)
          continue
        }

        if (RESERVED_CELL_NAMES.has(cell.toLowerCase())) {
          throw new Error(
            `createGridAreas: layout "${layoutName}" row ${rowNumber}, column ${columnNumber} has reserved cell name "${cell}"`,
          )
        }

        if (!isIdentifier(cell)) {
          throw new Error(
            `createGridAreas: layout "${layoutName}" row ${rowNumber}, column ${columnNumber} has invalid cell name "${cell}"`,
          )
        }

        cells.push(cell)
        areaNames.add(cell)

        const bounds = areaBounds.get(cell)

        if (bounds === undefined) {
          areaBounds.set(cell, {
            minRow: rowIndex,
            maxRow: rowIndex,
            minCol: colIndex,
            maxCol: colIndex,
            count: 1,
          })
        } else {
          bounds.minRow = Math.min(bounds.minRow, rowIndex)
          bounds.maxRow = Math.max(bounds.maxRow, rowIndex)
          bounds.minCol = Math.min(bounds.minCol, colIndex)
          bounds.maxCol = Math.max(bounds.maxCol, colIndex)
          bounds.count += 1
        }
      }

      lines.push(`"${cells.join(' ')}"`)
    }

    for (const [areaName, bounds] of areaBounds) {
      const expected = (bounds.maxRow - bounds.minRow + 1) * (bounds.maxCol - bounds.minCol + 1)

      if (bounds.count !== expected) {
        throw new Error(
          `createGridAreas: layout "${layoutName}" area "${areaName}" must form a contiguous rectangle`,
        )
      }
    }

    templates.push([layoutName, lines.join(' ')])
  }

  const area = Object.fromEntries(Array.from(areaNames, (name): [string, string] => [name, name]))
  const template = Object.fromEntries(templates)

  return { area, template } as GridAreas<L>
}
