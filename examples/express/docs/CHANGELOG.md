# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.5] - 2026-12-30

### Fixed

- errors when fetching or streaming an image in the "animals" example, such as when the browser disconnects, were not handled. They are now passed to [Express](https://expressjs.com/)
- the "animals" example no longer streams an image if the browser has already disconnected

## [0.4.4] - 2026-12-28

### Removed

- `prop-types` dependency, and its use in the "config" example

## [0.4.3] - 2026-12-26

### Changed

- linted and formatted from the root of the repository

### Fixed

- the "config" example created a context provider for each render, which remounted everything within it
- type errors in the test of the "animals" example

## [0.4.2] - 2026-12-26

### Changed

- compile with [`swc-loader`](https://swc.rs/docs/usage/swc-loader), rather than [Babel](https://babeljs.io/)
- resolve paths of the "parallel folder convention" example with [webpack's support for `tsconfig.json`](https://webpack.js.org/configuration/resolve/#resolvetsconfig), rather than `enhanced-tsconfig-paths-webpack-plugin`
- updated TypeScript configuration for [version 6](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/), which deprecates `baseUrl`, and only includes the types that are listed

## [0.4.1] - 2026-12-26

### Changed

- use the renamed `@web-toggle-point/*` packages
- updated [Playwright](https://playwright.dev/) to 1.66
- use its own [Babel](https://babeljs.io/) and [Browserslist](https://browsersl.ist/) configuration
- lint with the recommended rules of each [ESLint](https://eslint.org/) plugin
- recommend [Requestly](https://requestly.com/products/http-interceptor/modify-http-headers/) for modifying request headers, rather than ModHeader, which was [removed from the Chrome and Edge stores](https://thehackernews.com/2026/07/google-and-microsoft-pull-modheader.html)

### Fixed

- links to the features package documentation

## [0.4.0] - 2025-10-21

### Changed

- added "parallel folder convention" example

### Fixed

- went ltd cmdr data on the contraction "I'm", converting to "I am" since the "large" example inexplicably no longer text-matched (space before apostrophe)

## [0.3.1] - 2025-10-21

### Fixed

- removed "Vary" header from "animals" example, the page is meant to be un-cacheable, and the value was wrong in any case

## [0.3.0] - 2025-10-20

### Changed

- updated to features [version 0.5.0](../../../packages/features/docs/CHANGELOG.md#050---2025-10-20)

## [0.2.7] - 2025-09-30

### Changed

- move to use new `onVariantError` plugin hook over `logError` to consume [0.5.0](../../../packages/react-pointcuts/docs/CHANGELOG.md#040---2025-07-06) of `react-pointcuts` package.

## [0.2.6] - 2025-07-15

### Changed

- Updated to named exports version of "features" package ([0.4.0](../../../packages/features/docs/CHANGELOG.md#040---2025-07-15))

### Fixed

- import types explicitly from `@playwright/test` after unexpected pipeline failure

## [0.2.5] - 2025-05-27

### Changed

- updated to use `variantGlobs` array, with updated webpack plugin [version 0.8.0](../../../packages/webpack/docs/CHANGELOG.md#080---2025-05-27)
- used some differing syntax from [`micromatch`](https://github.com/micromatch/micromatch) to define `variantGlobs`, for coverage and where may be preferred

## [0.2.4] - 2024-02-07

### Fixed

- corrected some links to packages from the examples readme
- removed orphan `index.js` in the animals example, this has been supplanted by `router.js`

## [0.2.3] - 2024-12-24

### Changed

- moved from `cataas.com` (which appears to be down) to `api.thecatapi.com`, and mocked response in the playwright tests for reduced brittleness

### Fixed

- fixed up instructions for move to different ports
- removed duplicate `api` routes, redundant since move to `animalsRouter`

## [0.2.2] - 2024-12-19

### Removed

- `eslint-plugin-markdownlint` (not used with update to ESLint 9, and was causing issues using `html-react-parser`)

## [0.2.1] - 2024-12-18

### Fixed

- support windows `endOfLine` in lint setup

## [0.2.0] - 2024-12-06

### Added

- "config" example, utilising updated `react-pointcuts`, `ssr` and `features` packages.
- improved `README.md` for "animals" example

### Changed

- location of "animals" example

## [0.1.0] - 2024-11-25

### Added

- example demonstrating long-lived modules and request-scoped decision context
- playwright test using example as fixture
