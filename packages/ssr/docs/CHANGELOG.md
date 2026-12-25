# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-12-23

### Changed

- **BREAKING**: published as ES2022, and no longer transpiled or minified for browsers. Applications supporting older browsers should [transpile the package themselves](../../../docs/README.md#-browser-support)
  - previously built for Safari & iOS 13+, and the latest versions of other browsers
- a single build for all environments, rather than separate builds for browsers and servers
  - `withJsonIsomorphism` checks for a `document` at runtime, to decide whether to read the script
- JSDoc types that TypeScript could not parse, so that all options are recognized when inferring types from the package

### Removed

- `@babel/runtime` dependency
- [`html-react-parser`](https://github.com/remarkablemark/html-react-parser) dependency, since the script element can be created by React directly
  - reduces what is bundled for browsers by about 10 kB, when minified and compressed
  - CommonJS consumers no longer need a version of Node that supports [`require(esm)`](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require)

## [0.3.0] - 2026-12-23

### Changed

- **BREAKING**: renamed package from `@asos/web-toggle-point-ssr` to `@web-toggle-point/ssr`, now published from [TomStrepsil/web-toggle-point](https://github.com/TomStrepsil/web-toggle-point)
- built with a version of [Babel](https://babeljs.io/) that works around a destructuring bug in Safari & iOS versions before 14.1 / 14.5, slightly increasing the size of the package
- updated to v6 of [`html-react-parser`](https://github.com/remarkablemark/html-react-parser), to resolve vulnerabilities
  - N.B. some of its dependencies are only published as ES modules, so CommonJS consumers need a version of Node that supports [`require(esm)`](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require) (20.19+ or 22.12+), and [Jest](https://jestjs.io/) may need to transform them

## [0.2.7] - 2025-11-14

### Fixed

- convert deprecated `unstable_config_lookup_from_file` eslint flag to `v10_config_lookup_from_file` now that [its stable](https://eslint.org/docs/latest/flags/#active-flags) awaiting next major version

## [0.2.6] - 2025-09-30

### Fixed

- Used the `prepare-publish.mjs` script provided by repo root version [0.12.0](../../../docs/CHANGELOG.md#0120---2025-09-30) to fix relative links in `README.md` on [npmjs.com](https://www.npmjs.com/) that were moved as part of [0.2.5](#025---2025-09-29)

## [0.2.5] - 2025-09-29

### Fixed

- ensured that `README.md` is included in the root of the npm package, to conform to [npmjs.org requirement](https://docs.npmjs.com/about-package-readme-files):
> An npm package `README.md` file **must** be in the root-level directory of the package.
- ensured that `LICENSE` is included in the npm package

### Added

- [keywords](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#keywords) added to the `package.json` to aid npm search

## [0.2.4] - 2025-08-21

### Fixed

- moved to `default` and `browser` exports from `node` and `default`, to support typescript module resolution
- support de-structuring of the serialization object returned by the serialization factory, via changed use of `this`

## [0.2.3] - 2025-03-06

### Changed

- added `package.json` [homepage](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#homepage), for clarity once on https://www.npmjs.com/
- added companion note regarding `react-dom/server` when used with React 17

### Fixed

- include the `README.md` in the NPM package

## [0.2.2] - 2025-03-03

### Changed

- Added `package.json` [repository](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#repository), [bugs](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#bugs), and [`directories/doc`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#directories) fields, for clarity once on NPM

## [0.2.1] - 2024-12-26

### Fixed

- updated some errant JSDoc namespaces

## [0.2.0] - 2024-12-17

### Removed

- `JSONScript`, replace with a `serializationFactory` to support reading/writing outside of the react render, where appropriate.
- `eslint-plugin-markdownlint` (not used with update to ESLint 9, and was causing issues using `html-react-parser`)

### Changes

- made [`jsesc`](https://github.com/mathiasbynens/jsesc) a dependency (as it should be), not a peerDependency.  From a time before proper use of [externals](https://github.com/stevenbenisek/rollup-plugin-auto-external).

## [0.1.7] - 2024-12-09

### Changed

- properly support reactive `withJsonIsomorphism` scripts, rather than one-time hydration

### Fixed

- resolved testing issue with SSR json script

## [0.1.6] - 2024-12-06

### Changed

- changed some `decisions` to `features` nomenclature 

## [0.1.5] - 2024-11-29

### Changed

- changed casing of `JsonScript` to `JSONScript`

## [0.1.4] - 2024-11-27

### Changed

- fixed some typos in docs

## [0.1.3] - 2024-12-06

### Changed

- updated to latest `@testing-library/react` to remove errant warning about import of `act`
- updated to `react@18.3.1`, set minimum required react to `17`
  - technically a breaking change, but `jsx-runtime` already introduced in [version 0.1.0](#010---2023-09-05)... so was already broken, oops.
- renamed commonJs exports to have `.cjs` extension to prevent `[ERR_REQUIRE_ESM]` errors in consumers that aren't `"type": "module"`

## [0.1.2] - 2024-12-06

### Changed

- casing of `JsonScript` to be `JSONScript`

## [0.1.1] - 2024-11-25

### Changed

- updates to import attributes from import assertions (Node 22 change in monorepo root)

## [0.1.0] - 2023-09-05

### Changed

- Re-factored package from `asos-web-toggle-point-app` v1.1.1
- Move to [exports](https://nodejs.org/api/packages.html#exports) in `package.json`
- No longer include corejs in bundle

## [Unreleased] - 2022-01-18

### Fixed

- Ensured `tryGetJson` doesn't coerce `null` to `{}` needlessly - causes a hydration warning (but doesn't materially affect current consumers...)

## [Unreleased] - 2022-10-26

### Added

- Initial commit.
