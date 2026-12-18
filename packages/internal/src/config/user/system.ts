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

type MergeAll<T extends UserTokens, S extends ReadonlyArray<UserTokens>> = S extends readonly [
  infer Head extends UserTokens,
  ...infer Tail extends ReadonlyArray<UserTokens>,
]
  ? MergeAll<MergeSystems<T, Head>, Tail>
  : T

/** Context functions for referencing tokens defined earlier in the same system. */
export interface SystemContext<T> {
  /** Returns a token reference emitted as a CSS variable reference. */
  token: <P extends ExtractTerminalPaths<T>>(path: P) => TokenPath<P>
  /** Returns a token reference replaced with the referenced token's resolved value. */
  value: <P extends ExtractTerminalPaths<T>>(path: P) => ValuePath<P>
}

type Stage<T extends UserTokens, A extends UserTokens> = (context: SystemContext<T>) => A

/** Returns the tokens as-is. */
export type System<T> = () => T

const context: SystemContext<UserTokens> = {
  token: (path) => `${SnowFunctionName.Token}('${path}')`,
  value: (path) => `${SnowFunctionName.Value}('${path}')`,
}

export function defineSystem<const T extends UserTokens>(base: T): System<T>
export function defineSystem<const T extends UserTokens, const A extends UserTokens>(
  base: T,
  first: Stage<T, A>,
): System<MergeAll<T, [A]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
>(base: T, first: Stage<T, A>, second: Stage<MergeAll<T, [A]>, B>): System<MergeAll<T, [A, B]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
): System<MergeAll<T, [A, B, C]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
  const D extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
  fourth: Stage<MergeAll<T, [A, B, C]>, D>,
): System<MergeAll<T, [A, B, C, D]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
  const D extends UserTokens,
  const E extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
  fourth: Stage<MergeAll<T, [A, B, C]>, D>,
  fifth: Stage<MergeAll<T, [A, B, C, D]>, E>,
): System<MergeAll<T, [A, B, C, D, E]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
  const D extends UserTokens,
  const E extends UserTokens,
  const F extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
  fourth: Stage<MergeAll<T, [A, B, C]>, D>,
  fifth: Stage<MergeAll<T, [A, B, C, D]>, E>,
  sixth: Stage<MergeAll<T, [A, B, C, D, E]>, F>,
): System<MergeAll<T, [A, B, C, D, E, F]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
  const D extends UserTokens,
  const E extends UserTokens,
  const F extends UserTokens,
  const G extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
  fourth: Stage<MergeAll<T, [A, B, C]>, D>,
  fifth: Stage<MergeAll<T, [A, B, C, D]>, E>,
  sixth: Stage<MergeAll<T, [A, B, C, D, E]>, F>,
  seventh: Stage<MergeAll<T, [A, B, C, D, E, F]>, G>,
): System<MergeAll<T, [A, B, C, D, E, F, G]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
  const D extends UserTokens,
  const E extends UserTokens,
  const F extends UserTokens,
  const G extends UserTokens,
  const H extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
  fourth: Stage<MergeAll<T, [A, B, C]>, D>,
  fifth: Stage<MergeAll<T, [A, B, C, D]>, E>,
  sixth: Stage<MergeAll<T, [A, B, C, D, E]>, F>,
  seventh: Stage<MergeAll<T, [A, B, C, D, E, F]>, G>,
  eighth: Stage<MergeAll<T, [A, B, C, D, E, F, G]>, H>,
): System<MergeAll<T, [A, B, C, D, E, F, G, H]>>
export function defineSystem<
  const T extends UserTokens,
  const A extends UserTokens,
  const B extends UserTokens,
  const C extends UserTokens,
  const D extends UserTokens,
  const E extends UserTokens,
  const F extends UserTokens,
  const G extends UserTokens,
  const H extends UserTokens,
  const I extends UserTokens,
>(
  base: T,
  first: Stage<T, A>,
  second: Stage<MergeAll<T, [A]>, B>,
  third: Stage<MergeAll<T, [A, B]>, C>,
  fourth: Stage<MergeAll<T, [A, B, C]>, D>,
  fifth: Stage<MergeAll<T, [A, B, C, D]>, E>,
  sixth: Stage<MergeAll<T, [A, B, C, D, E]>, F>,
  seventh: Stage<MergeAll<T, [A, B, C, D, E, F]>, G>,
  eighth: Stage<MergeAll<T, [A, B, C, D, E, F, G]>, H>,
  ninth: Stage<MergeAll<T, [A, B, C, D, E, F, G, H]>, I>,
): System<MergeAll<T, [A, B, C, D, E, F, G, H, I]>>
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
