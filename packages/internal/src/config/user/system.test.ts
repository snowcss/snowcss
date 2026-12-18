import { describe, expect, it } from 'vitest'

import { defineSystem } from './system'

describe('defineSystem', () => {
  it('returns the base tokens object', () => {
    const base = { color: { primary: '#f00' } }
    const system = defineSystem(base)

    expect(system()).toBe(base)
  })

  it('merges staged definitions', () => {
    const system = defineSystem(
      { color: { primary: '#f00' } },
      ({ token }) => ({
        color: { secondary: '#0f0' },
        accent: token('color.primary'),
      }),
      ({ token }) => ({ outline: token('accent') }),
      ({ token }) => ({ copy: token('outline') }),
    )

    expect(system()).toEqual({
      color: { primary: '#f00', secondary: '#0f0' },
      accent: "--token('color.primary')",
      outline: "--token('accent')",
      copy: "--token('outline')",
    })
  })

  it('creates deferred token and value references', () => {
    const system = defineSystem(
      { color: { primary: '#f00' }, size: { 4: '1rem' } },
      ({ token, value }) => ({
        accent: token('color.primary'),
        spacing: `${value('size.4')} 2rem`,
      }),
    )

    expect(system().accent).toBe("--token('color.primary')")
    expect(system().spacing).toBe("--value('size.4') 2rem")
  })

  it('defines numeric token values', () => {
    const system = defineSystem({ size: 4, leading: 1.5 }, ({ token, value }) => ({
      spacing: token('size'),
      lineHeight: value('leading'),
    }))

    expect(system()).toEqual({
      size: 4,
      leading: 1.5,
      spacing: "--token('size')",
      lineHeight: "--value('leading')",
    })
  })

  it('merges up to nine stages', () => {
    const system = defineSystem(
      { token0: 'zero' },
      ({ token }) => ({ token1: token('token0') }),
      ({ token }) => ({ token2: token('token1') }),
      ({ token }) => ({ token3: token('token2') }),
      ({ token }) => ({ token4: token('token3') }),
      ({ token }) => ({ token5: token('token4') }),
      ({ token }) => ({ token6: token('token5') }),
      ({ token }) => ({ token7: token('token6') }),
      ({ token }) => ({ token8: token('token7') }),
      ({ token }) => ({ token9: token('token8') }),
    )

    expect(system().token0).toBe('zero')
    expect(system().token9).toBe("--token('token8')")
  })
})
