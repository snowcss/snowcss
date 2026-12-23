import { extractFromValue } from '#extractor'
import { SnowFunctionName, TokenFunction } from '#functions'
import type { Path } from '#path'
import { Token } from '#token'
import type { ValueModifier } from '#values'

import type { UserConfig, UserTokens } from './user'

export class Config<C extends UserConfig = UserConfig> {
  /** Returns all tokens as an array. */
  get tokens(): Array<Token> {
    return Array.from(this.index.values())
  }

  constructor(
    public config: C,
    public path: string,
    private index: Map<string, Token>,
  ) {}

  /** Creates a ready to use config from a user config. */
  static create<C extends UserConfig>(userConfig: C, configPath: string): Config<C> {
    const index = Config.createTokenIndex(userConfig)
    return new Config(userConfig, configPath, index)
  }

  /** Returns a token by path (if it exists). */
  getByPath(path: Path): Token | null {
    return this.index.get(path.toDotPath()) ?? null
  }

  /** Creates token index from a user config for constant lookups. */
  private static createTokenIndex(userConfig: UserConfig): Map<string, Token> {
    interface StackItem {
      tokens: UserTokens
      head: Array<string>
    }

    const stack: Array<StackItem> = [{ tokens: userConfig.tokens, head: [] }]
    const index: Map<string, Token> = new Map()

    while (stack.length > 0) {
      // oxlint-disable-next-line typescript/no-non-null-assertion -- This pop() is safe and will never boom().
      const { tokens: userTokens, head } = stack.pop()!

      for (const [key, value] of Object.entries(userTokens)) {
        const nextHead = [...head, key]

        if (typeof value === 'string' || typeof value === 'number') {
          const name = userConfig.prefix ? [userConfig.prefix, ...nextHead] : nextHead
          const token = Token.from(name, String(value))

          index.set(nextHead.join('.'), token)
        } else {
          stack.push({
            tokens: value,
            head: nextHead,
          })
        }
      }
    }

    resolveReferences(index, userConfig.rootFontSize ?? 16)

    return index
  }
}

function resolveReferences(index: Map<string, Token>, rootFontSize: number): void {
  const resolved = new Map<string, string>()
  const visiting = new Set<string>()

  function resolvePath(path: string, chain: Array<string>): string {
    const memo = resolved.get(path)

    if (memo !== undefined) {
      return memo
    }

    const token = index.get(path)

    if (!token) {
      throw new Error(unknownTokenMessage(path, chain))
    }

    if (visiting.has(path)) {
      throw new Error(`circular token reference: ${[...chain, path].join(', ')}`)
    }

    visiting.add(path)

    const raw = resolveRaw(token.raw, [...chain, path])

    visiting.delete(path)
    resolved.set(path, raw)

    return raw
  }

  function resolveRaw(raw: string, chain: Array<string>): string {
    if (!hasReference(raw)) return raw

    const [functions, diagnostics] = extractFromValue(raw)
    const path = chain.at(-1)

    if (diagnostics.hasErrors) {
      const messages = diagnostics.errors.map((it) => it.message).join('; ')
      throw new Error(`invalid token reference in '${path}': ${messages}`)
    }

    let output = raw

    for (const fn of functions.toSorted((a, b) => b.location.start - a.location.start)) {
      const targetPath = fn.path.toDotPath()
      const target = index.get(targetPath)

      if (!target) {
        throw new Error(unknownTokenMessage(targetPath, chain))
      }

      const replacement =
        fn instanceof TokenFunction
          ? target.path.toCssVarRef()
          : resolveValue(targetPath, fn.modifier, chain)

      output = output.slice(0, fn.location.start) + replacement + output.slice(fn.location.end)
    }

    return output
  }

  function resolveValue(
    path: string,
    modifier: ValueModifier | null,
    chain: Array<string>,
  ): string {
    const raw = resolvePath(path, chain)

    if (!modifier) {
      return raw
    }

    const target = index.get(path)

    if (!target) {
      throw new Error(unknownTokenMessage(path, chain))
    }

    const token = Token.from(target.path, raw)

    if (token.values.length !== 1) {
      return raw
    }

    return token.values[0].apply(modifier, { rootFontSize }) ?? raw
  }

  for (const path of index.keys()) {
    resolvePath(path, [])
  }

  for (const [path, token] of index) {
    // oxlint-disable-next-line typescript/no-non-null-assertion -- Every index entry is resolved above.
    index.set(path, Token.from(token.path, resolved.get(path)!))
  }
}

function hasReference(raw: string): boolean {
  return raw.includes(SnowFunctionName.Token) || raw.includes(SnowFunctionName.Value)
}

function unknownTokenMessage(path: string, chain: Array<string>): string {
  const from = chain.at(-1)
  return `token '${path}' not found${from ? ` (referenced from '${from}')` : ''}`
}
