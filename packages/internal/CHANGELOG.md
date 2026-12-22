# @snowcss/internal

## 0.2.0

### Minor Changes

- [#30](https://github.com/snowcss/snowcss/pull/30) [`f6663e6`](https://github.com/snowcss/snowcss/commit/f6663e6cb9fb20d7bc14e9fd855f66642902dd15) Thanks [@norskeld](https://github.com/norskeld)! - Add `createPalette` to generate color palettes as token objects from a base color, with configurable stops, model, gamut, anchor, and lightness range

- [#30](https://github.com/snowcss/snowcss/pull/30) [`f6663e6`](https://github.com/snowcss/snowcss/commit/f6663e6cb9fb20d7bc14e9fd855f66642902dd15) Thanks [@norskeld](https://github.com/norskeld)! - Add `createGridAreas` to generate `grid-area` and `grid-template-areas` tokens from named layout matrices, with exact type inference and layout validation

- [#29](https://github.com/snowcss/snowcss/pull/29) [`add7281`](https://github.com/snowcss/snowcss/commit/add72818fdca7ba7c91c4a0dd08261cc80189c92) Thanks [@norskeld](https://github.com/norskeld)! - Support up to nine stages in `defineSystem`

- [#29](https://github.com/snowcss/snowcss/pull/29) [`add7281`](https://github.com/snowcss/snowcss/commit/add72818fdca7ba7c91c4a0dd08261cc80189c92) Thanks [@norskeld](https://github.com/norskeld)! - Allow numeric values for token definitions

- [#27](https://github.com/snowcss/snowcss/pull/27) [`92efe38`](https://github.com/snowcss/snowcss/commit/92efe381a31e3cd840922dedd012552a543fb889) Thanks [@norskeld](https://github.com/norskeld)! - Replace `defineTokens` with staged `defineSystem`. Token definitions can now be built in "stages" using `token` and `value` context helpers that produce type-checked path references to tokens from earlier stages

  Deferred `--token()` and `--value()` references are resolved during config creation, including modifiers, chained value references, prefixes, and validation for unknown or circular references.

## 0.1.3

### Patch Changes

- [#23](https://github.com/snowcss/snowcss/pull/23) [`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45) Thanks [@norskeld](https://github.com/norskeld)! - Properly re-export types needed for `defineTokens`

## 0.1.2

### Patch Changes

- [#17](https://github.com/snowcss/snowcss/pull/17) [`c2c9cd1`](https://github.com/snowcss/snowcss/commit/c2c9cd1df453abe9f0e75a8538e237f564700d33) Thanks [@norskeld](https://github.com/norskeld)! - Add `./shared` export entry point with config discovery and cursor detection utilities

## 0.1.1

### Patch Changes

- [#15](https://github.com/snowcss/snowcss/pull/15) [`532390d`](https://github.com/snowcss/snowcss/commit/532390d6e0fa03957c8068ecb5481c290b3c60e3) Thanks [@norskeld](https://github.com/norskeld)! - Implement client-side runtime access and type definitions codegen
