import { describe, expect, it } from 'vitest'

import { createGridAreas } from './grid-areas'

describe('createGridAreas', () => {
  it('creates areas and templates for named layouts', () => {
    const grid = createGridAreas({
      full: [
        ['header', 'header'],
        ['sidebar', 'content'],
      ],
      compact: [['header'], ['content']],
    })

    expect(grid).toEqual({
      area: {
        header: 'header',
        sidebar: 'sidebar',
        content: 'content',
      },
      template: {
        full: '"header header" "sidebar content"',
        compact: '"header" "content"',
      },
    })
  })

  it('normalizes null cells and omits empty cells from areas', () => {
    const grid = createGridAreas({
      full: [
        ['header', null],
        ['.', 'content'],
        ['..', null],
      ],
    })

    expect(grid).toEqual({
      area: {
        header: 'header',
        content: 'content',
      },
      template: {
        full: '"header ." ". content" ".. ."',
      },
    })
  })

  it('supports rectangular areas spanning multiple cells', () => {
    const grid = createGridAreas({
      full: [
        ['header', 'header', 'header'],
        ['sidebar', 'content', 'content'],
        ['sidebar', 'content', 'content'],
      ],
    })

    expect(grid.area).toEqual({
      header: 'header',
      sidebar: 'sidebar',
      content: 'content',
    })

    expect(grid.template.full).toBe(
      '"header header header" "sidebar content content" "sidebar content content"',
    )
  })

  it('validates each layout independently', () => {
    const grid = createGridAreas({
      wide: [['header', 'header', 'content']],
      tall: [['header'], ['content']],
    })

    expect(grid.template).toEqual({
      wide: '"header header content"',
      tall: '"header" "content"',
    })
  })

  it('throws on non-record layouts', () => {
    expect(() => createGridAreas(null as never)).toThrowError(
      'createGridAreas: expected a record of grid layouts',
    )

    expect(() => createGridAreas([] as never)).toThrowError(
      'createGridAreas: expected a record of grid layouts',
    )
  })

  it('throws on empty layouts and rows', () => {
    expect(() => createGridAreas({})).toThrowError('createGridAreas: expected at least one layout')

    expect(() => createGridAreas({ full: [] })).toThrowError(
      'createGridAreas: layout "full" must have at least one row',
    )

    expect(() => createGridAreas({ full: [[]] })).toThrowError(
      'createGridAreas: layout "full" row 1 must have at least one cell',
    )

    expect(() => createGridAreas({ full: [['header'], []] })).toThrowError(
      'createGridAreas: layout "full" row 2 must have at least one cell',
    )
  })

  it('throws on malformed rows', () => {
    expect(() => createGridAreas({ full: 'header' as never })).toThrowError(
      'createGridAreas: layout "full" must be an array of rows',
    )

    expect(() => createGridAreas({ full: ['header'] as never })).toThrowError(
      'createGridAreas: layout "full" row 1 must be an array of cells',
    )

    expect(() => createGridAreas({ full: [['header'], 'content'] as never })).toThrowError(
      'createGridAreas: layout "full" row 2 must be an array of cells',
    )
  })

  it('throws on ragged rows with layout and row context', () => {
    expect(() =>
      createGridAreas({
        full: [['header', 'content'], ['header']],
      }),
    ).toThrowError('createGridAreas: layout "full" row 2 has 1 cells, expected 2')
  })

  it('throws on invalid cell values', () => {
    expect(() =>
      createGridAreas({
        full: [['header', 42 as never]],
      }),
    ).toThrowError('createGridAreas: layout "full" row 1, column 2 must be a string or null')
  })

  it('accepts identifiers supported by the CSS parser', () => {
    const grid = createGridAreas({
      full: [['ümlaut', '--custom', '-webkit-header']],
    })

    expect(grid.area).toEqual({
      ümlaut: 'ümlaut',
      '--custom': '--custom',
      '-webkit-header': '-webkit-header',
    })

    expect(grid.template.full).toBe('"ümlaut --custom -webkit-header"')
  })

  it('throws on invalid cell names with layout, row, and column context', () => {
    for (const name of [
      'bad name',
      '"header"',
      '123',
      ' header',
      'header ',
      'header/*x*/',
      'foo\\ bar',
      'foo\0bar',
    ]) {
      expect(() =>
        createGridAreas({
          full: [[name]],
        }),
      ).toThrowError(
        `createGridAreas: layout "full" row 1, column 1 has invalid cell name "${name}"`,
      )
    }
  })

  it('throws on reserved cell names', () => {
    for (const name of ['none', 'span', 'auto', 'initial', 'default', 'revert-layer', 'SPAN']) {
      expect(() =>
        createGridAreas({
          full: [[name]],
        }),
      ).toThrowError(
        `createGridAreas: layout "full" row 1, column 1 has reserved cell name "${name}"`,
      )
    }
  })

  it('throws on non-contiguous areas', () => {
    expect(() =>
      createGridAreas({
        full: [
          ['header', 'header'],
          ['sidebar', 'header'],
          ['sidebar', 'content'],
        ],
      }),
    ).toThrowError('createGridAreas: layout "full" area "header" must form a contiguous rectangle')

    expect(() =>
      createGridAreas({
        full: [
          ['header', 'content'],
          ['content', 'header'],
        ],
      }),
    ).toThrowError('createGridAreas: layout "full" area "header" must form a contiguous rectangle')
  })
})
