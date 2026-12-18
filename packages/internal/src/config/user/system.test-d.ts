import { describe, expectTypeOf, it } from 'vitest'

import { defineSystem } from './system'

const system = defineSystem(
  {
    color: {
      blue: { 500: '#3b82f6' },
      green: { 100: '#dcfce7' },
    },
    size: { 4: '1rem', 6: '1.5rem' },
  },
  ({ token, value }) => ({
    accents: {
      primary: token('color.blue.500'),
      secondary: token('color.green.100'),
    },
    spacing: {
      normal: `${value('size.4')} ${value('size.6')}`,
    },
  }),
  ({ token }) => ({
    outline: {
      fancy: token('accents.primary'),
    },
  }),
)

describe('defineSystem', () => {
  it('preserves base token literal types', () => {
    expectTypeOf(system().color.blue[500]).toEqualTypeOf<'#3b82f6'>()
  })

  it('preserves reference path types', () => {
    expectTypeOf(system().accents.primary).toEqualTypeOf<"--token('color.blue.500')">()
    expectTypeOf(system().outline.fancy).toEqualTypeOf<"--token('accents.primary')">()
  })

  it('exposes paths from every previous stage', () => {
    const extended = defineSystem(
      { color: { primary: '#f00' } },
      ({ token }) => ({ accent: token('color.primary') }),
      ({ token }) => ({ outline: token('accent') }),
      ({ token }) => ({ copy: token('outline') }),
    )

    expectTypeOf(extended().copy).toEqualTypeOf<"--token('outline')">()
  })

  it('rejects unknown paths in the first stage', () => {
    defineSystem({ color: { blue: { 500: '#3b82f6' } } }, ({ token }) => ({
      // @ts-expect-error the referenced token does not exist.
      invalid: token('color.blue.400'),
    }))
  })

  it('rejects unknown paths in later stages', () => {
    defineSystem(
      { color: { blue: { 500: '#3b82f6' } } },
      ({ token }) => ({ accents: { primary: token('color.blue.500') } }),
      ({ token }) => ({
        // @ts-expect-error the referenced token does not exist.
        invalid: token('accents.secondary'),
      }),
    )
  })

  it('rejects namespace paths for token references', () => {
    defineSystem({ color: { blue: { 500: '#3b82f6' } } }, ({ token }) => ({
      // @ts-expect-error namespaces are not terminal tokens.
      invalid: token('color'),
    }))
  })

  it('rejects namespace paths for value references', () => {
    defineSystem({ color: { blue: { 500: '#3b82f6' } } }, ({ value }) => ({
      // @ts-expect-error namespaces are not terminal tokens.
      invalid: value('color'),
    }))
  })
})
