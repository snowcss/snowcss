---
"snowcss": minor
"@snowcss/internal": minor
---

Replace `defineTokens` with staged `defineSystem`. Token definitions can now be built in "stages" using `token` and `value` context helpers that produce type-checked path references to tokens from earlier stages.

Deferred `--token()` and `--value()` references are resolved during config creation, including modifiers, chained value references, prefixes, and validation for unknown or circular references.
