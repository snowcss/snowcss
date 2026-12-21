import { describe, expectTypeOf, it } from 'vitest'

import { createGridAreas } from './grid-areas'
import { defineSystem } from './system'

describe('createGridAreas types', () => {
  it('infers exact area keys and values and template literals', () => {
    const grid = createGridAreas({
      full: [
        ['header', 'header'],
        ['sidebar', 'content'],
      ],
      compact: [['header'], ['content']],
    })

    expectTypeOf<keyof typeof grid.area>().toEqualTypeOf<'header' | 'sidebar' | 'content'>()
    expectTypeOf<keyof typeof grid.template>().toEqualTypeOf<'full' | 'compact'>()
    expectTypeOf(grid.area.header).toEqualTypeOf<'header'>()
    expectTypeOf(grid.area.sidebar).toEqualTypeOf<'sidebar'>()
    expectTypeOf(grid.area.content).toEqualTypeOf<'content'>()
    expectTypeOf(grid.template.full).toEqualTypeOf<'"header header" "sidebar content"'>()
    expectTypeOf(grid.template.compact).toEqualTypeOf<'"header" "content"'>()
  })

  it('handles null and dot cells in types', () => {
    const grid = createGridAreas({
      full: [
        ['header', null],
        ['.', 'content'],
        ['..', null],
      ],
    })

    expectTypeOf<keyof typeof grid.area>().toEqualTypeOf<'header' | 'content'>()
    expectTypeOf(grid.area.header).toEqualTypeOf<'header'>()
    expectTypeOf(grid.template.full).toEqualTypeOf<'"header ." ". content" ".. ."'>()
  })

  it('falls back to string when rows or layouts are widened', () => {
    const rows: ReadonlyArray<ReadonlyArray<string | null>> = [['header', null]]
    const widenedRows = createGridAreas({ full: rows })

    expectTypeOf(widenedRows.template).toEqualTypeOf<{ full: string }>()
    expectTypeOf<keyof typeof widenedRows.area>().toEqualTypeOf<string>()
    expectTypeOf(widenedRows.area.header).toEqualTypeOf<string>()

    const layouts: Record<string, ReadonlyArray<ReadonlyArray<string | null>>> = {
      full: [['header', null]],
    }

    const widenedLayouts = createGridAreas(layouts)

    expectTypeOf(widenedLayouts.template).toEqualTypeOf<Record<string, string>>()
    expectTypeOf<keyof typeof widenedLayouts.area>().toEqualTypeOf<string>()
    expectTypeOf(widenedLayouts.area.header).toEqualTypeOf<string>()
  })

  it('rejects invalid input shapes', () => {
    createGridAreas({
      full: [
        // @ts-expect-error - cells must be strings or null
        ['header', 1],
      ],
    })

    createGridAreas({
      // @ts-expect-error - layouts must be rows of cells
      full: ['header'],
    })
  })

  it('provides exact token paths in defineSystem', () => {
    const system = defineSystem({
      grid: createGridAreas({
        full: [
          ['header', 'header'],
          ['sidebar', 'content'],
        ],
        compact: [['header'], ['content']],
      }),
    })

    expectTypeOf(system().grid.area.header).toEqualTypeOf<'header'>()
    expectTypeOf(system().grid.template.full).toEqualTypeOf<'"header header" "sidebar content"'>()

    const referenced = defineSystem(
      {
        grid: createGridAreas({
          full: [
            ['header', null],
            ['sidebar', 'content'],
          ],
        }),
      },
      ({ token }) => ({
        header: token('grid.area.header'),
        layout: token('grid.template.full'),
      }),
    )

    expectTypeOf(referenced().header).toEqualTypeOf<"--token('grid.area.header')">()
    expectTypeOf(referenced().layout).toEqualTypeOf<"--token('grid.template.full')">()

    defineSystem({ grid: createGridAreas({ full: [['header', null]] }) }, ({ token }) => ({
      // @ts-expect-error - missing is not a named area
      invalid: token('grid.area.missing'),
    }))
  })
})
