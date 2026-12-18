import { describe, expect, it } from 'vitest'

import { Path } from '#path'
import { Token } from '#token'

import { Config } from './config'
import { defineConfig, defineSystem } from './user'

describe('Config', () => {
  describe('create', () => {
    it('creates config from user config', async () => {
      const userConfig = await defineConfig({
        tokens: {
          colors: { primary: '#ff0000' },
        },
      })
      const config = Config.create(userConfig, '/test/path')
      expect(config.config.tokens.colors.primary).toBe('#ff0000')
    })

    it('builds token index from nested tokens object', async () => {
      const userConfig = await defineConfig({
        tokens: {
          colors: {
            primary: '#ff0000',
            secondary: '#00ff00',
          },
          size: {
            base: '16px',
          },
        },
      })
      const config = Config.create(userConfig, '/test/path')
      expect(config.tokens).toHaveLength(3)
    })

    it('converts numeric token values to strings', async () => {
      const userConfig = await defineConfig({
        prefix: 'app',
        tokens: {
          size: { 4: 16, 0.5: 0.125 },
          weight: 600,
          leading: 1.5,
          zero: 0,
          negative: -4,
          ring: `2px solid --token('weight')`,
          spacing: `--value('size.4')`,
        },
      })
      const config = Config.create(userConfig, '/test/path')

      expect(config.getByPath(Path.fromDotPath('size.4'))?.raw).toBe('16')
      expect(config.getByPath(Path.fromDotPath('size.0.5'))?.raw).toBe('0.125')
      expect(config.getByPath(Path.fromDotPath('weight'))?.raw).toBe('600')
      expect(config.getByPath(Path.fromDotPath('leading'))?.raw).toBe('1.5')
      expect(config.getByPath(Path.fromDotPath('zero'))?.raw).toBe('0')
      expect(config.getByPath(Path.fromDotPath('negative'))?.raw).toBe('-4')
      expect(config.getByPath(Path.fromDotPath('ring'))?.raw).toBe('2px solid var(--app-weight)')
      expect(config.getByPath(Path.fromDotPath('spacing'))?.raw).toBe('16')
    })

    it('resolves references inside multiline token values', async () => {
      const system = defineSystem(
        {
          color: {
            blue: { 400: '#60a5fa' },
            green: { 400: '#4ade80' },
          },
        },
        ({ token, value }) => ({
          outline: {
            double: `
        2px solid ${token('color.blue.400')},
        1px dashed ${value('color.green.400')}
      `,
          },
        }),
      )
      const userConfig = await defineConfig({ tokens: system })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('outline.double'))

      expect(token?.raw).toBe(`
        2px solid var(--color-blue-400),
        1px dashed #4ade80
      `)
    })

    it('applies prefix to token paths when configured', async () => {
      const userConfig = await defineConfig({
        prefix: 'app',
        tokens: {
          colors: { primary: '#ff0000' },
        },
      })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('colors.primary'))
      expect(token?.path.segments).toEqual(['app', 'colors', 'primary'])
    })

    it('resolves deferred references using prefixed target paths', async () => {
      const system = defineSystem(
        {
          blue: { 400: '#60a5fa' },
          green: { 400: '#4ade80' },
        },
        ({ token }) => ({
          double: `2px solid ${token('blue.400')}, 1px dashed ${token('green.400')}`,
        }),
      )
      const userConfig = await defineConfig({
        prefix: 'app',
        tokens: system,
      })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('double'))

      expect(token?.raw).toBe('2px solid var(--app-blue-400), 1px dashed var(--app-green-400)')
    })

    it('resolves deferred references without a prefix', async () => {
      const system = defineSystem({ blue: { 400: '#60a5fa' } }, ({ token }) => ({
        ring: `2px solid ${token('blue.400')}`,
      }))
      const userConfig = await defineConfig({ tokens: system })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('ring'))

      expect(token?.raw).toBe('2px solid var(--blue-400)')
    })

    it('resolves references against paths in the final token tree', async () => {
      const system = defineSystem({ color: { blue: { 400: '#60a5fa' } } }, ({ token }) => ({
        outline: { ring: `2px solid ${token('color.blue.400')}` },
      }))
      const userConfig = await defineConfig({
        prefix: 'app',
        tokens: system,
      })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('outline.ring'))

      expect(token?.raw).toBe('2px solid var(--app-color-blue-400)')
    })

    it('resolves deferred references with decimal paths', async () => {
      const system = defineSystem({ size: { '0.5': '0.125rem' } }, ({ token }) => ({
        small: token('size.0.5'),
      }))
      const userConfig = await defineConfig({ prefix: 'app', tokens: system })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('small'))

      expect(token?.raw).toBe('var(--app-size-0\\.5)')
    })

    it('resolves staged token and value references', async () => {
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
      const userConfig = await defineConfig({ prefix: 'app', tokens: system })
      const config = Config.create(userConfig, '/test/path')

      expect(config.getByPath(Path.fromDotPath('accents.primary'))?.raw).toBe(
        'var(--app-color-blue-500)',
      )
      expect(config.getByPath(Path.fromDotPath('spacing.normal'))?.raw).toBe('1rem 1.5rem')
      expect(config.getByPath(Path.fromDotPath('outline.fancy'))?.raw).toBe(
        'var(--app-accents-primary)',
      )
    })

    it('inlines value reference chains', async () => {
      const userConfig = await defineConfig({
        tokens: {
          color: { primary: '#ff0000' },
          first: '--value("color.primary")',
          second: '--value("first")',
        },
      })
      const config = Config.create(userConfig, '/test/path')

      expect(config.getByPath(Path.fromDotPath('second'))?.raw).toBe('#ff0000')
    })

    it('applies modifiers when resolving value references', async () => {
      const userConfig = await defineConfig({
        rootFontSize: 16,
        tokens: {
          size: { base: '1rem' },
          converted: '--value("size.base" to px)',
        },
      })
      const config = Config.create(userConfig, '/test/path')

      expect(config.getByPath(Path.fromDotPath('converted'))?.raw).toBe('16px')
    })

    it('throws for circular value references', async () => {
      const userConfig = await defineConfig({
        tokens: {
          first: '--value("second")',
          second: '--value("first")',
        },
      })

      expect(() => Config.create(userConfig, '/test/path')).toThrow(/circular token reference/)
    })

    it('throws for references to unknown tokens', async () => {
      const userConfig = await defineConfig({
        tokens: { ring: '2px solid --token("colors.primary")' },
      })

      expect(() => Config.create(userConfig, '/test/path')).toThrow(
        "token 'colors.primary' not found (referenced from 'ring')",
      )
    })
  })

  describe('getByPath', () => {
    it('returns token for existing path', async () => {
      const userConfig = await defineConfig({
        tokens: {
          colors: { primary: '#ff0000' },
        },
      })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('colors.primary'))
      expect(token).toBeInstanceOf(Token)
      expect(token?.raw).toBe('#ff0000')
    })

    it('returns null for non-existent path', async () => {
      const userConfig = await defineConfig({
        tokens: {
          colors: { primary: '#ff0000' },
        },
      })
      const config = Config.create(userConfig, '/test/path')
      const token = config.getByPath(Path.fromDotPath('colors.secondary'))
      expect(token).toBeNull()
    })
  })

  describe('tokens getter', () => {
    it('returns all tokens as array', async () => {
      const userConfig = await defineConfig({
        tokens: {
          a: '1',
          b: '2',
          c: '3',
        },
      })
      const config = Config.create(userConfig, '/test/path')
      expect(config.tokens).toHaveLength(3)
      expect(config.tokens.every((t) => t instanceof Token)).toBe(true)
    })
  })
})
