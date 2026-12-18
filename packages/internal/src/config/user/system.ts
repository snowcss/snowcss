import { SnowFunctionName } from '#functions'
import type { ExtractTerminalPaths } from '#utils'
import { merge } from '#utils'

export interface UserTokens {
  [scope: string | number]: string | number | UserTokens
}

type MergeSystems<A, B> = {
  readonly [K in keyof A | keyof B]: K extends keyof B
    ? K extends keyof A
      ? A[K] extends UserTokens
        ? B[K] extends UserTokens
          ? MergeSystems<A[K], B[K]>
          : B[K]
        : B[K]
      : B[K]
    : K extends keyof A
      ? A[K]
      : never
}

type TokenPath<T extends string> = `--token('${T}')`
type ValuePath<T extends string> = `--value('${T}')`

/** Context functions for referencing tokens defined earlier in the same system. */
export interface SystemContext<T> {
  /** Returns a token reference emitted as a CSS variable reference. */
  token: <P extends ExtractTerminalPaths<T>>(path: P) => TokenPath<P>
  /** Returns a token reference replaced with the referenced token's resolved value. */
  value: <P extends ExtractTerminalPaths<T>>(path: P) => ValuePath<P>
}

/** Returns the tokens as-is. */
export type System<T> = () => T

const context: SystemContext<UserTokens> = {
  token: (path) => `${SnowFunctionName.Token}('${path}')`,
  value: (path) => `${SnowFunctionName.Value}('${path}')`,
}

export function defineSystem<const T extends UserTokens>(base: T): System<T>
export function defineSystem<const T extends UserTokens, const A extends UserTokens>(
  base: T,
  first: (context: SystemContext<T>) => A,
): System<MergeSystems<T, A>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
>(
  base: T,
  first: (context: SystemContext<T>) => A,
  second: (context: SystemContext<MergeSystems<T, A>>) => B,
): System<MergeSystems<MergeSystems<T, A>, B>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
>(
  base: T,
  first: (context: SystemContext<T>) => A,
  second: (context: SystemContext<MergeSystems<T, A>>) => B,
  third: (context: SystemContext<MergeSystems<MergeSystems<T, A>, B>>) => C,
): System<MergeSystems<MergeSystems<MergeSystems<T, A>, B>, C>>
export function defineSystem(
  base: UserTokens,
  ...stages: Array<(context: SystemContext<UserTokens>) => UserTokens>
): System<UserTokens> {
  let tokens = base

  for (const stage of stages) {
    tokens = merge(tokens, stage(context))
  }

  return () => tokens
}
