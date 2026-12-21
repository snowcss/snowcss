import { describe, expectTypeOf, it } from 'vitest'

import { createPalette } from './palette'
import { defineSystem } from './system'

describe('createPalette types', () => {
  it('generates exact grid keys by default', () => {
    const palette = createPalette({ base: '#3b82f6' })

    expectTypeOf<keyof typeof palette>().toEqualTypeOf<
      100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
    >()
    expectTypeOf(palette[500]).toEqualTypeOf<string>()
  })

  it('generates exact keys from numeric stops and step', () => {
    const tens = createPalette({ base: '#3b82f6', stops: 5, step: 10 })
    const thousands = createPalette({ base: '#3b82f6', stops: 3, step: 1000 })
    const many = createPalette({ base: '#3b82f6', stops: 12 })

    expectTypeOf<keyof typeof tens>().toEqualTypeOf<10 | 20 | 30 | 40 | 50>()
    expectTypeOf<keyof typeof thousands>().toEqualTypeOf<1000 | 2000 | 3000>()
    expectTypeOf(many[1200]).toEqualTypeOf<string>()
  })

  it('generates exact keys from explicit stops', () => {
    const palette = createPalette({
      base: '#71717a',
      stops: [50, 100, 300, 700, 950],
    })

    expectTypeOf<keyof typeof palette>().toEqualTypeOf<50 | 100 | 300 | 700 | 950>()
    expectTypeOf(palette[950]).toEqualTypeOf<string>()
  })

  it('falls back to number keys when keys cannot be inferred', () => {
    const nonPowerStep = createPalette({ base: '#3b82f6', stops: 9, step: 50 })
    const tooMany = createPalette({ base: '#3b82f6', stops: 34 })
    const widenedStops: number = 9
    const widened = createPalette({ base: '#3b82f6', stops: widenedStops })
    const keys: Array<number> = [50, 100, 300, 700, 950]
    const widenedKeys = createPalette({ base: '#3b82f6', stops: keys })

    expectTypeOf<keyof typeof nonPowerStep>().toEqualTypeOf<number>()
    expectTypeOf<keyof typeof tooMany>().toEqualTypeOf<number>()
    expectTypeOf<keyof typeof widened>().toEqualTypeOf<number>()
    expectTypeOf<keyof typeof widenedKeys>().toEqualTypeOf<number>()
  })

  it('rejects unknown models, gamuts, and stop lists', () => {
    createPalette({
      base: '#3b82f6',
      // @ts-expect-error - hsv is not a supported model
      model: 'hsv',
    })
    createPalette({
      base: '#3b82f6',
      // @ts-expect-error - rec2020 is not a supported gamut
      gamut: 'rec2020',
    })
    createPalette({
      base: '#3b82f6',
      // @ts-expect-error - stops must be numbers
      stops: ['light', 'dark'],
    })
  })

  it('provides exact token paths in defineSystem', () => {
    const system = defineSystem({
      color: {
        blue: createPalette({ base: '#3b82f6' }),
        gray: createPalette({ base: '#71717a', stops: [50, 100, 300, 700, 950] }),
      },
    })

    expectTypeOf(system().color.blue[500]).toEqualTypeOf<string>()
    expectTypeOf(system().color.gray[950]).toEqualTypeOf<string>()

    const referenced = defineSystem(
      { color: { blue: createPalette({ base: '#3b82f6' }) } },
      ({ token }) => ({
        accent: token('color.blue.500'),
      }),
    )

    expectTypeOf(referenced().accent).toEqualTypeOf<"--token('color.blue.500')">()

    defineSystem({ color: { blue: createPalette({ base: '#3b82f6' }) } }, ({ token }) => ({
      // @ts-expect-error - 450 is not a generated stop
      accent: token('color.blue.450'),
    }))

    defineSystem(
      { color: { gray: createPalette({ base: '#71717a', stops: [50, 100] }) } },
      ({ token }) => ({
        // @ts-expect-error - 950 is not an explicit stop
        accent: token('color.gray.950'),
      }),
    )
  })
})
