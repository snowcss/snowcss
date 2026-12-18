import type { Flatten, MaybePromise } from '#utils'
import { merge } from '#utils'

import type { System, UserTokens } from './system'

/** Specifies how to inject the generated CSS variables. */
export type InjectType = 'at-rule' | 'asset' | 'inline'

export interface InputConfig<T extends UserTokens = UserTokens> {
  /**
   * Prefix to use for all tokens. If empty or missing, no prefix is used.
   *
   * @default ''
   */
  prefix?: string

  /**
   * How to inject the generated CSS variables:
   *
   * - `at-rule`: find and replace the `@snowcss` at-rule in a CSS file. Works in any framework.
   * - `asset`: emit a CSS asset linked from `index.html`. SPA-only (needs an `index.html`).
   * - `inline`: emit an inline `<style>` tag in `index.html`. SPA-only (needs an `index.html`).
   *
   * SSR and SSG apps should either:
   *
   * - Import `snowcss/tokens.css` globally to deliver tokens.
   * - Use `at-rule` to expand an `@snowcss` marker in a CSS file.
   *
   * @default 'asset'
   */
  inject?: InjectType

  /**
   * Root font size in pixels for rem/px conversion.
   *
   * @default 16
   */
  rootFontSize?: number

  /**
   * The design tokens. Can be either:
   *
   * - A system created with `defineSystem`.
   * - A single, arbitrarily nested object. Useful when you just want to define tokens ad-hoc.
   * - An array of arbitrarily nested objects. Useful when you extend or want to remap different
   *   sets of tokens.
   *
   * @required
   */
  tokens: T | System<T> | Array<T>
}

export interface UserConfig<T extends UserTokens = UserTokens> {
  prefix?: string
  inject: InjectType
  rootFontSize: number
  tokens: T
}

export async function defineConfig<const T extends UserTokens>(
  config: MaybePromise<InputConfig<T>> | (() => MaybePromise<InputConfig<T>>),
): Promise<UserConfig<Flatten<T>>> {
  const inputConfig = await (typeof config === 'function' ? config() : config)

  const sets = (Array.isArray(inputConfig.tokens) ? inputConfig.tokens : [inputConfig.tokens]).map(
    (it) => (typeof it === 'function' ? it() : it),
  )

  const tokens = sets.length > 1 ? (merge(...sets) as T) : sets[0]

  return {
    prefix: inputConfig.prefix,
    inject: inputConfig.inject ?? 'asset',
    rootFontSize: inputConfig.rootFontSize ?? 16,
    tokens: tokens as Flatten<T>,
  }
}
