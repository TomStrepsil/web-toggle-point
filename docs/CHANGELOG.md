# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

N.B. See changelogs for individual packages, where most change will occur:

- [@web-toggle-point/features CHANGELOG](../packages/features/docs/CHANGELOG.md)
- [@web-toggle-point/react-pointcuts CHANGELOG](../packages/react-pointcuts/docs/CHANGELOG.md)
- [@web-toggle-point/ssr CHANGELOG](../packages/ssr/docs/CHANGELOG.md)
- [@web-toggle-point/webpack CHANGELOG](../packages/webpack/docs/CHANGELOG.md)

This log covers the [monorepo](https://en.wikipedia.org/wiki/Monorepo).

## [0.18.2] - 2026-12-30

### Changed

- moved dependabot to weekly grouped PR
- set [`playwright/max-nested-describe`](https://github.com/mskelton/eslint-plugin-playwright/blob/d7006d861f18b75050de02b00cfcfb8012d82165/docs/rules/max-nested-describe.md) to `{ "max": 7 }`, to match nesting in express tests

## [0.18.1] - 2026-12-30

### Changed

- the danger checks don't need changelog updates for [Dependabot](https://docs.github.com/en/code-security/dependabot) PRs, unless they change dependencies that are installed with a published package

## [0.18.0] - 2026-12-28

### Changed

- **BREAKING**: lint GitHub workflows and actions with [arbitre](https://arbitre.jdx.dev) 3.2.0, the new name of jactionlint. It must be [installed](https://arbitre.jdx.dev/install) as a new tool

### Removed

- unused `get-alpha.sh` script from the publish action
- `danger:local:staged` script, which never checked the staged changes. Commit them, then use `danger:local`

## [0.17.2] - 2026-12-27

### Removed

- instructions for maintainers from `CONTRIBUTING.md`, such as how to release packages

## [0.17.1] - 2026-12-27

### Fixed

- name of the draft release job in the release workflow, which showed an unresolved expression when skipped

## [0.17.0] - 2026-12-26

### Changed

- lint and format with [oxlint](https://oxc.rs/docs/guide/usage/linter) and [oxfmt](https://oxc.rs/docs/guide/usage/formatter), rather than [ESLint](https://eslint.org/) and [Prettier](https://prettier.io/)
  - a single configuration for each, at the root
  - also covers configuration files, `danger` scripts, the documentation site, CSS, JSON, YAML and MDX
- **BREAKING**: `npm run lint` and `npm run lint:fix` cover the whole repository, replacing the `lint:danger`, `lint:docs` and `lint:code` scripts, and those of each package and example
- the `typecheck` script includes the `danger` scripts and the configuration of the documentation site

### Fixed

- type errors shown by editors in the `danger` scripts, since the root `tsconfig.json` was added, and in the configuration of the documentation site

### Removed

- `import/no-unresolved`, `react/no-deprecated` and `@next/next/no-location-assign-relative-destination` rules, which oxlint doesn't have. Unresolved imports still fail the type checks, tests and builds
- `lint-staged`, which was not configured

## [0.16.0] - 2026-12-26

### Added

- a new [documentation site](https://tomstrepsil.github.io/web-toggle-point/), built with [VitePress](https://vitepress.dev/), with search and an API reference generated from types and comments by [TypeDoc](https://typedoc.org/). Links to the previous pages redirect to it
- `docs:dev` and `docs:preview` scripts, to view the documentation locally
- a pull request check that builds the documentation, which fails for broken links, or exports without a description
- `typecheck` script and pull request check
- `check:attw` script and pull request check, which use [Are The Types Wrong?](https://github.com/arethetypeswrong/arethetypeswrong.github.io) to check that published types match the published code

### Changed

- **BREAKING**: needs Node 22.22.2, 24.15, or 26 and above, to build and test the packages
- packages, and their tests, are written in [TypeScript](https://www.typescriptlang.org/)
- build packages with [tsdown](https://tsdown.dev/), rather than [Rollup](https://rollupjs.org/)
- run unit tests with [Vitest](https://vitest.dev/), rather than [Jest](https://jestjs.io/)
- pull request checks for linting and unit tests can no longer write to pull requests, issues or statuses, which only `danger` needs

### Removed

- [Babel](https://babeljs.io/) and [JSDoc](https://jsdoc.app/)
- `eslint-plugin-jsdoc`, since its rules were not enabled, and TypeDoc checks the comments
- npm version badges in the main `README.md`

## [0.15.0] - 2026-12-26

### Added

- a tag and draft GitHub release for each package published
- `dry_run` option for the release workflow
- linting of GitHub workflows and actions, using [jactionlint](https://jactionlint.jdx.dev)

### Changed

- collect changes to packages in an `[Unreleased]` section of their changelogs, checked by `danger`, to be versioned and dated when released
- publish using [trusted publishing](https://docs.npmjs.com/trusted-publishers), rather than an npm token
- updated Node from version 22 to 26, the current [LTS release](https://nodejs.org/en/about/previous-releases)
- packages depend on each other using version ranges, replacing `file:` links and [`workspace-version`](https://github.com/Roaders/workspace-version)
- npm version badges in the main `README.md`, replacing the pull request checks badge

### Fixed

- `danger` check for dependent packages that also need updating
- problems found by jactionlint in the GitHub workflows and actions

## [0.14.0] - 2026-12-26

### Changed

- continue independently of [the original repository](https://github.com/ASOS/web-toggle-point), with packages published under the `@web-toggle-point` scope, rather than `@asos`
- repository, issue and documentation links, and code ownership, to point to [TomStrepsil/web-toggle-point](https://github.com/TomStrepsil/web-toggle-point)
- updated all GitHub actions to their latest major versions
  - remove `always-auth`, no longer an input of [`setup-node`](https://github.com/actions/setup-node)
- updated [Playwright](https://playwright.dev/) to 1.66, which supports the version of Ubuntu now used by `ubuntu-latest`
- updated dependencies with `npm audit fix --force`, to resolve all reported vulnerabilities
  - add platform-specific packages that were missing from the lockfile
  - override `parse5`, used by `jest-environment-jsdom`, with [a version that is not vulnerable](https://github.com/advisories/GHSA-wp8c-jm64-5g84)
- publish packages as ES2022, without transpiling for browsers
  - [Babel](https://babeljs.io/) is only used to compile [JSX](https://react.dev/learn/writing-markup-with-jsx), and to run unit tests
  - syntax newer than ES2022 is prevented by [ESLint](https://eslint.org/)
- use standard configuration for ESLint
  - lint with the recommended rules of each plugin, also now applied to the Next example and the automation tests
  - move [Prettier](https://prettier.io/) options to `.prettierrc.json`

### Removed

- `peripheral` folder, containing `babel-preset-asos`, `browserslist-config-asos` and `eslint-config-asosconfig`

### Fixed

- merging of automation test reports, which overwrote each other when downloaded in the pull request checks ([issue 15](https://github.com/TomStrepsil/web-toggle-point/issues/15))

## [0.13.1] - 2025-11-14

### Changed

- Moved to v5 of [`upload-artifact`](https://github.com/actions/upload-artifact) and [`download-artifact`](https://github.com/actions/download-artifact) actions
- updated `eslint` to 9.38.0

## [0.13.0] - 2025-10-21

### Changed

- updated to `0.11.0` of [`eslint-plugin-workspaces`](https://github.com/joshuajaco/eslint-plugin-workspaces) after [addition of ESLint9 support](https://github.com/joshuajaco/eslint-plugin-workspaces/commit/af855c3a3d8069366d4446747e91828ddf7560c6)
  - update `eslint.config.mjs` to utilise flat config

## [0.12.0] - 2025-09-30

### Added

- a `build:examples` script, for easy re-building of all examples

### Fixed

- added a `prepare-publish.mjs` script to prepare packages for npm publishing (moving `README.md` and `LICENSE` files into package roots), replacing the prior `shx` based solution, and adding [`transform-markdown-links`](https://github.com/gakimball/transform-markdown-links) to fix relative paths that otherwise incorrectly link on [npmjs.com](https://www.npmjs.com/)

### Changed

- updated [`danger-js`](https://github.com/danger/danger-js) to [version 13.0.3](https://github.com/danger/danger-js/blob/main/CHANGELOG.md#1303), to remove high vulnerabilities

## [0.11.0] - 2025-09-29

### Changed

- removed the `tags` badge from main `README.md`, this monorepo does not use release tags

### Added

- a `discussion` badge

## [0.10.7] - 2025-07-14

### Fixed

- removed `keywords` from `package.json` (in package root and peripherals), since serving no purpose in private packages

### Added

- `.npmrc` for ensuring correct registry

## [0.10.6] - 2025-07-14

### Fixed

- Reverted the transpilation hack introduced in [version 0.1.0](#090---2024-11-29) for [danger-js](https://github.com/danger/danger-js), after [implementing a fix](https://github.com/danger/danger-js/pull/1476), thus upgrading danger to `12.3.4`.
- Consistent version linking and full-stops, in this changelog

## [0.10.5] - 2025-03-06

### Fixed

- updated the `CONTRIBUTING.md`:
  - clarification regarding changes needing to be committed for the `danger:local` script to be effective
  - clarification regarding write access or forking being needed to open a pull request

### Changed

- updated main `README.md`:
  - linked to `CONTRIBUTING.md`
  - added link to repo discussions, alongside the issues
  - clarified the convention-based approach to advice
- updated `pull_request_template.md` to ensure "resolves #issue" is prompted, to make sure linked issues are closed automatically with PR merges

### Added

 - a `danger:local:staged` command to augment the above danger fix

## [0.10.4] - 2025-03-06

### Fixed

- ensured that the registry is explicitly set, to ensure that [`@actions/setup-node`](https://github.com/actions/setup-node) honours the `NODE_AUTH_TOKEN`

## [0.10.3] - 2025-02-27

### Fixed

- GHA pipelines for publishing to public/scoped NPM repository

## [0.10.2] - 2024-12-26

### Fixed

- "Toggle Point" to "Web Toggle Point" in title of `README.md`
- fixed the dedupe external JSDoc plugin, after move to type imports

## [0.10.1] - 2024-12-24

### Fixed

- "toggle point issues" link in HTML preamble of main `README.md`

## [0.10.0] - 2024-12-18

### Changed

- remove playwright install step in pipeline, instead make this a `pre` script so installs for first-use local users, too
- combined `test` script, to align with canonical [`npm test`](https://docs.npmjs.com/cli/v7/commands/npm-test)
- removed the nice 📋 emoji at the start of the "Pull Request Checks" checks workflow, because the github `authorization_suggestions` endpoint throws an exception when trying to find anything that starts with an emoji, evidently (see [discussion](https://github.com/orgs/community/discussions/147494))
- added `windows-latest` to the checks matrix action, to ensure windows support is not regressed

### Fixed

- support windows `endOfLine` in lint setup
- ensured that changes to `package-lock.json` caused by a package adding a dependency doesn't necessarily mean a `CHANGELOG.md` or version bump is required in the monorepo root; since it's not really had any meaningful change itself

## [0.9.0] - 2024-11-29

### Changed

- reluctantly add `react` and `react-dom` to the repo root `package.json`, despite not being needed by all packages, due to errant npm deduping
- ingested `peripheral` packages
  - reluctantly convert danger files to cjs (& [exclude from transpilation](https://danger.systems/js/tutorials/transpilation#disabling-transpilation)), since peripheral babel modules added create a circular reference in babel, and ignores don't work in danger due to https://github.com/danger/danger-js/issues/1469
- removed the `optimizely` package, since not ready for open source, replaced with a fake activation plugin
- remove `eslint-plugin-markdownlint`, hangover from move to eslint 9 in [version 0.6.0](#060---2024-11-25), which has native markdown support

## [0.8.0] - 2024-11-29

### Changed

- split out `optimizely` package from `features`
- changed the release workflow to not cancel in progress releases
- changed the checks workflow to cancel in progress checks from the same branch
- removed note re: node toggle points from readme, missed from prior update to features package
- remove note re: support for npm in `snyker` after merge of [this snyker update](https://github.com/ASOS/snyker/pull/10)

## [0.7.0] - 2024-11-27

### Changed

- move the checks action to a matrix, added concurrency group
- updated the danger checks to consider private packages (examples)
- removed cancel-in-progress from release (danger of reified packages released without dependents?)
- updated release workflow to use sparse checkout where appropriate

### Added

- examples
- playwright automation, using examples as test fixtures
- `danger:local` script, to help test the danger setup

## [0.6.1] - 2024-11-27

### Fixed

- Removed old `yarn.lock` left over from [0.4.3 update](#043---2023-09-12)

## Added

- Support for mermaid in JSDoc html output

## [0.6.0] - 2024-11-25

### Fixed

- Moved to v4 of [`upload-artifact`](https://github.com/actions/upload-artifact) and [`download-artifact`](https://github.com/actions/download-artifact) actions
- Changed nature of pre-release packages to `beta` from `alpha` (better matching the reality of how these pre-releases are used)
- Fixed up contribution guide since [version 0.5.0](#050---2023-10-23) added the proposed update checks
- Updated to JSDoc 4, issue with factories resolved

### Changed

- Move to Node LTS (22)
- Move to ESLint 9 & associated plugins, plus lift & shifting `@asos/eslint-config-asosconfig`

## [0.5.8] - 2024-10-08

### Fixed

- Fixed up the [`pull_request_template.md`](../.github/pull_request_template.md) for ADO & formatting
- Ensured JSDoc linting rules do not apply to test code
- Updated deps to remove 1 high and two moderate npm audit failures

## [0.5.7] - 2024-07-19

### Changed

- Removed Snyk references except ".snyk" file and central security check configuration
- Added documentation for "Vulnerability Scanning" which is consistent with other repositories
- Added Veracode profile for 1st party code scanning
- Updated github actions to use correct references and updated versions

## [0.5.6] - 2024-07-18

### Added

- **Redacted**

## [0.5.5] - 2024-02-22

### Fixed

- used fixed version of Snyk action
- defused JSON schema errors by short-circuiting use of output values; Pre and Post steps don't play nice with expressions

## [0.5.4] - 2024-02-05

### Fixed

- Fixup documentation left fallow from package split [0.5.0](#050---2023-10-23)
- Upgrade serialize-javascript to 6.0.2 to avoid [`SNYK-JS-SERIALIZEJAVASCRIPT-614760`](https://security.snyk.io/vuln/SNYK-JS-SERIALIZEJAVASCRIPT-6147607)
- snyk ignore [`SNYK-JS-INFLIGHT-6095116`](https://security.snyk.io/vuln/SNYK-JS-INFLIGHT-6095116)
- move to use asos runner groups

## [0.5.3] - 2024-02-05

### Fixed

- Updated `github-actions-config.yaml` to cater for breaking change in the central pipeline

## [0.5.2] - 2023-11-16

### Fixed

- Ensured that reify workflow step does not error if no alpha updates uploaded to packages artifact
- Remove manual error-throwing workflow step; the `@actions/download-artifact` will do this already if nothing was uploaded

## [0.5.1] - 2023-11-16

### Fixed

- Ensured that when publishing production packages, the pipeline doesn't alpha version
- Fixup this Changelog file for newly split packages!

## [0.5.0] - 2023-10-23

### Changed

- Split the "app" package into separate "ssr", "features" and "react-pointcuts" packages
- Move to explicit rather than wildcard workspaces, to enable reification of the repo when publishing (waiting on [an issue to resolve](https://github.com/Roaders/workspace-version/issues/3))
- Updated the `dedupeExternalJsdocPlugin` to de-duplicate members of external namespaces, rather than just the namespaces themselves (to ensure we don't duplicate React, HostApplication etc. in the html documentation)
- Updated packages for snyk vulnerabilities, populated policy file
- Removed redundant export fields from workspace `package.json`

### Removed

- `babel-plugin-module-resolver` from direct reference, since unused directly

### Added

- Danger check to ensure that when a package version is updated, any dependent packages also are updated.  Needed since "features" relies on "ssr"
- Added `eslint-plugin-workspaces` with recommended rules

## [0.4.5] - 2023-10-03

### Added

- Danger support, with checks for `CHANGELOG.md` updates and `package-lock.json` updates

### Fixed

- Fixed the `lint:fix` script to work with the monorepo properly

### Changes

- updated `@babel/*`, `babel-plugin-module-resolver` and `jest` packages to resolve snyk vulnerabilities now blocking the pipeline since snyk github action fix has gone live
- update `eslint` with corresponding config changes to play nicely with the above
- parallelize the checks in the checks workflow

## [0.4.4] - 2023-10-02

### Changed

- Moved away from SPN usage to app registrations in the GHA pipelines

## [0.4.3] - 2023-09-12

### Changed

- Moved to `npm` from `yarn`

## [0.4.2] - 2022-02-09

### Fixed

- Ensured that alpha packages correctly get an alpha tag on NPM, rather than latest (oops)

## [0.4.1] - 2022-01-05

### Fixed

- Ensured that failures (due to no changed version) whilst releasing one package do not prevent other jobs in the publish matrix from running, or from marking the workflow as a whole as a failure

## [0.4.0] - 2022-12-23

### Added

- Github Actions release pipeline, based on a `workflow_dispatch` workflow (for now)

## [0.3.0] - 2022-12-12

### Added

- Github actions Documentation pipeline, pushing to Github Pages

## [0.2.0] - 2022-12-07

### Added

- Github Actions Test & Lint pipelines

## [0.1.0] - 2022-10-26

### Added

- Initial commit
