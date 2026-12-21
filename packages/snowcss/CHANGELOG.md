# snowcss

## 0.4.0

### Minor Changes

- [#30](https://github.com/snowcss/snowcss/pull/30) [`f6663e6`](https://github.com/snowcss/snowcss/commit/f6663e6cb9fb20d7bc14e9fd855f66642902dd15) Thanks [@norskeld](https://github.com/norskeld)! - Add `createPalette` to generate color palettes as token objects from a base color, with configurable stops, model, gamut, anchor, and lightness range

- [#30](https://github.com/snowcss/snowcss/pull/30) [`f6663e6`](https://github.com/snowcss/snowcss/commit/f6663e6cb9fb20d7bc14e9fd855f66642902dd15) Thanks [@norskeld](https://github.com/norskeld)! - Add `createGridAreas` to generate `grid-area` and `grid-template-areas` tokens from named layout matrices, with exact type inference and layout validation

- [#29](https://github.com/snowcss/snowcss/pull/29) [`add7281`](https://github.com/snowcss/snowcss/commit/add72818fdca7ba7c91c4a0dd08261cc80189c92) Thanks [@norskeld](https://github.com/norskeld)! - Support up to nine stages in `defineSystem`

- [#29](https://github.com/snowcss/snowcss/pull/29) [`add7281`](https://github.com/snowcss/snowcss/commit/add72818fdca7ba7c91c4a0dd08261cc80189c92) Thanks [@norskeld](https://github.com/norskeld)! - Allow numeric values for token definitions

- [#27](https://github.com/snowcss/snowcss/pull/27) [`92efe38`](https://github.com/snowcss/snowcss/commit/92efe381a31e3cd840922dedd012552a543fb889) Thanks [@norskeld](https://github.com/norskeld)! - Replace `defineTokens` with staged `defineSystem`. Token definitions can now be built in "stages" using `token` and `value` context helpers that produce type-checked path references to tokens from earlier stages

  Deferred `--token()` and `--value()` references are resolved during config creation, including modifiers, chained value references, prefixes, and validation for unknown or circular references.

### Patch Changes

- Updated dependencies [[`f6663e6`](https://github.com/snowcss/snowcss/commit/f6663e6cb9fb20d7bc14e9fd855f66642902dd15), [`f6663e6`](https://github.com/snowcss/snowcss/commit/f6663e6cb9fb20d7bc14e9fd855f66642902dd15), [`add7281`](https://github.com/snowcss/snowcss/commit/add72818fdca7ba7c91c4a0dd08261cc80189c92), [`add7281`](https://github.com/snowcss/snowcss/commit/add72818fdca7ba7c91c4a0dd08261cc80189c92), [`92efe38`](https://github.com/snowcss/snowcss/commit/92efe381a31e3cd840922dedd012552a543fb889)]:
  - @snowcss/internal@0.2.0

## 0.3.0

### Minor Changes

- [#23](https://github.com/snowcss/snowcss/pull/23) [`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45) Thanks [@norskeld](https://github.com/norskeld)! - Add support for SSR/SSG apps using new `snowcss/tokens.css` export

  `snowcss/client` runtime functions (`token`, `value`, `tokens`) now work in server and prerender bundles as well as the browser, since the import resolves to an internal virtual module that Vite does not externalize

### Patch Changes

- [#23](https://github.com/snowcss/snowcss/pull/23) [`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45) Thanks [@norskeld](https://github.com/norskeld)! - Properly re-export types needed for `defineTokens`

- Updated dependencies [[`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45), [`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45)]:
  - @snowcss/vite@0.4.0
  - @snowcss/internal@0.1.3

## 0.2.0

### Minor Changes

- [#15](https://github.com/snowcss/snowcss/pull/15) [`532390d`](https://github.com/snowcss/snowcss/commit/532390d6e0fa03957c8068ecb5481c290b3c60e3) Thanks [@norskeld](https://github.com/norskeld)! - Add user-facing package exposing config-related helpers, runtime types and runtime stubs

### Patch Changes

- Updated dependencies [[`532390d`](https://github.com/snowcss/snowcss/commit/532390d6e0fa03957c8068ecb5481c290b3c60e3)]:
  - @snowcss/vite@0.3.0
  - @snowcss/internal@0.1.1
