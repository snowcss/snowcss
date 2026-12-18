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

  it('preserves numeric token values and paths', () => {
    const numeric = defineSystem(
      { size: { 4: 16 }, weight: 600, leading: 1.5 },
      ({ token, value }) => ({
        spacing: value('size.4'),
        bold: token('weight'),
        lineHeight: value('leading'),
      }),
    )

    expectTypeOf(numeric().size[4]).toEqualTypeOf<16>()
    expectTypeOf(numeric().weight).toEqualTypeOf<600>()
    expectTypeOf(numeric().leading).toEqualTypeOf<1.5>()
    expectTypeOf(numeric().spacing).toEqualTypeOf<"--value('size.4')">()
    expectTypeOf(numeric().bold).toEqualTypeOf<"--token('weight')">()
    expectTypeOf(numeric().lineHeight).toEqualTypeOf<"--value('leading')">()
  })

  it('rejects array token values', () => {
    defineSystem({
      // @ts-expect-error arrays are not valid token values.
      shadows: ['0 0 0 1px #000', '0 0 0 2px #000'],
    })
  })

  it('supports up to nine stages', () => {
    const extended = defineSystem(
      { color: { primary: '#f00' } },
      ({ token }) => ({ one: token('color.primary') }),
      ({ token }) => ({ two: token('one') }),
      ({ token }) => ({ three: token('two') }),
      ({ token }) => ({ four: token('three') }),
      ({ token }) => ({ five: token('four') }),
      ({ token }) => ({ six: token('five') }),
      ({ token }) => ({ seven: token('six') }),
      ({ token }) => ({ eight: token('seven') }),
      ({ token, value }) => ({
        nine: value('eight'),
        base: token('color.primary'),
      }),
    )

    expectTypeOf(extended().one).toEqualTypeOf<"--token('color.primary')">()
    expectTypeOf(extended().nine).toEqualTypeOf<"--value('eight')">()
    expectTypeOf(extended().base).toEqualTypeOf<"--token('color.primary')">()
  })

  it('rejects unknown paths in the ninth stage', () => {
    defineSystem(
      { color: { primary: '#f00' } },
      ({ token }) => ({ one: token('color.primary') }),
      ({ token }) => ({ two: token('one') }),
      ({ token }) => ({ three: token('two') }),
      ({ token }) => ({ four: token('three') }),
      ({ token }) => ({ five: token('four') }),
      ({ token }) => ({ six: token('five') }),
      ({ token }) => ({ seven: token('six') }),
      ({ token }) => ({ eight: token('seven') }),
      ({ token }) => ({
        // @ts-expect-error the referenced token does not exist.
        nine: token('missing'),
      }),
    )
  })
})
