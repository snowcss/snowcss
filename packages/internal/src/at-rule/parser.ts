import { generate, type Atrule } from 'css-tree'

import type { Location } from '#types'

import { SnowAtRule, type SnowAtRuleBlock, type SnowAtRulePrelude } from './at-rule'

export const SNOW_ATRULE_NAME = 'snowcss'

export class SnowAtRuleParser {
  constructor(
    /** CSS at-rule node to parse. */
    private node: Atrule,
    /** Location of the at-rule in the source. */
    private location: Location,
  ) {}

  /** Parses a css-tree Atrule node into a {@link SnowAtRule}. */
  parse(): SnowAtRule | null {
    const prelude = this.prelude()
    const block = this.block()

    return new SnowAtRule(this.location, prelude, block)
  }

  /** Parses the at-rule prelude (content between @snowcss and ; or {). */
  private prelude(): SnowAtRulePrelude | null {
    if (!this.node.prelude) {
      return null
    }

    return {
      raw: generate(this.node.prelude),
    }
  }

  /** Parses the at-rule block (content inside { }). */
  private block(): SnowAtRuleBlock | null {
    if (!this.node.block) {
      return null
    }

    return {
      raw: generate(this.node.block),
    }
  }
}
