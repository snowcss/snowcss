import { hsl, oklab, oklch, parse, toGamut } from 'culori'
import type { IntClosedRange, Simplify } from 'type-fest'

/** Color model used for palette serialization. */
export type PaletteModel = 'oklch' | 'oklab' | 'hsl'

/** Target gamut for generated palette colors. */
export type PaletteGamut = 'srgb' | 'display-p3' | 'none'

export interface PaletteOptions {
  /**
   * Base color in any of the following formats: hex, rgb(), hsl(), oklch(), color(), or named.
   *
   * @required
   */
  base: string

  /**
   * Color model used for palette serialization.
   *
   * @default 'oklch'
   */
  model?: PaletteModel

  /**
   * Number of stops or an explicit list of stop keys ordered from lightest to darkest.
   *
   * Numeric stops are keys that are `step` multiples from 1 to `stops`.
   *
   * @default 9
   */
  stops?: number | ReadonlyArray<number>

  /**
   * Key increment for numeric `stops`.
   *
   * @default 100
   */
  step?: number

  /**
   * Stop key that receives the base color. All other keys are generated around it.
   *
   * @default the middle key
   */
  anchor?: number

  /**
   * Gamut mapped onto generated colors. Colors already in gamut are left untouched.
   *
   * @default 'srgb'
   */
  gamut?: PaletteGamut

  /**
   * Lightness range `[darkest, lightest]` in OKLCH. The base color keeps its own lightness at the
   * anchor key.
   *
   * @default [0, 1]
   */
  lightness?: readonly [dark: number, light: number]
}

type GridStep = 1 | 10 | 100 | 1000

type Zeros<S extends GridStep> = S extends 1
  ? ''
  : S extends 10
    ? '0'
    : S extends 100
      ? '00'
      : '000'

type GridKeys<Stops extends number, Step extends GridStep> = keyof {
  [
    U in IntClosedRange<1, Stops> as `${U}${Zeros<Step>}` extends `${infer N extends number}`
      ? N
      : never
  ]: never
}

type StopsOf<O extends PaletteOptions> = O extends { stops: number } ? O['stops'] : 9
type StepOf<O extends PaletteOptions> = O extends { step: number } ? O['step'] : 100

type PaletteKeys<O extends PaletteOptions> = O extends {
  stops: ReadonlyArray<infer K extends number>
}
  ? K
  : [StopsOf<O>, StepOf<O>] extends [IntClosedRange<1, 33>, GridStep]
    ? GridKeys<StopsOf<O>, StepOf<O>>
    : number

/** Palette token object keyed by the palette keys. */
export type Palette<O extends PaletteOptions> = Simplify<{
  [K in PaletteKeys<O>]: string
}>

interface OklchStop {
  l: number
  c: number
  h: number
}

function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360
}

function fixed(value: number, decimals: number): string {
  const rounded = Math.abs(value) < 0.5 * 10 ** -decimals ? 0 : value
  return rounded.toFixed(decimals)
}

function roundKey(key: number): number {
  return Number(key.toFixed(6))
}

function resolveKeys(options: PaletteOptions): Array<number> {
  const input = options.stops

  if (input !== undefined && typeof input !== 'number') {
    if (input.length === 0) {
      throw new Error('createPalette: `stops` must contain at least one key')
    }

    const seen = new Set<number>()

    for (const key of input) {
      if (!Number.isFinite(key)) {
        throw new Error('createPalette: `stops` must contain only finite numbers')
      }

      if (seen.has(key)) {
        throw new Error(`createPalette: duplicate stop key ${key}`)
      }

      seen.add(key)
    }

    return [...input]
  }

  const stops = input ?? 9

  if (!Number.isInteger(stops) || stops < 1) {
    throw new Error('createPalette: `stops` must be a positive integer')
  }

  const step = options.step ?? 100

  if (!Number.isFinite(step) || step <= 0) {
    throw new Error('createPalette: `step` must be greater than zero')
  }

  return Array.from({ length: stops }, (_, index) => roundKey(step * (index + 1)))
}

function serialize(model: PaletteModel, stop: OklchStop, fallbackHue: number): string {
  switch (model) {
    case 'oklch':
      return `oklch(${fixed(stop.l, 3)} ${fixed(stop.c, 3)} ${fixed(normalizeHue(stop.h), 1)})`

    case 'oklab': {
      const converted = oklab({
        mode: 'oklch',
        l: stop.l,
        c: stop.c,
        h: stop.h,
      })

      return `oklab(${fixed(converted.l, 3)} ${fixed(converted.a, 3)} ${fixed(converted.b, 3)})`
    }

    case 'hsl': {
      const converted = hsl({
        mode: 'oklch',
        l: stop.l,
        c: stop.c,
        h: stop.h,
      })

      const saturation = stop.c <= 1e-9 ? 0 : Math.min(1, Math.max(0, converted.s ?? 0))
      const lightness = Math.min(1, Math.max(0, converted.l ?? 0))
      const hue = saturation === 0 ? fallbackHue : normalizeHue(converted.h ?? fallbackHue)

      return `hsl(${fixed(hue, 1)} ${fixed(saturation * 100, 1)}% ${fixed(lightness * 100, 1)}%)`
    }
  }
}

/**
 * Creates a color palette as a token object. The base color is kept at the anchor key, all other
 * stops are generated around it in OKLCH.
 */
export function createPalette<const O extends PaletteOptions>(options: O): Palette<O> {
  const model = options.model ?? 'oklch'

  if (model !== 'oklch' && model !== 'oklab' && model !== 'hsl') {
    throw new Error(
      `createPalette: unknown model "${String(model)}", expected one of oklch, oklab, hsl`,
    )
  }

  const gamut = options.gamut ?? 'srgb'

  if (gamut !== 'srgb' && gamut !== 'display-p3' && gamut !== 'none') {
    throw new Error(
      `createPalette: unknown gamut "${String(gamut)}", expected one of srgb, display-p3, none`,
    )
  }

  const [dark, light] = options.lightness ?? ([0, 1] as const)

  if (
    !Number.isFinite(dark) ||
    !Number.isFinite(light) ||
    dark < 0 ||
    dark > 1 ||
    light < 0 ||
    light > 1 ||
    dark > light
  ) {
    throw new Error(
      'createPalette: `lightness` must be a [dark, light] pair within the [0, 1] range',
    )
  }

  const parsed = parse(options.base)

  if (parsed === undefined) {
    throw new Error(`createPalette: failed to parse the base color "${options.base}"`)
  }

  const baseColor = oklch(parsed)
  const base: OklchStop = {
    l: baseColor.l,
    c: baseColor.c ?? 0,
    h: normalizeHue(baseColor.h ?? 0),
  }

  if (base.l < dark || base.l > light) {
    throw new Error(
      `createPalette: \`lightness\` [${dark}, ${light}] must contain the base color lightness ${fixed(base.l, 3)}`,
    )
  }

  const keys = resolveKeys(options)
  const anchor = options.anchor ?? keys[Math.floor((keys.length - 1) / 2)]
  const anchorIndex = keys.indexOf(anchor)

  if (!Number.isFinite(anchor) || anchorIndex === -1) {
    throw new Error(
      `createPalette: \`anchor\` ${String(anchor)} must be one of the keys: ${keys.join(', ')}`,
    )
  }

  const gamutMap = gamut === 'none' ? null : toGamut(gamut === 'display-p3' ? 'p3' : 'rgb', 'oklch')

  const fallbackHue =
    model === 'hsl'
      ? normalizeHue(
          hsl({
            mode: 'oklch',
            l: base.l,
            c: base.c,
            h: base.h,
          }).h ?? 0,
        )
      : base.h

  const result: Record<number, string> = {}

  for (const [index, key] of keys.entries()) {
    let lightness = base.l

    if (index < anchorIndex) {
      const progress = (anchorIndex - index) / anchorIndex
      lightness = base.l + (light - base.l) * progress
    } else if (index > anchorIndex) {
      const progress = (index - anchorIndex) / (keys.length - 1 - anchorIndex)
      lightness = base.l + (dark - base.l) * progress
    }

    let stop: OklchStop = {
      l: lightness,
      c: base.c,
      h: base.h,
    }

    if (gamutMap !== null) {
      const mapped = oklch(
        gamutMap({
          mode: 'oklch',
          l: stop.l,
          c: stop.c,
          h: stop.h,
        }),
      )

      stop = {
        l: mapped.l,
        c: mapped.c ?? 0,
        h: normalizeHue(mapped.h ?? stop.h),
      }
    }

    result[key] = serialize(model, stop, fallbackHue)
  }

  return result as Palette<O>
}
