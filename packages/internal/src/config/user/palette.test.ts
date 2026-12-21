import { describe, expect, it } from 'vitest'

import { createPalette } from './palette'

describe('createPalette', () => {
  it('creates a default 9-stop palette from lightest to darkest', () => {
    const palette = createPalette({ base: '#3b82f6' })

    expect(palette).toEqual({
      100: 'oklch(1.000 0.000 259.8)',
      200: 'oklch(0.901 0.050 250.5)',
      300: 'oklch(0.806 0.099 255.6)',
      400: 'oklch(0.710 0.153 257.5)',
      500: 'oklch(0.623 0.188 259.8)',
      600: 'oklch(0.467 0.188 259.8)',
      700: 'oklch(0.317 0.183 264.0)',
      800: 'oklch(0.170 0.118 264.1)',
      900: 'oklch(0.000 0.000 259.8)',
    })
  })

  it('receives the base color at the default anchor', () => {
    const palette = createPalette({ base: '#3b82f6' })

    expect(palette[500]).toBe('oklch(0.623 0.188 259.8)')
  })

  it('maps the lightness endpoints to the outermost keys', () => {
    const palette = createPalette({ base: '#3b82f6' })

    expect(palette[100]).toBe('oklch(1.000 0.000 259.8)')
    expect(palette[900]).toBe('oklch(0.000 0.000 259.8)')
  })

  it('supports numeric stops and step', () => {
    const palette = createPalette({ base: '#3b82f6', stops: 5, step: 10 })

    expect(Object.keys(palette)).toEqual(['10', '20', '30', '40', '50'])
    expect(palette[30]).toBe('oklch(0.623 0.188 259.8)')
  })

  it('supports explicit stops in light-to-dark order', () => {
    const palette = createPalette({
      base: '#3b82f6',
      stops: [50, 100, 500, 900, 950],
    })

    expect(palette).toEqual({
      50: 'oklch(1.000 0.000 259.8)',
      100: 'oklch(0.806 0.099 255.6)',
      500: 'oklch(0.623 0.188 259.8)',
      900: 'oklch(0.317 0.183 264.0)',
      950: 'oklch(0.000 0.000 259.8)',
    })
  })

  it('supports custom anchors and lightness endpoints', () => {
    const palette = createPalette({
      base: '#3b82f6',
      anchor: 300,
      lightness: [0.1, 0.95],
    })

    expect(palette).toEqual({
      100: 'oklch(0.945 0.028 242.8)',
      200: 'oklch(0.780 0.113 256.3)',
      300: 'oklch(0.623 0.188 259.8)',
      400: 'oklch(0.536 0.188 259.8)',
      500: 'oklch(0.450 0.187 260.4)',
      600: 'oklch(0.366 0.184 263.0)',
      700: 'oklch(0.280 0.183 264.2)',
      800: 'oklch(0.201 0.139 264.1)',
      900: 'oklch(0.115 0.080 264.1)',
    })
  })

  it('defaults the anchor to the lower-middle key', () => {
    const palette = createPalette({
      base: '#3b82f6',
      stops: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000],
    })

    expect(palette[500]).toBe('oklch(0.623 0.188 259.8)')
  })

  it('serializes palettes in oklab', () => {
    const palette = createPalette({ base: '#3b82f6', model: 'oklab' })

    expect(palette[500]).toBe('oklab(0.623 -0.033 -0.185)')
    expect(palette[100]).toMatch(/^oklab\(1\.000 0\.000 0\.000\)$/)
  })

  it('serializes palettes in hsl', () => {
    const palette = createPalette({ base: '#3b82f6', model: 'hsl' })

    expect(palette[500]).toBe('hsl(217.2 91.2% 59.8%)')
    expect(palette[100]).toBe('hsl(217.2 0.0% 100.0%)')
    expect(palette[900]).toBe('hsl(217.2 0.0% 0.0%)')
  })

  it('maps out-of-gamut colors into the srgb gamut by default', () => {
    const palette = createPalette({ base: 'oklch(0.9 0.4 20)' })

    expect(palette[500]).toBe('oklch(0.887 0.059 20.1)')
  })

  it('supports display-p3 and disabled gamut mapping', () => {
    const p3 = createPalette({ base: 'oklch(0.9 0.4 20)', gamut: 'display-p3' })
    const none = createPalette({ base: 'oklch(0.9 0.4 20)', gamut: 'none' })

    expect(p3[500]).not.toBe('oklch(0.887 0.059 20.1)')
    expect(none[500]).toBe('oklch(0.900 0.400 20.0)')
  })

  it('throws on unparseable base colors', () => {
    expect(() => createPalette({ base: 'notacolor' })).toThrowError(
      'createPalette: failed to parse the base color "notacolor"',
    )
  })

  it('throws on invalid stops and steps', () => {
    expect(() => createPalette({ base: '#3b82f6', stops: [] })).toThrowError(
      'createPalette: `stops` must contain at least one key',
    )
    expect(() => createPalette({ base: '#3b82f6', stops: [100, 100] })).toThrowError(
      'createPalette: duplicate stop key 100',
    )
    expect(() => createPalette({ base: '#3b82f6', stops: [Number.NaN] })).toThrowError(
      'createPalette: `stops` must contain only finite numbers',
    )
    expect(() => createPalette({ base: '#3b82f6', stops: 0 })).toThrowError(
      'createPalette: `stops` must be a positive integer',
    )
    expect(() => createPalette({ base: '#3b82f6', stops: 1.5 })).toThrowError(
      'createPalette: `stops` must be a positive integer',
    )
    expect(() => createPalette({ base: '#3b82f6', step: 0 })).toThrowError(
      'createPalette: `step` must be greater than zero',
    )
  })

  it('throws on anchors outside the resolved keys', () => {
    expect(() => createPalette({ base: '#3b82f6', anchor: 450 })).toThrowError(
      'createPalette: `anchor` 450 must be one of the keys: 100, 200, 300, 400, 500, 600, 700, 800, 900',
    )
  })

  it('throws on invalid lightness ranges', () => {
    expect(() => createPalette({ base: '#3b82f6', lightness: [-0.1, 1] })).toThrowError(
      'createPalette: `lightness` must be a [dark, light] pair within the [0, 1] range',
    )
    expect(() => createPalette({ base: '#3b82f6', lightness: [0.8, 0.2] })).toThrowError(
      'createPalette: `lightness` must be a [dark, light] pair within the [0, 1] range',
    )
    expect(() => createPalette({ base: '#3b82f6', lightness: [0.7, 0.9] })).toThrowError(
      'createPalette: `lightness` [0.7, 0.9] must contain the base color lightness 0.623',
    )
  })

  it('throws on unknown models and gamuts', () => {
    expect(() => createPalette({ base: '#3b82f6', model: 'hsv' as never })).toThrowError(
      'createPalette: unknown model "hsv", expected one of oklch, oklab, hsl',
    )
    expect(() => createPalette({ base: '#3b82f6', gamut: 'rec2020' as never })).toThrowError(
      'createPalette: unknown gamut "rec2020", expected one of srgb, display-p3, none',
    )
  })
})
