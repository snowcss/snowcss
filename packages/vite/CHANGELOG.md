# @snowcss/vite

## 0.5.0

### Minor Changes

- [#33](https://github.com/snowcss/snowcss/pull/33) [`e097f2c`](https://github.com/snowcss/snowcss/commit/e097f2ce62157d8f294b2ddf1904611eefe8ff47) - Drop support for Vite 7 and require Vite 8

## 0.4.0

### Minor Changes

- [#23](https://github.com/snowcss/snowcss/pull/23) [`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45) Thanks [@norskeld](https://github.com/norskeld)! - Add support for SSR/SSG apps using new `snowcss/tokens.css` export

  `snowcss/client` runtime functions (`token`, `value`, `tokens`) now work in server and prerender bundles as well as the browser, since the import resolves to an internal virtual module that Vite does not externalize

### Patch Changes

- Updated dependencies [[`72be759`](https://github.com/snowcss/snowcss/commit/72be7598004b77a7f732777c25b004e0ea821e45)]:
  - @snowcss/internal@0.1.3

## 0.3.0

### Minor Changes

- [#15](https://github.com/snowcss/snowcss/pull/15) [`532390d`](https://github.com/snowcss/snowcss/commit/532390d6e0fa03957c8068ecb5481c290b3c60e3) Thanks [@norskeld](https://github.com/norskeld)! - Implement client-side runtime access and type definitions codegen

### Patch Changes

- Updated dependencies [[`532390d`](https://github.com/snowcss/snowcss/commit/532390d6e0fa03957c8068ecb5481c290b3c60e3)]:
  - @snowcss/internal@0.1.1

## 0.2.0

### Minor Changes

- [`30af664`](https://github.com/snowcss/snowcss/commit/30af664d61fe81095ab44fe669c7c162c999c8f9) Thanks [@norskeld](https://github.com/norskeld)! - Add Vite plugin

  - Three injection modes: `at-rule`, `asset`, and `inline`
  - Dev mode serves all tokens for HMR
  - Build mode optimizes to only include used tokens

### Patch Changes

- Updated dependencies [[`86fce99`](https://github.com/snowcss/snowcss/commit/86fce99867b13fbc27153584a38a9bef038ebbc0)]:
  - @snowcss/core@0.2.0
